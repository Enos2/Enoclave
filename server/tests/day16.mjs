// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/tests/day16.mjs
// Purpose : Paging of 1-to-1 history with "before": the older page, the boundary, the limit,
//           a bad value, and that an outsider sees nothing; that a resent message is stored
//           once; and the separate socket limits for sending and for receipts. Run it with: npm test -- day16.mjs
// =============================================================================
import { io } from 'socket.io-client';

const API = 'http://localhost:5000';
const ORIGIN = 'http://localhost:5173';
const KEY = { kty: 'EC', crv: 'P-256', x: 'A'.repeat(43), y: 'B'.repeat(43) };
const CT = 'QUJDREVGR0g=';
const IV = 'QUJDREVGR0hJSktM';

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
  const r = await http(null, 'POST', '/auth/register', { username: name, password: 'correct-horse-battery', publicKey: KEY });
  if (r.status !== 201) throw new Error(`register failed (${r.status}): ${JSON.stringify(r.json)}`);
  const cookie = r.res.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
  return { id: r.json.user.id, cookie };
}

const n = Math.floor(Math.random() * 90000) + 10000;
const ann = await register(`ann${n}`);
const ben = await register(`ben${n}`);
const eve = await register(`eve${n}`);

const socket = io(API, { transports: ['websocket'], extraHeaders: { Cookie: ann.cookie, Origin: ORIGIN } });
await new Promise((resolve, reject) => {
  socket.on('connect', resolve);
  socket.on('connect_error', reject);
});

console.log('\n-- History paging --');
const sent = [];
for (let i = 0; i < 5; i += 1) {
  const ack = await new Promise((resolve) => socket.emit('message:send', { to: ben.id, ciphertext: CT, iv: IV }, resolve));
  sent.push(ack?.ok === true);
  await new Promise((r) => setTimeout(r, 15));
}
check('five messages are accepted', sent, [true, true, true, true, true]);

const ids = (r) => r.json.messages.map((m) => m.id);
const all = await http(ben, 'GET', `/messages/${ann.id}?limit=100`);
const latest = await http(ben, 'GET', `/messages/${ann.id}?limit=2`);
check('the latest page is the last two, oldest first', ids(latest), ids(all).slice(3));
const before = latest.json.messages[0].createdAt;
const older = await http(ben, 'GET', `/messages/${ann.id}?limit=2&before=${encodeURIComponent(before)}`);
check('"before" returns the two older ones', ids(older), ids(all).slice(1, 3));
const none = await http(ben, 'GET', `/messages/${ann.id}?before=2000-01-01T00:00:00.000Z`);
check('nothing is older than the first message', ids(none), []);
const junk = await http(ben, 'GET', `/messages/${ann.id}?before=yesterday`);
check('an unreadable "before" is ignored', ids(junk), ids(all));
const outsider = await http(eve, 'GET', `/messages/${ann.id}?before=2100-01-01T00:00:00.000Z`);
check('a third person sees none of it', ids(outsider), []);

console.log('\n-- Retried messages --');
const push = (payload) => new Promise((resolve) => socket.emit('message:send', payload, resolve));
const again = { to: ben.id, ciphertext: 'UkVUUlkwMDE=', iv: 'UkVUUllJVjAwMDAx' };
const count = async () => (await http(ben, 'GET', `/messages/${ann.id}?limit=100`)).json.messages.length;
const start = await count();
check('the message and its retry are both accepted', [(await push(again))?.ok, (await push({ ...again, retry: true }))?.ok], [true, true]);
check('but it is stored once', await count(), start + 1);

console.log('\n-- Socket limits --');
const emit = (event, payload) => new Promise((resolve) => socket.emit(event, payload, resolve));
const receipts = [];
for (let i = 0; i < 40; i += 1) receipts.push((await emit('message:delivered', { ids: [ids(all)[0]] }))?.error === 'Slow down');
check('40 receipts are not refused', receipts.includes(true), false);
check('and sending still works afterwards', (await emit('message:send', { to: ben.id, ciphertext: CT, iv: IV }))?.ok, true);
let refused = null;
for (let i = 0; i < 30 && !refused; i += 1) {
  const ack = await emit('message:send', { to: ben.id, ciphertext: CT, iv: IV });
  if (!ack?.ok) refused = ack.error;
}
check('a flood of messages is still refused', refused, 'Slow down');

socket.close();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

// File: server/tests/day16.mjs
// End of file
