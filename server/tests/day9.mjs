// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/tests/day9.mjs
// Purpose : End-to-end test for Day 9 with real HTTP calls and real Socket.IO
//           connections; every check prints a green PASS or red FAIL (exit code
//           1 if anything fails). Two sections.
//           POLLS: option-count, unknown-field and key-epoch validation;
//           outsiders get 404; a member creates a poll and the others are told
//           live; zero starting tallies; listing; voting (invalid option,
//           outsider, live 'poll:updated', changing a vote moves it, repeating
//           the same vote is harmless); myChoice and the voter list; ANONYMOUS
//           polls (a vote cannot be changed, no voter list is exposed, and the
//           DATABASE ITSELF stores no link between voter and choice, checked
//           with a direct query); closing (only the creator or an admin, the
//           final result is pushed, voting afterwards is refused, closing twice
//           is refused); deleting (only the creator or an admin, announced
//           live, then gone); and the automatic close at a deadline (the test
//           moves the deadline to 2 seconds ahead in the database, then waits
//           for the sweeper's 'poll:closed' event).
//           VERIFIED CONTACTS: validation, a wrong fingerprint is refused, a
//           correct one is stored, listing, an unverified person, and key-change
//           detection (after the other person rotates their key the
//           verification is reported broken until it is redone with the new
//           fingerprint), removal.
//           Run it with:  npm test -- day9.mjs     (about 2-4 minutes)
// =============================================================================
import crypto from 'node:crypto';
import { io } from 'socket.io-client';
import { query, closePool } from '../src/config/db.js';

const API = 'http://localhost:5000';
const ORIGIN = 'http://localhost:5173';
const KEY = { kty: 'EC', crv: 'P-256', x: 'A'.repeat(43), y: 'B'.repeat(43) };
const NEW_KEY = { kty: 'EC', crv: 'P-256', x: 'C'.repeat(43), y: 'D'.repeat(43) };
const CT = 'QUJDREVGR0g=';
const IV = 'QUJDREVGR0hJSktM';
const PASSWORD = 'correct-horse-battery';

let passed = 0;
let failed = 0;

const check = (label, actual, expected) => {
  if (JSON.stringify(actual) === JSON.stringify(expected)) {
    passed += 1;
    console.log(`\x1b[32mPASS\x1b[0m  ${label}`);
  } else {
    failed += 1;
    console.log(`\x1b[31mFAIL\x1b[0m  ${label} (got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)})`);
  }
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const wrap = (id) => ({ userId: id, wrappedKey: 'A'.repeat(64), iv: 'A'.repeat(16) });
const fp = (k) => crypto.createHash('sha256').update(`${k.x}.${k.y}`).digest('hex');

async function http(user, method, path, body) {
  const res = await fetch(`${API}/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Origin: ORIGIN, ...(user ? { Cookie: user.cookie } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    /* empty body */
  }
  return { status: res.status, json, res };
}

async function register(name) {
  const r = await http(null, 'POST', '/auth/register', { username: name, password: PASSWORD, publicKey: KEY });
  if (r.status !== 201) throw new Error(`register failed (${r.status}): ${JSON.stringify(r.json)}`);
  const cookie = r.res.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
  return { id: r.json.user.id, cookie, name };
}

function connect(user) {
  return new Promise((resolve, reject) => {
    const socket = io(API, { transports: ['websocket'], extraHeaders: { Cookie: user.cookie, Origin: ORIGIN } });
    socket.log = [];
    socket.onAny((e, d) => socket.log.push({ e, d }));
    socket.on('connect', () => resolve(socket));
    socket.on('connect_error', reject);
  });
}

async function waitEvent(socket, name, { ms = 5000, from = 0, match = () => true } = {}) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const hit = socket.log.slice(from).find((x) => x.e === name && match(x.d));
    if (hit) return hit.d;
    await sleep(50);
  }
  return null;
}

const n = Math.floor(Math.random() * 90000) + 10000;
const ann = await register(`ann${n}`);
const bob = await register(`bob${n}`);
const cat = await register(`cat${n}`);
const dan = await register(`dan${n}`);
const annS = await connect(ann);
const bobS = await connect(bob);
const catS = await connect(cat);

const gid = (
  await http(ann, 'POST', '/groups', {
    name: 'Poll test',
    members: [bob.id, cat.id],
    envelopes: [wrap(ann.id), wrap(bob.id), wrap(cat.id)],
  })
).json.group.id;
const base = { epoch: 1, ciphertext: CT, iv: IV, optionCount: 3 };
const create = (u, body) => http(u, 'POST', `/polls/groups/${gid}`, body);
const vote = (u, id, option) => http(u, 'PUT', `/polls/${id}/vote`, { option });

console.log('\n-- Polls --');
let poll;
{
  check('one option is rejected (400)', (await create(ann, { ...base, optionCount: 1 })).status, 400);
  check('eleven options are rejected (400)', (await create(ann, { ...base, optionCount: 11 })).status, 400);
  check('an unknown field is rejected (400)', (await create(ann, { ...base, admin: true })).status, 400);
  check('a wrong key epoch is refused (409)', (await create(ann, { ...base, epoch: 2 })).status, 409);
  check('an outsider cannot create a poll (404)', (await create(dan, base)).status, 404);

  const mk = bobS.log.length;
  const c1 = await create(ann, { ...base, closesInSeconds: 3600 });
  check('a member creates a poll (201)', c1.status, 201);
  poll = c1.json.poll;
  check('a new poll starts with zero votes', poll.tallies, [0, 0, 0]);
  const ev = await waitEvent(bobS, 'poll:new', { from: mk });
  check('members are told live', [ev?.groupId, ev?.poll?.id], [gid, poll.id]);

  const list = await http(bob, 'GET', `/polls/groups/${gid}?status=open`);
  check('a member lists one open poll', list.json.polls.length, 1);
  check('an outsider cannot list polls (404)', (await http(dan, 'GET', `/polls/groups/${gid}`)).status, 404);

  check('an invalid option is rejected (400)', (await vote(bob, poll.id, 3)).status, 400);
  check('an outsider cannot vote (404)', (await vote(dan, poll.id, 0)).status, 404);

  const mkC = catS.log.length;
  const v1 = await vote(bob, poll.id, 1);
  check('a member votes (200)', v1.json.tallies, [0, 1, 0]);
  const upd = await waitEvent(catS, 'poll:updated', { from: mkC, match: (d) => d.pollId === poll.id });
  check('the others see the new tallies live', [upd?.tallies, upd?.totalVotes], [[0, 1, 0], 1]);
  check('changing a vote moves it', (await vote(bob, poll.id, 2)).json.tallies, [0, 0, 1]);
  check('repeating the same vote is harmless', (await vote(bob, poll.id, 2)).json.tallies, [0, 0, 1]);
  await vote(cat, poll.id, 2);
  check('every vote is counted', (await vote(ann, poll.id, 0)).json.tallies, [1, 0, 2]);

  const got = await http(bob, 'GET', `/polls/${poll.id}`);
  check('you can see your own vote', [got.json.poll.hasVoted, got.json.poll.myChoice], [true, 2]);
  check('a normal poll lists its voters', got.json.voters.length, 3);
  check('the voter list shows each choice', got.json.voters.find((v) => v.userId === ann.id)?.choice, 0);
}

{
  const a = (await create(ann, { ...base, optionCount: 2, anonymous: true })).json.poll;
  check('an anonymous vote is counted', (await vote(bob, a.id, 0)).json.tallies, [1, 0]);
  check('an anonymous vote cannot be changed (409)', (await vote(bob, a.id, 1)).status, 409);
  const ga = await http(bob, 'GET', `/polls/${a.id}`);
  check('an anonymous poll exposes no voter list', 'voters' in ga.json, false);
  check('you can still see that you voted', [ga.json.poll.hasVoted, ga.json.poll.myChoice], [true, null]);
  const rows = await query('SELECT choice FROM poll_voters WHERE poll_id = $1', [a.id]);
  check('the database stores no link between voter and choice', rows.rows.map((r) => r.choice), [null]);
}

{
  check('a member who is neither creator nor admin cannot close (403)', (await http(bob, 'POST', `/polls/${poll.id}/close`)).status, 403);
  const mkB = bobS.log.length;
  check('the creator closes the poll (200)', (await http(ann, 'POST', `/polls/${poll.id}/close`)).status, 200);
  const closed = await waitEvent(bobS, 'poll:closed', { from: mkB, match: (d) => d.pollId === poll.id });
  check('members receive the final result', [closed?.tallies, closed?.totalVotes], [[1, 0, 2], 3]);
  check('voting on a closed poll is refused (409)', (await vote(bob, poll.id, 0)).status, 409);
  check('closing twice is refused (409)', (await http(ann, 'POST', `/polls/${poll.id}/close`)).status, 409);
  const closedList = await http(bob, 'GET', `/polls/groups/${gid}?status=closed`);
  check('the poll is listed as closed', closedList.json.polls.some((p) => p.id === poll.id && p.closed), true);

  const b1 = (await create(bob, base)).json.poll;
  check('a group admin can close someone else\'s poll (200)', (await http(ann, 'POST', `/polls/${b1.id}/close`)).status, 200);
  check('another member cannot delete it (403)', (await http(cat, 'DELETE', `/polls/${b1.id}`)).status, 403);
  const mkDel = catS.log.length;
  check('the creator deletes it (200)', (await http(bob, 'DELETE', `/polls/${b1.id}`)).status, 200);
  check('the deletion is announced', (await waitEvent(catS, 'poll:deleted', { from: mkDel }))?.pollId, b1.id);
  check('a deleted poll is gone (404)', (await http(bob, 'GET', `/polls/${b1.id}`)).status, 404);
}

{
  const d = (await create(bob, { ...base, closesInSeconds: 60 })).json.poll;
  await query("UPDATE polls SET closes_at = now() + interval '2 seconds' WHERE id = $1", [d.id]);
  const mk = annS.log.length;
  const auto = await waitEvent(annS, 'poll:closed', { from: mk, ms: 40000, match: (x) => x.pollId === d.id });
  check('a poll closes automatically at its deadline', auto?.pollId, d.id);
  check('voting after the deadline is refused (409)', (await vote(cat, d.id, 0)).status, 409);
}

console.log('\n-- Verified contacts --');
{
  const url = (id) => `/verifications/${id}`;
  check('verifying yourself is rejected (400)', (await http(ann, 'PUT', url(ann.id), { fingerprint: fp(KEY) })).status, 400);
  check('an unknown person gives 404', (await http(ann, 'PUT', url(crypto.randomUUID()), { fingerprint: fp(KEY) })).status, 404);
  check('a malformed fingerprint is rejected (400)', (await http(ann, 'PUT', url(bob.id), { fingerprint: 'abc' })).status, 400);
  check('a fingerprint that is not their key is refused (409)', (await http(ann, 'PUT', url(bob.id), { fingerprint: fp(NEW_KEY) })).status, 409);
  check('the right fingerprint is accepted (200)', (await http(ann, 'PUT', url(bob.id), { fingerprint: fp(KEY) })).status, 200);

  const list = await http(ann, 'GET', '/verifications');
  check('the verification is listed and current', [list.json.verifications.length, list.json.verifications[0].current], [1, true]);
  check('one person can be checked on their own', (await http(ann, 'GET', url(bob.id))).json.verified, true);
  check('an unverified person is reported as such', (await http(ann, 'GET', url(cat.id))).json, { verified: false });

  check('bob rotates his key (200)', (await http(bob, 'PUT', '/users/me/key', { publicKey: NEW_KEY, password: PASSWORD })).status, 200);
  const broken = (await http(ann, 'GET', url(bob.id))).json;
  check('the verification is reported broken', [broken.current, broken.keyChanged], [false, true]);
  check('the new fingerprint is shown for re-checking', broken.currentFingerprint, fp(NEW_KEY));
  check('re-verifying with the old fingerprint is refused (409)', (await http(ann, 'PUT', url(bob.id), { fingerprint: fp(KEY) })).status, 409);
  check('re-verifying with the new fingerprint works (200)', (await http(ann, 'PUT', url(bob.id), { fingerprint: fp(NEW_KEY) })).status, 200);
  check('it is current again', (await http(ann, 'GET', url(bob.id))).json.current, true);

  check('removing a verification works (200)', (await http(ann, 'DELETE', url(bob.id))).status, 200);
  check('removing it again gives 404', (await http(ann, 'DELETE', url(bob.id))).status, 404);
  check('the list is empty afterwards', (await http(ann, 'GET', '/verifications')).json.verifications.length, 0);
}

for (const s of [annS, bobS, catS]) s.close();
await closePool();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

// File: server/tests/day9.mjs
// End of file