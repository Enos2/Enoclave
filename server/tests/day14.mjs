// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/tests/day14.mjs
// Purpose : End-to-end test for Day 14 with real HTTP calls and real Socket.IO
//           connections; every check prints a green PASS or red FAIL (exit code
//           1 if anything fails). Two sections.
//           PRIVACY LEAKS: a recipient who only accepts message requests sends
//           NO delivery tick, NO read receipt and NO typing signal to a stranger
//           whose request is still pending (so pending looks like blocked), the
//           stranger cannot see the recipient's read cursor over HTTP either;
//           after the request is accepted all four work, including for the
//           message that was read earlier. A default-policy user still sends
//           ticks and typing to strangers (no regression).
//           ANNOUNCEMENT-ONLY GROUPS: default off and readable by members;
//           ordinary members cannot change it (403) and outsiders get 404;
//           invalid bodies are rejected; switching it on is pushed live to the
//           members; a non-admin can no longer post (with a clear message) or
//           create a polls (403) while an admin still can; members can still
//           react; promoting a member to admin lets them post; switching it off
//           restores posting for everyone.
//           Run it with:  npm test -- day14.mjs     (about 1-2 minutes)
// =============================================================================
import { io } from 'socket.io-client';

const API = 'http://localhost:5000';
const ORIGIN = 'http://localhost:5173';
const KEY = { kty: 'EC', crv: 'P-256', x: 'A'.repeat(43), y: 'B'.repeat(43) };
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

const n = Math.floor(Math.random() * 90000) + 10000;
const u = {};
for (const name of ['ann', 'bob', 'cat', 'eve']) u[name] = await register(`${name}${n}`);
const s = {};
for (const name of Object.keys(u)) s[name] = await connect(u[name]);

console.log('\n-- Privacy leaks --');
{
  await http(u.bob, 'PUT', '/privacy', { whoCanMessage: 'requests' });

  let mkB = s.bob.log.length;
  await emit(s.ann, 'message:send', { to: u.bob.id, ciphertext: CT, iv: IV });
  const m1 = await waitEvent(s.bob, 'message:new', { from: mkB });
  check('a stranger request is delivered to the restricted user', Boolean(m1), true);

  let mkA = s.ann.log.length;
  await emit(s.bob, 'message:delivered', { ids: [m1.id] });
  check('no delivery tick goes to a pending stranger', await waitEvent(s.ann, 'message:delivered', { from: mkA, ms: 1500 }), null);

  mkA = s.ann.log.length;
  await emit(s.bob, 'receipt:read', { peerId: u.ann.id, upTo: m1.id });
  check('no read receipt goes to a pending stranger', await waitEvent(s.ann, 'receipt:read', { from: mkA, ms: 1500 }), null);
  check('the read cursor is hidden over HTTP too', (await http(u.ann, 'GET', `/receipts/direct/${u.bob.id}`)).json.theirs, null);

  mkB = s.bob.log.length;
  s.ann.emit('typing:set', { to: u.bob.id, typing: true });
  check('no typing signal comes from a pending stranger', await waitEvent(s.bob, 'typing:update', { from: mkB, ms: 1500 }), null);

  check('the recipient accepts the request (200)', (await http(u.bob, 'POST', `/requests/${u.ann.id}/accept`)).status, 200);

  mkA = s.ann.log.length;
  await emit(s.bob, 'message:delivered', { ids: [m1.id] });
  check('after accepting, the delivery tick works', (await waitEvent(s.ann, 'message:delivered', { from: mkA }))?.id, m1.id);

  mkA = s.ann.log.length;
  await emit(s.bob, 'receipt:read', { peerId: u.ann.id, upTo: m1.id });
  check('...and the read receipt works', (await waitEvent(s.ann, 'receipt:read', { from: mkA }))?.upTo, m1.id);
  check('...and the earlier read cursor becomes visible', typeof (await http(u.ann, 'GET', `/receipts/direct/${u.bob.id}`)).json.theirs, 'string');

  mkB = s.bob.log.length;
  s.ann.emit('typing:set', { to: u.bob.id, typing: true });
  check('...and typing works', (await waitEvent(s.bob, 'typing:update', { from: mkB }))?.from, u.ann.id);

  const mkE = s.eve.log.length;
  await emit(s.ann, 'message:send', { to: u.eve.id, ciphertext: CT, iv: IV });
  const m2 = await waitEvent(s.eve, 'message:new', { from: mkE });
  mkA = s.ann.log.length;
  await emit(s.eve, 'message:delivered', { ids: [m2.id] });
  check('a default user still sends delivery ticks to strangers', (await waitEvent(s.ann, 'message:delivered', { from: mkA }))?.id, m2.id);
  const mkE2 = s.eve.log.length;
  s.ann.emit('typing:set', { to: u.eve.id, typing: true });
  check('...and still receives typing from strangers', (await waitEvent(s.eve, 'typing:update', { from: mkE2 }))?.from, u.ann.id);
}

console.log('\n-- Announcement-only groups --');
{
  const gid = (
    await http(u.ann, 'POST', '/groups', {
      name: 'Announcements',
      members: [u.bob.id, u.cat.id],
      envelopes: [wrap(u.ann.id), wrap(u.bob.id), wrap(u.cat.id)],
    })
  ).json.group.id;
  const url = `/group-settings/${gid}`;
  const send = (sock) => emit(sock, 'group:send', { groupId: gid, epoch: 1, ciphertext: CT, iv: IV });
  const poll = (user) => http(user, 'POST', `/polls/groups/${gid}`, { epoch: 1, ciphertext: CT, iv: IV, optionCount: 2 });

  check('announcement-only is off by default and members can read it', (await http(u.bob, 'GET', url)).json.settings.announcementOnly, false);
  check('an outsider cannot read the setting (404)', (await http(u.eve, 'GET', url)).status, 404);
  check('before it is on, a member can post', (await send(s.bob))?.ok, true);

  check('an ordinary member cannot change it (403)', (await http(u.bob, 'PUT', url, { announcementOnly: true })).status, 403);
  check('an outsider cannot change it (404)', (await http(u.eve, 'PUT', url, { announcementOnly: true })).status, 404);
  check('a non-boolean value is rejected (400)', (await http(u.ann, 'PUT', url, { announcementOnly: 'yes' })).status, 400);
  check('an unknown field is rejected (400)', (await http(u.ann, 'PUT', url, { announcementOnly: true, x: 1 })).status, 400);

  const mk = s.bob.log.length;
  check('an admin switches it on (200)', (await http(u.ann, 'PUT', url, { announcementOnly: true })).status, 200);
  const ev = await waitEvent(s.bob, 'group:updated', { from: mk, match: (d) => d.type === 'settings_changed' });
  check('members are told live', [ev?.groupId, ev?.announcementOnly], [gid, true]);

  const refused = await send(s.bob);
  check('a non-admin can no longer post, with a clear message', [refused?.ok, /only admins/i.test(refused?.error ?? '')], [false, true]);
  const mkC = s.cat.log.length;
  check('an admin can still post', (await send(s.ann))?.ok, true);
  const gm = await waitEvent(s.cat, 'group:message', { from: mkC });
  check('the members receive the admin post', gm?.groupId, gid);

  check('a non-admin cannot create a poll (403)', (await poll(u.bob)).status, 403);
  check('an admin can create a poll (201)', (await poll(u.ann)).status, 201);
  check('members can still react to posts (200)', (await http(u.bob, 'PUT', `/reactions/group/${gm.id}`, { reaction: 'heart' })).status, 200);

  check('an admin promotes a member (200)', (await http(u.ann, 'PUT', `/groups/${gid}/members/${u.bob.id}/role`, { role: 'admin' })).status, 200);
  check('the new admin can post', (await send(s.bob))?.ok, true);

  await http(u.ann, 'PUT', url, { announcementOnly: false });
  check('with it switched off an ordinary member can post again', (await send(s.cat))?.ok, true);
  check('and create polls again (201)', (await poll(u.cat)).status, 201);
}

for (const sock of Object.values(s)) sock.close();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

// File: server/tests/day14.mjs
// End of file