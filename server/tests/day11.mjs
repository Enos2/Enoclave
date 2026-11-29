// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/tests/day11.mjs
// Purpose : End-to-end test for Day 11 with real HTTP calls and real Socket.IO
//           connections; every check prints a green PASS or red FAIL (exit code
//           1 if anything fails). Three sections.
//           USERNAME CHANGE: the profile shows that a change is possible; a
//           wrong passphrase, a malformed or unknown-field request, the current
//           name and a name owned by someone else are all refused; a valid
//           change works, is pushed to the user's other devices, shows in
//           /auth/me, makes the old name unusable for login and the new one
//           usable; a second change straight away is refused with the date; and
//           after the cooldown (the test back-dates the last change in the
//           database) it is allowed again.
//           ADMIN STATS: login and admin rights are required (401 / 404); the
//           numbers have the right shape and grow when a user registers; no user
//           name appears in the output; the health endpoint reports a working
//           database and leaks no configuration.
//           DELIVERY RECEIPTS: the recipient's confirmation reaches the sender
//           with the right fields; a batch of ids works; confirmations for
//           unknown ids, for your own sent messages or by a stranger are
//           silently ignored; malformed requests and lists over 50 are refused;
//           nothing is sent while the recipient has read receipts off, or after
//           the sender blocked the recipient; delivery works again afterwards.
//           Run it with:  npm test -- day11.mjs     (about 1-3 minutes)
// =============================================================================
import crypto from 'node:crypto';
import { io } from 'socket.io-client';
import { query, closePool } from '../src/config/db.js';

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

const login = (username) => http(null, 'POST', '/auth/login', { username, password: PASSWORD });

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

const n = Math.floor(Math.random() * 90000) + 10000;
const ann = await register(`ann${n}`);
const bob = await register(`bob${n}`);
const cat = await register(`cat${n}`);
const nm = await register(`nm${n}`);
const adm = await register(`adm${n}`);
await query('UPDATE users SET is_admin = true WHERE id = $1', [adm.id]);
const annS = await connect(ann);
const bobS = await connect(bob);
const catS = await connect(cat);
const nmS = await connect(nm);

console.log('\n-- Username change --');
{
  const url = '/profile/username';
  const NEWNAME = `renamed${n}`;
  const AGAIN = `again${n}`;

  const p = await http(nm, 'GET', '/profile');
  check('the profile shows the username and that a change is possible', [p.json.profile.username, p.json.profile.canChangeUsername], [nm.name, true]);
  check('a wrong passphrase is refused (401)', (await http(nm, 'PUT', url, { password: 'not-the-password', username: NEWNAME })).status, 401);
  check('a too short name is rejected (400)', (await http(nm, 'PUT', url, { password: PASSWORD, username: 'ab' })).status, 400);
  check('invalid characters are rejected (400)', (await http(nm, 'PUT', url, { password: PASSWORD, username: 'bad name!' })).status, 400);
  check('an unknown field is rejected (400)', (await http(nm, 'PUT', url, { password: PASSWORD, username: NEWNAME, admin: true })).status, 400);
  check('the current name is rejected (400)', (await http(nm, 'PUT', url, { password: PASSWORD, username: nm.name })).status, 400);
  check('a name owned by someone else is refused (409)', (await http(nm, 'PUT', url, { password: PASSWORD, username: ann.name })).status, 409);

  const mk = nmS.log.length;
  const ch = await http(nm, 'PUT', url, { password: PASSWORD, username: NEWNAME });
  check('changing the username works (200)', [ch.status, ch.json.username], [200, NEWNAME]);
  check('the user own devices are told live', (await waitEvent(nmS, 'profile:updated', { from: mk }))?.username, NEWNAME);
  check('/auth/me shows the new username', (await http(nm, 'GET', '/auth/me')).json.user.username, NEWNAME);
  check('the old username can no longer log in (401)', (await login(nm.name)).status, 401);
  check('the new username can log in (200)', (await login(NEWNAME)).status, 200);

  const second = await http(nm, 'PUT', url, { password: PASSWORD, username: AGAIN });
  check('a second change straight away is refused (409) with the date', [second.status, typeof second.json.nextChangeAt], [409, 'string']);
  check('the profile says a change is not possible yet', (await http(nm, 'GET', '/profile')).json.profile.canChangeUsername, false);

  await query("UPDATE users SET username_changed_at = now() - interval '31 days' WHERE id = $1", [nm.id]);
  check('after the cooldown another change is allowed (200)', (await http(nm, 'PUT', url, { password: PASSWORD, username: AGAIN })).status, 200);
}

console.log('\n-- Admin stats --');
{
  check('login is required (401)', (await http(null, 'GET', '/admin-stats')).status, 401);
  check('a normal user gets 404', (await http(cat, 'GET', '/admin-stats')).status, 404);
  check('a normal user gets 404 on health too', (await http(cat, 'GET', '/admin-stats/health')).status, 404);

  const s1 = await http(adm, 'GET', '/admin-stats');
  check('an admin gets the statistics (200)', s1.status, 200);
  check('the numbers have the expected shape', [typeof s1.json.stats.users.total, typeof s1.json.stats.activity.messages24h, typeof s1.json.stats.content.filesBytes, typeof s1.json.stats.moderation.openReports], ['number', 'number', 'number', 'number']);
  check('the test users are counted', s1.json.stats.users.total >= 5, true);
  await register(`extra${n}`);
  const s2 = await http(adm, 'GET', '/admin-stats');
  check('registering a user raises the total', s2.json.stats.users.total >= s1.json.stats.users.total + 1, true);
  check('no individual user name appears in the output', JSON.stringify(s1.json).includes(ann.name), false);
  check('the response is no-store', s1.res.headers.get('cache-control'), 'no-store');

  const h = await http(adm, 'GET', '/admin-stats/health');
  check('health reports a working database', [h.json.health.ok, h.json.health.database.ok], [true, true]);
  check('health numbers are present', [typeof h.json.health.uptimeSeconds, typeof h.json.health.database.latencyMs, typeof h.json.health.database.pool.total], ['number', 'number', 'number']);
  check('health leaks no configuration or secrets', /DATABASE_URL|JWT_SECRET|postgres/i.test(JSON.stringify(h.json)), false);
}

console.log('\n-- Delivery receipts --');
{
  const m1 = await sendDirect(annS, bob, bobS);
  let mk = annS.log.length;
  check('the recipient confirms delivery (ack ok)', (await emit(bobS, 'message:delivered', { ids: [m1.id] }))?.ok, true);
  const ev = await waitEvent(annS, 'message:delivered', { from: mk });
  check('the sender is told with the right fields', [ev?.id, ev?.by, typeof ev?.at], [m1.id, bob.id, 'string']);

  const m2 = await sendDirect(annS, bob, bobS);
  const m3 = await sendDirect(annS, bob, bobS);
  mk = annS.log.length;
  await emit(bobS, 'message:delivered', { ids: [m2.id, m3.id, m2.id] });
  const e2 = await waitEvent(annS, 'message:delivered', { from: mk, match: (d) => d.id === m2.id });
  const e3 = await waitEvent(annS, 'message:delivered', { from: mk, match: (d) => d.id === m3.id });
  check('a batch confirms several messages at once', [e2?.id, e3?.id], [m2.id, m3.id]);

  mk = annS.log.length;
  check('an unknown id still answers ok', (await emit(bobS, 'message:delivered', { ids: [crypto.randomUUID()] }))?.ok, true);
  check('...but nothing is sent', await waitEvent(annS, 'message:delivered', { from: mk, ms: 1500 }), null);

  const mkB = bobS.log.length;
  await emit(annS, 'message:delivered', { ids: [m1.id] });
  check('the sender cannot confirm their own message', await waitEvent(bobS, 'message:delivered', { from: mkB, ms: 1500 }), null);

  mk = annS.log.length;
  await emit(catS, 'message:delivered', { ids: [m1.id] });
  check('a stranger cannot confirm someone else messages', await waitEvent(annS, 'message:delivered', { from: mk, ms: 1500 }), null);

  check('an empty list is refused', (await emit(bobS, 'message:delivered', { ids: [] }))?.ok, false);
  check('a missing list is refused', (await emit(bobS, 'message:delivered', {}))?.ok, false);
  check('an unknown field is refused', (await emit(bobS, 'message:delivered', { ids: [m1.id], x: 1 }))?.ok, false);
  const many = Array.from({ length: 51 }, () => crypto.randomUUID());
  check('more than 50 ids are refused', (await emit(bobS, 'message:delivered', { ids: many }))?.ok, false);

  await http(bob, 'PUT', '/settings', { readReceipts: false });
  mk = annS.log.length;
  await emit(bobS, 'message:delivered', { ids: [m1.id] });
  check('nothing is sent while the recipient has receipts off', await waitEvent(annS, 'message:delivered', { from: mk, ms: 1500 }), null);
  await http(bob, 'PUT', '/settings', { readReceipts: true });

  const m4 = await sendDirect(annS, bob, bobS);
  await http(ann, 'POST', '/blocks', { userId: bob.id });
  mk = annS.log.length;
  await emit(bobS, 'message:delivered', { ids: [m4.id] });
  check('nothing is sent after the sender blocked the recipient', await waitEvent(annS, 'message:delivered', { from: mk, ms: 1500 }), null);
  await http(ann, 'DELETE', `/blocks/${bob.id}`);

  mk = annS.log.length;
  await emit(bobS, 'message:delivered', { ids: [m4.id] });
  check('delivery works again once the block is lifted', (await waitEvent(annS, 'message:delivered', { from: mk }))?.id, m4.id);
}

for (const s of [annS, bobS, catS, nmS]) s.close();
await closePool();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

// File: server/tests/day11.mjs
// End of file