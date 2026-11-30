// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/tests/day12.mjs
// Purpose : End-to-end test for Day 12 with real HTTP calls and real Socket.IO
//           connections; every check prints a green PASS or red FAIL (exit code
//           1 if anything fails). Sections.
//           PRIVACY SETTINGS: defaults, validation, live sync to own devices.
//           MESSAGE REQUESTS (recipient policy 'requests'): a stranger's first
//           three messages are delivered, only the first triggers a
//           notification, the fourth is refused, the request is listed with its
//           message count, a stranger cannot accept their own request, and an
//           unanswered request does NOT allow calling; after accepting the
//           sender messages and calls freely.
//           DECLINE / BLOCK / UNIFORMITY: declining deletes the messages and
//           later messages look delivered but are dropped; a BLOCKED stranger
//           sees exactly the same behaviour as a pending one (three silent
//           successes, then the same refusal), so a block cannot be detected.
//           BECOMING KNOWN: a sender is no longer limited once the recipient
//           replies or adds them as a contact.
//           'CONTACTS' AND 'EVERYONE': a contacts-only user refuses strangers
//           with an explanation that is identical for blocked strangers; adding
//           the sender as a contact lets messages through; default users behave
//           as before and get no request notification.
//           SCHEDULED MESSAGES: delivered as a request to a 'requests' user and
//           failed with reason 'not_accepting' for a 'contacts' user.
//           DISCOVERABILITY: a hidden user is missing from prefix search, found
//           by their exact username, and found again when re-enabled.
//           Run it with:  npm test -- day12.mjs     (about 2-4 minutes)
// =============================================================================
import crypto from 'node:crypto';
import { io } from 'socket.io-client';

const API = 'http://localhost:5000';
const ORIGIN = 'http://localhost:5173';
const KEY = { kty: 'EC', crv: 'P-256', x: 'A'.repeat(43), y: 'B'.repeat(43) };
const CT = 'QUJDREVGR0g=';
const IV = 'QUJDREVGR0hJSktM';
const PASSWORD = 'correct-horse-battery';
const OFFER = { type: 'offer', sdp: 'v=0\r\no=- 1 1 IN IP4 127.0.0.1\r\ns=-\r\n' };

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
const inSeconds = (s) => new Date(Date.now() + s * 1000).toISOString();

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

// Sends one message and waits (up to "wait" ms) for the recipient to receive it.
async function attempt(fromS, to, toS, { wait = 4000 } = {}) {
  const mk = toS.log.length;
  const ack = await emit(fromS, 'message:send', { to: to.id, ciphertext: CT, iv: IV });
  const msg = ack?.ok ? await waitEvent(toS, 'message:new', { from: mk, ms: wait }) : null;
  return { ack, msg };
}

const n = Math.floor(Math.random() * 90000) + 10000;
const names = ['ann', 'bob', 'cat', 'dan', 'eve', 'fay', 'gus', 'hal', 'ivy', 'zed', 'hid'];
const u = {};
for (const name of names) u[name] = await register(`${name}${n}`);
const s = {};
for (const name of names.filter((x) => x !== 'hid')) s[name] = await connect(u[name]);

console.log('\n-- Privacy settings --');
{
  const g = await http(u.bob, 'GET', '/privacy');
  check('defaults: anyone can message, discoverable', [g.json.privacy.whoCanMessage, g.json.privacy.discoverable], ['everyone', true]);
  check('an unknown policy is rejected (400)', (await http(u.bob, 'PUT', '/privacy', { whoCanMessage: 'nobody' })).status, 400);
  check('an unknown field is rejected (400)', (await http(u.bob, 'PUT', '/privacy', { admin: true })).status, 400);
  check('an empty update is rejected (400)', (await http(u.bob, 'PUT', '/privacy', {})).status, 400);

  const mk = s.bob.log.length;
  const set = await http(u.bob, 'PUT', '/privacy', { whoCanMessage: 'requests' });
  check('a user switches to message requests (200)', set.json.privacy.whoCanMessage, 'requests');
  check('the own devices are told live', (await waitEvent(s.bob, 'privacy:updated', { from: mk }))?.whoCanMessage, 'requests');
  await http(u.cat, 'PUT', '/privacy', { whoCanMessage: 'contacts' });
  await http(u.ivy, 'PUT', '/privacy', { whoCanMessage: 'requests' });
}

console.log('\n-- Message requests --');
{
  let mk = s.bob.log.length;
  const r1 = await attempt(s.ann, u.bob, s.bob);
  check('a stranger message to a requests user is delivered', [r1.ack?.ok, Boolean(r1.msg)], [true, true]);
  check('the recipient gets a request notification', (await waitEvent(s.bob, 'request:new', { from: mk }))?.from, u.ann.id);

  mk = s.bob.log.length;
  const r2 = await attempt(s.ann, u.bob, s.bob);
  const r3 = await attempt(s.ann, u.bob, s.bob);
  check('the second and third messages are delivered', [r2.ack?.ok, Boolean(r2.msg), r3.ack?.ok, Boolean(r3.msg)], [true, true, true, true]);
  check('only the first message triggers a notification', await waitEvent(s.bob, 'request:new', { from: mk, ms: 1500 }), null);

  const r4 = await attempt(s.ann, u.bob, s.bob, { wait: 500 });
  check('a fourth unanswered message is refused', [r4.ack?.ok, typeof r4.ack?.error], [false, 'string']);
  check('the refusal says the request is not accepted yet', /not accepted/i.test(r4.ack?.error ?? ''), true);

  const list = await http(u.bob, 'GET', '/requests');
  check('the request is listed with its message count', [list.json.requests.length, list.json.requests[0]?.senderId, list.json.requests[0]?.messageCount], [1, u.ann.id, 3]);

  check('an unanswered request does not allow calling', (await emit(s.ann, 'call:invite', { to: u.bob.id, kind: 'audio', offer: OFFER }))?.ok, false);
  check('a stranger cannot accept their own request (404)', (await http(u.ann, 'POST', `/requests/${u.bob.id}/accept`)).status, 404);
  check('an unknown sender gives 404', (await http(u.bob, 'POST', `/requests/${crypto.randomUUID()}/accept`)).status, 404);

  mk = s.bob.log.length;
  check('the recipient accepts (200)', (await http(u.bob, 'POST', `/requests/${u.ann.id}/accept`)).status, 200);
  check('the own devices are told', (await waitEvent(s.bob, 'request:updated', { from: mk }))?.state, 'accepted');
  check('the list is empty afterwards', (await http(u.bob, 'GET', '/requests')).json.requests.length, 0);
  const r5 = await attempt(s.ann, u.bob, s.bob);
  check('an accepted sender can message freely', [r5.ack?.ok, Boolean(r5.msg)], [true, true]);
  const call = await emit(s.ann, 'call:invite', { to: u.bob.id, kind: 'audio', offer: OFFER });
  check('an accepted sender can call', call?.ok, true);
  await emit(s.ann, 'call:end', { callId: call.callId });
}

console.log('\n-- Decline, block and uniform behaviour --');
{
  const e1 = await attempt(s.eve, u.bob, s.bob);
  check('a new stranger request is delivered', [e1.ack?.ok, Boolean(e1.msg)], [true, true]);
  const dec = await http(u.bob, 'POST', `/requests/${u.eve.id}/decline`);
  check('declining works and removes the messages', [dec.status, dec.json.deletedMessages], [200, 1]);
  check('declining again gives 404', (await http(u.bob, 'POST', `/requests/${u.eve.id}/decline`)).status, 404);
  const e2 = await attempt(s.eve, u.bob, s.bob, { wait: 1200 });
  const e3 = await attempt(s.eve, u.bob, s.bob, { wait: 1200 });
  check('after declining, messages look delivered but are dropped', [e2.ack?.ok, e2.msg, e3.ack?.ok, e3.msg], [true, null, true, null]);
  const e4 = await attempt(s.eve, u.bob, s.bob, { wait: 500 });
  check('...until the limit, which gives the same refusal', [e4.ack?.ok, /not accepted/i.test(e4.ack?.error ?? '')], [false, true]);

  await http(u.bob, 'POST', '/blocks', { userId: u.fay.id });
  const f1 = await attempt(s.fay, u.bob, s.bob, { wait: 1000 });
  const f2 = await attempt(s.fay, u.bob, s.bob, { wait: 1000 });
  const f3 = await attempt(s.fay, u.bob, s.bob, { wait: 1000 });
  check('a blocked stranger gets three silent successes, nothing delivered', [f1.ack?.ok, f2.ack?.ok, f3.ack?.ok, f1.msg, f2.msg, f3.msg], [true, true, true, null, null, null]);
  const f4 = await attempt(s.fay, u.bob, s.bob, { wait: 500 });
  check('...then the SAME refusal as a pending request (a block cannot be detected)', [f4.ack?.ok, /not accepted/i.test(f4.ack?.error ?? '')], [false, true]);
}

console.log('\n-- Becoming known --');
{
  const g1 = await attempt(s.gus, u.bob, s.bob);
  check('a stranger request is delivered', g1.ack?.ok, true);
  await emit(s.bob, 'message:send', { to: u.gus.id, ciphertext: CT, iv: IV });
  let all = true;
  for (let i = 0; i < 5; i += 1) {
    const r = await attempt(s.gus, u.bob, s.bob);
    if (!r.ack?.ok || !r.msg) all = false;
  }
  check('once the recipient replies the sender is no longer limited', all, true);

  const h1 = await attempt(s.hal, u.bob, s.bob);
  check('another stranger request is delivered', h1.ack?.ok, true);
  await http(u.bob, 'POST', '/contacts', { userId: u.hal.id });
  all = true;
  for (let i = 0; i < 5; i += 1) {
    const r = await attempt(s.hal, u.bob, s.bob);
    if (!r.ack?.ok || !r.msg) all = false;
  }
  check('once the recipient adds them as a contact they are not limited', all, true);
}

console.log("\n-- 'Contacts only' and default users --");
{
  const k1 = await attempt(s.ann, u.cat, s.cat, { wait: 500 });
  check('a contacts-only user refuses strangers with an explanation', [k1.ack?.ok, /only accepts messages from people they know/i.test(k1.ack?.error ?? '')], [false, true]);
  await http(u.cat, 'POST', '/blocks', { userId: u.ann.id });
  const k2 = await attempt(s.ann, u.cat, s.cat, { wait: 500 });
  check('a BLOCKED stranger gets the identical refusal (no leak)', [k2.ack?.ok, k2.ack?.error], [false, k1.ack?.error]);
  await http(u.cat, 'DELETE', `/blocks/${u.ann.id}`);
  await http(u.cat, 'POST', '/contacts', { userId: u.ann.id });
  const k3 = await attempt(s.ann, u.cat, s.cat);
  check('once added as a contact the message goes through', [k3.ack?.ok, Boolean(k3.msg)], [true, true]);

  const mk = s.dan.log.length;
  const d1 = await attempt(s.ann, u.dan, s.dan);
  check('a default user still receives messages from strangers', [d1.ack?.ok, Boolean(d1.msg)], [true, true]);
  check('...and gets no request notification', await waitEvent(s.dan, 'request:new', { from: mk, ms: 1000 }), null);
}

console.log('\n-- Scheduled messages --');
{
  const mkIvy = s.ivy.log.length;
  const mkZed = s.zed.log.length;
  const a = await http(u.ann, 'POST', '/scheduled', { to: u.ivy.id, ciphertext: CT, iv: IV, deliverAt: inSeconds(12) });
  const b = await http(u.zed, 'POST', '/scheduled', { to: u.cat.id, ciphertext: CT, iv: IV, deliverAt: inSeconds(12) });
  check('scheduling both is accepted (201)', [a.status, b.status], [201, 201]);
  check('a scheduled message to a requests user is delivered', (await waitEvent(s.ivy, 'message:new', { from: mkIvy, ms: 90000 }))?.from, u.ann.id);
  check('a scheduled message to a contacts-only user fails with a reason', (await waitEvent(s.zed, 'scheduled:failed', { from: mkZed, ms: 90000 }))?.reason, 'not_accepting');
}

console.log('\n-- Discoverability --');
{
  const prefix = u.hid.name.slice(0, -1);
  const found = async (q) => (await http(u.ann, 'GET', `/users/search?q=${q}`)).json.users.some((x) => x.id === u.hid.id);
  check('a visible user is found by a partial name', await found(prefix), true);
  await http(u.hid, 'PUT', '/privacy', { discoverable: false });
  check('a hidden user is missing from partial search', await found(prefix), false);
  check('...but is found by their exact username', await found(u.hid.name), true);
  await http(u.hid, 'PUT', '/privacy', { discoverable: true });
  check('re-enabling makes them searchable again', await found(prefix), true);
}

for (const sock of Object.values(s)) sock.close();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

// File: server/tests/day12.mjs
// End of file