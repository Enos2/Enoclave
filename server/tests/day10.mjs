// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/tests/day10.mjs
// Purpose : End-to-end test for Day 10 with real HTTP calls and real Socket.IO
//           connections; every check prints a green PASS or red FAIL (exit code
//           1 if anything fails). Three sections.
//           ICE SERVERS: login required, no-store, and the credential logic
//           checked against an independent HMAC computation - only valid URLs
//           are kept, TURN credentials are time-limited and signed, and with
//           nothing configured no servers are returned.
//           STARRED MESSAGES: strangers and outsiders get 404; starring is
//           private, synced live to the user's own devices and harmless when
//           repeated; direct and group stars are listed together newest first
//           with their ciphertext; another user sees nothing; unsending a
//           message removes its star; leaving a group hides its stars.
//           CALLS: validation; strangers cannot ring; the callee and ALL of the
//           callee's devices ring; one call per user; candidates relayed
//           before and after answering (only to the answering device
//           afterwards); strangers cannot answer, inject candidates or hang up;
//           "answered elsewhere"; hang up, reject and cancel; a busy callee is
//           not disturbed and a callee who blocked the caller is never rung,
//           while the caller sees a normal ring in both cases; calling someone
//           you blocked is refused; an unanswered call times out for both sides
//           (the server shortens the ring time in TEST_MODE); a caller leaving
//           while ringing cancels it; the answering device disconnecting ends
//           an active call. Run it with:  npm test -- day10.mjs
//           (about 1-3 minutes; the server must be in TEST_MODE, which the
//           test runner sets).
// =============================================================================
import crypto from 'node:crypto';
import { io } from 'socket.io-client';
import { closePool } from '../src/config/db.js';
import { iceServersFor } from '../src/utils/iceServers.js';

const API = 'http://localhost:5000';
const ORIGIN = 'http://localhost:5173';
const KEY = { kty: 'EC', crv: 'P-256', x: 'A'.repeat(43), y: 'B'.repeat(43) };
const CT = 'QUJDREVGR0g=';
const IV = 'QUJDREVGR0hJSktM';
const PASSWORD = 'correct-horse-battery';
const OFFER = { type: 'offer', sdp: 'v=0\r\no=- 1 1 IN IP4 127.0.0.1\r\ns=-\r\n' };
const ANSWER = { type: 'answer', sdp: 'v=0\r\no=- 2 2 IN IP4 127.0.0.1\r\ns=-\r\n' };
const CAND = { candidate: 'candidate:1 1 udp 2122260223 192.168.1.2 54400 typ host', sdpMid: '0', sdpMLineIndex: 0 };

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

const emit = (socket, event, payload) => new Promise((resolve) => socket.emit(event, payload, resolve));

async function waitEvent(socket, name, { ms = 5000, from = 0, match = () => true } = {}) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const hit = socket.log.slice(from).find((x) => x.e === name && match(x.d));
    if (hit) return hit.d;
    await sleep(50);
  }
  return null;
}

async function sendDirect(fromS, to, toS) {
  const mk = toS.log.length;
  await emit(fromS, 'message:send', { to: to.id, ciphertext: CT, iv: IV });
  return waitEvent(toS, 'message:new', { from: mk });
}

async function sendGroup(fromS, groupId, toS) {
  const mk = toS.log.length;
  await emit(fromS, 'group:send', { groupId, epoch: 1, ciphertext: CT, iv: IV });
  return waitEvent(toS, 'group:message', { from: mk });
}

const n = Math.floor(Math.random() * 90000) + 10000;
const ann = await register(`ann${n}`);
const bob = await register(`bob${n}`);
const cat = await register(`cat${n}`);
const dan = await register(`dan${n}`);
const eve = await register(`eve${n}`);
const annS = await connect(ann);
const bobS = await connect(bob);
const bobS2 = await connect(bob);
const catS = await connect(cat);
const danS = await connect(dan);
const eveS = await connect(eve);

console.log('\n-- ICE servers --');
{
  check('login is required (401)', (await http(null, 'GET', '/calls/ice-servers')).status, 401);
  const r = await http(ann, 'GET', '/calls/ice-servers');
  check('a logged-in user gets a list (200)', [r.status, Array.isArray(r.json.iceServers)], [200, true]);
  check('the response is no-store', r.res.headers.get('cache-control'), 'no-store');

  process.env.STUN_URLS = 'stun:stun.example.org:3478';
  process.env.TURN_URLS = 'turn:turn.example.org:3478?transport=udp, javascript:alert(1)';
  process.env.TURN_SECRET = 'unit-test-secret';
  const now = 1_700_000_000_000;
  const ice = iceServersFor(ann.id, now);
  const username = `${Math.floor(now / 1000) + 3600}:${ann.id}`;
  const credential = crypto.createHmac('sha1', 'unit-test-secret').update(username).digest('base64');
  check('the STUN server is listed', ice.iceServers[0].urls, ['stun:stun.example.org:3478']);
  check('only valid TURN URLs are kept', ice.iceServers[1].urls, ['turn:turn.example.org:3478?transport=udp']);
  check('TURN credentials are time-limited and signed', [ice.iceServers[1].username, ice.iceServers[1].credential], [username, credential]);
  delete process.env.STUN_URLS;
  delete process.env.TURN_URLS;
  delete process.env.TURN_SECRET;
  check('with nothing configured no servers are returned', iceServersFor(ann.id).iceServers, []);
}

console.log('\n-- Starred messages --');
const m1 = await sendDirect(annS, bob, bobS);
{
  check('a stranger cannot star a message (404)', (await http(cat, 'PUT', `/starred/direct/${m1.id}`)).status, 404);
  const mk = annS.log.length;
  check('the sender stars it (200)', (await http(ann, 'PUT', `/starred/direct/${m1.id}`)).status, 200);
  const ev = await waitEvent(annS, 'starred:updated', { from: mk });
  check('the user own devices are told live', [ev?.kind, ev?.messageId, ev?.starred], ['direct', m1.id, true]);
  check('starring twice is harmless (200)', (await http(ann, 'PUT', `/starred/direct/${m1.id}`)).status, 200);
  check('the recipient can star it too (200)', (await http(bob, 'PUT', `/starred/direct/${m1.id}`)).status, 200);

  const list = await http(ann, 'GET', '/starred');
  check('the list shows it with its ciphertext', [list.json.starred.length, list.json.starred[0].kind, list.json.starred[0].message.ciphertext], [1, 'direct', CT]);
  check('another user sees nothing of it', (await http(cat, 'GET', '/starred')).json.starred.length, 0);

  const gid = (await http(ann, 'POST', '/groups', { name: 'Star test', members: [bob.id], envelopes: [wrap(ann.id), wrap(bob.id)] })).json.group.id;
  const gm = await sendGroup(annS, gid, bobS);
  check('an outsider cannot star a group message (404)', (await http(dan, 'PUT', `/starred/group/${gm.id}`)).status, 404);
  check('a member stars a group message (200)', (await http(ann, 'PUT', `/starred/group/${gm.id}`)).status, 200);
  const both = await http(ann, 'GET', '/starred');
  check('direct and group stars are listed newest first', both.json.starred.map((s) => s.kind), ['group', 'direct']);
  check('unstarring works (200)', (await http(ann, 'DELETE', `/starred/group/${gm.id}`)).status, 200);
  check('unstarring again is harmless (200)', (await http(ann, 'DELETE', `/starred/group/${gm.id}`)).status, 200);
  check('one star remains', (await http(ann, 'GET', '/starred')).json.starred.length, 1);

  const m2 = await sendDirect(annS, bob, bobS);
  await http(ann, 'PUT', `/starred/direct/${m2.id}`);
  await http(ann, 'DELETE', `/messages/item/${m2.id}`);
  check('unsending a message removes its star', (await http(ann, 'GET', '/starred')).json.starred.some((s) => s.message.id === m2.id), false);

  await http(bob, 'PUT', `/starred/group/${gm.id}`);
  check('bob has the group message starred', (await http(bob, 'GET', '/starred')).json.starred.some((s) => s.kind === 'group'), true);
  await http(bob, 'POST', `/groups/${gid}/leave`);
  check('after leaving the group its stars are hidden', (await http(bob, 'GET', '/starred')).json.starred.some((s) => s.kind === 'group'), false);
}

console.log('\n-- Calls --');
{
  await emit(annS, 'message:send', { to: dan.id, ciphertext: CT, iv: IV });
  await emit(annS, 'message:send', { to: eve.id, ciphertext: CT, iv: IV });
  await emit(eveS, 'message:send', { to: bob.id, ciphertext: CT, iv: IV });
  await http(dan, 'POST', '/blocks', { userId: ann.id });

  const invite = (s, to, kind = 'audio') => emit(s, 'call:invite', { to: to.id, kind, offer: OFFER });

  check('a malformed invite is rejected', (await emit(annS, 'call:invite', { to: bob.id, kind: 'audio' }))?.ok, false);
  check('calling yourself is rejected', (await invite(annS, ann))?.ok, false);
  check('calling someone you never chatted with is refused', (await invite(annS, cat))?.ok, false);

  let mkB = bobS.log.length;
  let mkB2 = bobS2.log.length;
  const c1 = await invite(annS, bob, 'video');
  check('inviting a contact works', c1?.ok, true);
  const inc = await waitEvent(bobS, 'call:incoming', { from: mkB });
  check('the callee is rung with the offer', [inc?.callId, inc?.from, inc?.kind, inc?.offer?.type], [c1.callId, ann.id, 'video', 'offer']);
  check('every device of the callee rings', (await waitEvent(bobS2, 'call:incoming', { from: mkB2 }))?.callId, c1.callId);
  check('a second call while ringing is refused', (await invite(annS, eve))?.ok, false);

  mkB = bobS.log.length;
  mkB2 = bobS2.log.length;
  check('the caller sends a candidate', (await emit(annS, 'call:ice', { callId: c1.callId, candidate: CAND }))?.ok, true);
  check(
    'both callee devices receive it before the answer',
    [(await waitEvent(bobS, 'call:ice', { from: mkB }))?.candidate?.sdpMid, (await waitEvent(bobS2, 'call:ice', { from: mkB2 }))?.candidate?.sdpMid],
    ['0', '0']
  );
  check('a stranger cannot answer the call', (await emit(catS, 'call:answer', { callId: c1.callId, answer: ANSWER }))?.ok, false);
  check('the caller cannot answer their own call', (await emit(annS, 'call:answer', { callId: c1.callId, answer: ANSWER }))?.ok, false);

  let mkA = annS.log.length;
  mkB2 = bobS2.log.length;
  check('the callee answers', (await emit(bobS, 'call:answer', { callId: c1.callId, answer: ANSWER }))?.ok, true);
  check('the caller receives the answer', (await waitEvent(annS, 'call:answered', { from: mkA }))?.answer?.type, 'answer');
  check('the other callee device is told it was answered elsewhere', (await waitEvent(bobS2, 'call:ended', { from: mkB2 }))?.reason, 'answered_elsewhere');
  check('answering twice is refused', (await emit(bobS, 'call:answer', { callId: c1.callId, answer: ANSWER }))?.ok, false);

  mkA = annS.log.length;
  check('the callee sends a candidate', (await emit(bobS, 'call:ice', { callId: c1.callId, candidate: CAND }))?.ok, true);
  check('the caller receives it', (await waitEvent(annS, 'call:ice', { from: mkA }))?.callId, c1.callId);

  mkB = bobS.log.length;
  mkB2 = bobS2.log.length;
  await emit(annS, 'call:ice', { callId: c1.callId, candidate: CAND });
  check(
    'after the answer only the answering device gets the caller candidates',
    [Boolean(await waitEvent(bobS, 'call:ice', { from: mkB })), await waitEvent(bobS2, 'call:ice', { from: mkB2, ms: 1500 })],
    [true, null]
  );
  check('a stranger cannot inject candidates', (await emit(catS, 'call:ice', { callId: c1.callId, candidate: CAND }))?.ok, false);
  check('a stranger cannot hang up the call', (await emit(catS, 'call:end', { callId: c1.callId }))?.ok, false);

  mkB = bobS.log.length;
  const busy = await invite(eveS, bob);
  check('calling a busy person looks like a normal ring', busy?.ok, true);
  check('the busy person is not disturbed', await waitEvent(bobS, 'call:incoming', { from: mkB, ms: 1500 }), null);
  await emit(eveS, 'call:end', { callId: busy.callId });

  mkB = bobS.log.length;
  check('the caller hangs up', (await emit(annS, 'call:end', { callId: c1.callId }))?.ok, true);
  check('the callee is told', (await waitEvent(bobS, 'call:ended', { from: mkB }))?.reason, 'ended');
  check('an ended call cannot be used any more', (await emit(annS, 'call:ice', { callId: c1.callId, candidate: CAND }))?.ok, false);

  mkA = annS.log.length;
  mkB = bobS.log.length;
  const c2 = await invite(annS, bob);
  await waitEvent(bobS, 'call:incoming', { from: mkB });
  check('the callee rejects', (await emit(bobS, 'call:reject', { callId: c2.callId }))?.ok, true);
  check('the caller is told it was rejected', (await waitEvent(annS, 'call:ended', { from: mkA }))?.reason, 'rejected');

  mkB = bobS.log.length;
  const c3 = await invite(annS, bob);
  await waitEvent(bobS, 'call:incoming', { from: mkB });
  mkB = bobS.log.length;
  await emit(annS, 'call:end', { callId: c3.callId });
  check('cancelling while it rings tells the callee', (await waitEvent(bobS, 'call:ended', { from: mkB }))?.reason, 'cancelled');

  const mkD = danS.log.length;
  const c4 = await invite(annS, dan);
  check('calling someone who blocked you looks normal', c4?.ok, true);
  check('...but they are never rung', await waitEvent(danS, 'call:incoming', { from: mkD, ms: 1500 }), null);
  await emit(annS, 'call:end', { callId: c4.callId });

  await http(ann, 'POST', '/blocks', { userId: eve.id });
  check('calling someone you blocked is refused', (await invite(annS, eve))?.ok, false);

  mkA = annS.log.length;
  mkB = bobS.log.length;
  const c5 = await invite(annS, bob);
  check('an unanswered call times out for the caller', (await waitEvent(annS, 'call:ended', { from: mkA, ms: 20000, match: (d) => d.callId === c5.callId }))?.reason, 'timeout');
  check('...and for the callee', (await waitEvent(bobS, 'call:ended', { from: mkB, ms: 5000, match: (d) => d.callId === c5.callId }))?.reason, 'timeout');

  const annS2 = await connect(ann);
  mkB = bobS.log.length;
  const c6 = await invite(annS2, bob);
  await waitEvent(bobS, 'call:incoming', { from: mkB });
  mkB = bobS.log.length;
  annS2.close();
  check('the callee is told when the caller leaves while ringing', (await waitEvent(bobS, 'call:ended', { from: mkB }))?.reason, 'cancelled');
  void c6;

  mkB = bobS.log.length;
  const c7 = await invite(annS, bob);
  await waitEvent(bobS, 'call:incoming', { from: mkB });
  await emit(bobS, 'call:answer', { callId: c7.callId, answer: ANSWER });
  mkA = annS.log.length;
  bobS.close();
  check('the other side is told when the answering device disconnects', (await waitEvent(annS, 'call:ended', { from: mkA }))?.reason, 'disconnected');
}

for (const s of [annS, bobS, bobS2, catS, danS, eveS]) s.close();
await closePool();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

// File: server/tests/day10.mjs
// End of file