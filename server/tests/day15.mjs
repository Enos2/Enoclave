// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/tests/day15.mjs
// Purpose : End-to-end test for Day 15 (web push) with real HTTP calls and real
//           Socket.IO connections; every check prints a green PASS or red FAIL
//           (exit code 1 if anything fails). The server runs in TEST_MODE, where
//           pushes are recorded in an outbox instead of being sent.
//           PLANNER (pure): a message to an offline user plans one push to the
//           recipient only; online users, the sender, messages to oneself,
//           unrelated events and malformed payloads plan nothing; group messages
//           notify offline members except the author; calls notify the callee;
//           plans never contain message content.
//           HOOK: wrapping a broadcast keeps the original working, plans pushes,
//           survives errors in planning, can be removed, and refuses an adapter
//           it cannot observe.
//           ENDPOINT RULES: the four push services are accepted; plain http,
//           look-alike and internal hosts, credentials, odd ports and bare hosts
//           are refused.
//           API: login required; config with a public key; every malformed or
//           dangerous subscription is rejected (400); subscribing is idempotent;
//           the list shows only the host; at most 10 per user; a browser moves to
//           the user who registers it last; unsubscribing works and never reveals
//           anything.
//           END TO END: an offline recipient gets ONE content-free push for a
//           burst of messages; an online one gets none; after disconnecting they
//           do; muted chats stay silent; group messages notify offline members
//           only (not the author, not online members); calls always notify (also
//           twice in a row); a logged-out device gets nothing; the test
//           notification works and says when no device is registered.
//           Run it with:  npm test -- day15.mjs     (about 2-4 minutes)
// =============================================================================
import crypto from 'node:crypto';
import { io } from 'socket.io-client';
import { isAllowedEndpoint } from '../src/utils/pushConfig.js';
import { installPushHook } from '../src/utils/pushHook.js';
import { planPushes } from '../src/utils/pushPlanner.js';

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
const wrap = (id) => ({ userId: id, wrappedKey: 'A'.repeat(64), iv: 'A'.repeat(16) });
const b64u = (n) => crypto.randomBytes(n).toString('base64url');
const sub = (host = 'fcm.googleapis.com') => ({
  endpoint: `https://${host}/fcm/send/${b64u(24)}`,
  expirationTime: null,
  keys: { p256dh: b64u(65), auth: b64u(16) },
});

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

console.log('\n-- Planner (pure) --');
const U = Array.from({ length: 10 }, () => crypto.randomUUID());
const rooms = (...ids) => new Set(ids.map((i) => `user:${i}`));
const nobody = () => false;
const onlineOnly = (...ids) => (id) => ids.includes(id);
{
  check(
    'a message to an offline user plans one push to the recipient',
    planPushes('message:new', { from: U[1], to: U[2] }, rooms(U[1], U[2]), nobody),
    [{ userId: U[2], type: 'message', chat: U[1] }]
  );
  check('...but not when the recipient is online', planPushes('message:new', { from: U[1], to: U[2] }, rooms(U[1], U[2]), onlineOnly(U[2])), []);
  check('a message to yourself plans nothing', planPushes('message:new', { from: U[1], to: U[1] }, rooms(U[1]), nobody), []);
  check(
    'a group message notifies offline members except the author',
    planPushes('group:message', { groupId: U[9], from: U[1] }, rooms(U[1], U[2], U[3]), onlineOnly(U[3])),
    [{ userId: U[2], type: 'group', chat: U[9] }]
  );
  check(
    'an incoming call notifies the callee, with the caller as the chat',
    planPushes('call:incoming', { callId: U[8], from: U[1], kind: 'audio', offer: OFFER }, rooms(U[2]), nobody),
    [{ userId: U[2], type: 'call', chat: U[1] }]
  );
  check('unrelated events plan nothing', ['typing:update', 'message:delivered', 'presence:update', 'poll:new'].flatMap((e) => planPushes(e, { from: U[1], to: U[2], groupId: U[9] }, rooms(U[1], U[2]), nobody)), []);
  check('malformed payloads plan nothing and never throw', [
    planPushes('message:new', null, rooms(U[2]), nobody),
    planPushes('message:new', { from: 'x', to: 'y' }, rooms(U[2]), nobody),
    planPushes('group:message', { groupId: 1 }, rooms(U[2]), nobody),
    planPushes('message:new', { from: U[1], to: U[2] }, undefined, nobody),
    planPushes('message:new', { from: U[1], to: U[2] }, new Set(['lobby', 'user:not-a-uuid']), nobody),
  ], [[], [], [], [], []]);
  check(
    'plans never contain message content',
    /ciphertext|offer|sdp/.test(JSON.stringify(planPushes('call:incoming', { callId: U[8], from: U[1], offer: OFFER }, rooms(U[2]), nobody))),
    false
  );
}

console.log('\n-- Hook --');
{
  const sent = [];
  const planned = [];
  const adapter = { broadcast(packet, opts) { sent.push([packet, opts]); return 'sent'; } };
  const remove = installPushHook(adapter, { isOnline: nobody, onPlan: (items) => planned.push(...items) });
  const result = adapter.broadcast({ data: ['message:new', { from: U[1], to: U[2] }] }, { rooms: rooms(U[1], U[2]) });
  await sleep(30);
  check('the original broadcast still happens and keeps its result', [result, sent.length], ['sent', 1]);
  check('a push was planned', planned.length, 1);

  adapter.broadcast({ data: ['typing:update', {}] }, { rooms: rooms(U[2]) });
  adapter.broadcast({ data: 'not an array' }, {});
  adapter.broadcast({}, undefined);
  await sleep(30);
  check('other packets pass through and plan nothing', [sent.length, planned.length], [4, 1]);

  const fragile = { broadcast: () => 'ok' };
  installPushHook(fragile, { isOnline: () => { throw new Error('boom'); }, onPlan() {}, onError() {} });
  check('an error while planning never breaks delivery', fragile.broadcast({ data: ['message:new', { from: U[1], to: U[2] }] }, { rooms: rooms(U[1], U[2]) }), 'ok');

  remove();
  adapter.broadcast({ data: ['message:new', { from: U[1], to: U[2] }] }, { rooms: rooms(U[1], U[2]) });
  await sleep(30);
  check('removing the hook restores the adapter', planned.length, 1);
  check('an adapter that cannot be observed is refused', installPushHook({}, { isOnline: nobody, onPlan() {} }), null);
}

console.log('\n-- Endpoint rules --');
{
  const good = [
    'https://fcm.googleapis.com/fcm/send/abc',
    'https://updates.push.services.mozilla.com/wpush/v2/abc',
    'https://web.push.apple.com/abc',
    'https://jp.push.apple.com/abc',
    'https://wns2-par02p.notify.windows.com/w/?token=abc',
  ];
  for (const url of good) check(`accepted: ${new URL(url).hostname}`, isAllowedEndpoint(url), true);
  const bad = [
    ['http://fcm.googleapis.com/fcm/send/abc', 'plain http'],
    ['https://evil.example.com/x', 'a host that is not a push service'],
    ['https://fcm.googleapis.com.evil.example/x', 'a look-alike suffix'],
    ['https://evilfcm.googleapis.com/x', 'a look-alike prefix'],
    ['https://127.0.0.1/x', 'an internal address'],
    ['https://[::1]/x', 'an IPv6 internal address'],
    ['https://user:pass@fcm.googleapis.com/x', 'credentials in the address'],
    ['https://fcm.googleapis.com:8443/x', 'a strange port'],
    ['https://fcm.googleapis.com', 'a bare host'],
    ['https://notify.windows.com/x', 'the wildcard domain itself'],
    ['not a url', 'garbage'],
    [`https://fcm.googleapis.com/${'a'.repeat(1000)}`, 'an address over 1000 characters'],
  ];
  for (const [url, label] of bad) check(`refused: ${label}`, isAllowedEndpoint(url), false);
}

const n = Math.floor(Math.random() * 90000) + 10000;
const names = ['ann', 'bob', 'cat', 'dan', 'eve', 'fay', 'gus', 'hal', 'ivy', 'jon', 'kim', 'zed'];
const u = {};
for (const name of names) u[name] = await register(`${name}${n}`);
const annS = await connect(u.ann);
const halS = await connect(u.hal);
let danS = await connect(u.dan);

console.log('\n-- API --');
{
  check('login is required (401)', (await http(null, 'GET', '/push/config')).status, 401);
  const cfg = await http(u.ann, 'GET', '/push/config');
  check('config says push is on and gives a public key', [cfg.json.enabled, /^[A-Za-z0-9_-]{87}$/.test(cfg.json.publicKey ?? '')], [true, true]);

  const base = sub();
  const badBodies = [
    [{ ...base, endpoint: base.endpoint.replace('https', 'http') }, 'a plain http endpoint'],
    [{ ...base, endpoint: 'https://evil.example.com/push/x' }, 'a host that is not a push service'],
    [{ ...base, endpoint: 'https://fcm.googleapis.com.evil.example/x' }, 'a look-alike host'],
    [{ ...base, endpoint: 'https://127.0.0.1/x' }, 'an internal address'],
    [{ ...base, endpoint: 'https://user:pass@fcm.googleapis.com/x' }, 'credentials in the address'],
    [{ ...base, endpoint: 'https://fcm.googleapis.com:8443/x' }, 'a strange port'],
    [{ ...base, endpoint: `https://fcm.googleapis.com/${'a'.repeat(1000)}` }, 'a too long address'],
    [{ ...base, keys: { ...base.keys, p256dh: 'short' } }, 'a malformed public key'],
    [{ ...base, keys: { ...base.keys, auth: 'x'.repeat(40) } }, 'a malformed auth secret'],
    [{ ...base, extra: 1 }, 'an unknown field'],
    [{ endpoint: base.endpoint }, 'missing keys'],
  ];
  for (const [body, label] of badBodies) {
    check(`${label} is rejected (400)`, (await http(u.bob, 'PUT', '/push/subscription', body)).status, 400);
  }
  check('nothing was stored by the bad attempts', (await http(u.bob, 'GET', '/push/subscriptions')).json.subscriptions.length, 0);

  const good = sub();
  check('a valid subscription is stored (200)', (await http(u.bob, 'PUT', '/push/subscription', good)).status, 200);
  check('sending it again is harmless (200)', (await http(u.bob, 'PUT', '/push/subscription', good)).status, 200);
  const list = (await http(u.bob, 'GET', '/push/subscriptions')).json.subscriptions;
  check('the list has one device and shows only the host', [list.length, list[0]?.host, 'endpoint' in (list[0] ?? {})], [1, 'fcm.googleapis.com', false]);

  for (let i = 0; i < 11; i += 1) await http(u.ann, 'PUT', '/push/subscription', sub());
  check('at most 10 subscriptions are kept per user', (await http(u.ann, 'GET', '/push/subscriptions')).json.subscriptions.length, 10);

  const shared = sub();
  await http(u.jon, 'PUT', '/push/subscription', shared);
  await http(u.kim, 'PUT', '/push/subscription', shared);
  check(
    'a browser moves to the user who registered it last',
    [(await http(u.jon, 'GET', '/push/subscriptions')).json.subscriptions.length, (await http(u.kim, 'GET', '/push/subscriptions')).json.subscriptions.length],
    [0, 1]
  );

  const mine = sub();
  await http(u.ivy, 'PUT', '/push/subscription', mine);
  check('unsubscribing works (200)', (await http(u.ivy, 'DELETE', '/push/subscription', { endpoint: mine.endpoint })).status, 200);
  check('...and the list is empty', (await http(u.ivy, 'GET', '/push/subscriptions')).json.subscriptions.length, 0);
  check('unsubscribing an unknown address still answers ok', (await http(u.ivy, 'DELETE', '/push/subscription', { endpoint: sub().endpoint })).status, 200);
  await http(u.kim, 'DELETE', '/push/subscription', { endpoint: mine.endpoint });
  check('nobody can remove another user subscription', (await http(u.kim, 'GET', '/push/subscriptions')).json.subscriptions.length, 1);
  check('an unknown field in unsubscribe is rejected (400)', (await http(u.ivy, 'DELETE', '/push/subscription', { endpoint: mine.endpoint, x: 1 })).status, 400);
}

console.log('\n-- End to end --');
{
  const entries = async () => (await http(u.ann, 'GET', '/push/test-outbox')).json.entries;
  const mark = async () => (await entries()).at(-1)?.n ?? 0;
  const countFor = async (userId, after, type) => (await entries()).filter((e) => e.n > after && e.userId === userId && (!type || e.type === type)).length;
  async function waitPush(userId, after, ms = 5000, type) {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      const hit = (await entries()).find((e) => e.n > after && e.userId === userId && (!type || e.type === type));
      if (hit) return hit;
      await sleep(250);
    }
    return null;
  }
  const say = (socket, to) => emit(socket, 'message:send', { to: to.id, ciphertext: CT, iv: IV });

  // An offline recipient gets one content-free push for a burst.
  let m = await mark();
  await say(annS, u.bob);
  const p1 = await waitPush(u.bob.id, m);
  check('an offline recipient gets a push for a message', [p1?.type, p1?.chat], ['message', u.ann.id]);
  check('the push contains no message text and no names', [p1?.body.includes(CT), p1?.body.includes(u.ann.name)], [false, false]);
  await say(annS, u.bob);
  await sleep(1500);
  check('a second message right after does not notify again', await countFor(u.bob.id, m), 1);

  // An online recipient is not pushed; after disconnecting they are.
  await http(u.dan, 'PUT', '/push/subscription', sub());
  m = await mark();
  await say(annS, u.dan);
  await sleep(2000);
  check('an online recipient gets no push', await countFor(u.dan.id, m), 0);
  danS.close();
  await sleep(800);
  await say(annS, u.dan);
  check('after disconnecting they do', (await waitPush(u.dan.id, m))?.type, 'message');

  // Muted chats stay silent.
  await http(u.gus, 'PUT', '/push/subscription', sub());
  await http(u.gus, 'PUT', `/chats/prefs/direct/${u.ann.id}`, { mutedUntil: new Date(Date.now() + 3_600_000).toISOString() });
  m = await mark();
  await say(annS, u.gus);
  await sleep(2000);
  check('a muted chat does not notify', await countFor(u.gus.id, m), 0);

  // Group messages: offline members only, never the author or online members.
  const gid = (
    await http(u.ann, 'POST', '/groups', { name: 'Push test', members: [u.cat.id, u.hal.id], envelopes: [wrap(u.ann.id), wrap(u.cat.id), wrap(u.hal.id)] })
  ).json.group.id;
  await http(u.cat, 'PUT', '/push/subscription', sub());
  await http(u.hal, 'PUT', '/push/subscription', sub());
  m = await mark();
  await emit(annS, 'group:send', { groupId: gid, epoch: 1, ciphertext: CT, iv: IV });
  const g = await waitPush(u.cat.id, m);
  check('an offline group member gets a push with the group as the chat', [g?.type, g?.chat], ['group', gid]);
  await sleep(1500);
  check('an online member gets none', await countFor(u.hal.id, m), 0);
  check('the author gets none, even with devices registered', await countFor(u.ann.id, m), 0);

  // Calls always notify, also twice in a row.
  await http(u.fay, 'PUT', '/push/subscription', sub());
  await say(annS, u.fay);
  await waitPush(u.fay.id, 0, 5000, 'message');
  m = await mark();
  const c1 = await emit(annS, 'call:invite', { to: u.fay.id, kind: 'audio', offer: OFFER });
  const call1 = await waitPush(u.fay.id, m, 5000, 'call');
  check('an incoming call notifies an offline callee', [c1?.ok, call1?.type, call1?.chat], [true, 'call', u.ann.id]);
  await emit(annS, 'call:end', { callId: c1.callId });
  const m2 = await mark();
  const c2 = await emit(annS, 'call:invite', { to: u.fay.id, kind: 'video', offer: OFFER });
  check('a second call right after notifies again (calls are never limited)', (await waitPush(u.fay.id, m2, 5000, 'call'))?.type, 'call');
  await emit(annS, 'call:end', { callId: c2.callId });

  // A logged-out device gets nothing.
  await http(u.eve, 'PUT', '/push/subscription', sub());
  await http(u.eve, 'POST', '/auth/logout');
  m = await mark();
  await say(annS, u.eve);
  await sleep(2000);
  check('a logged-out device gets no push', await countFor(u.eve.id, m), 0);

  // The test notification.
  m = await mark();
  const t = await http(u.bob, 'POST', '/push/test');
  check('a test notification is accepted (200)', [t.status, t.json.sent >= 1], [200, true]);
  check('...and reaches the device', (await waitPush(u.bob.id, m, 5000, 'test'))?.type, 'test');
  check('without a registered device the test says so (404)', (await http(u.zed, 'POST', '/push/test')).status, 404);
}

annS.close();
halS.close();
danS.close();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

// File: server/tests/day15.mjs
// End of file