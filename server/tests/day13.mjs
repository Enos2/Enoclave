// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/tests/day13.mjs
// Purpose : End-to-end test for Day 13 with real HTTP calls and real Socket.IO
//           connections; every check prints a green PASS or red FAIL (exit code
//           1 if anything fails). Two sections.
//           GROUP-ADD SETTINGS AND ENFORCEMENT: defaults and validation; live
//           sync to the user's own devices; a stranger cannot add a
//           'contacts' user or a 'nobody' user, and the refusal text is
//           IDENTICAL to the one for a blocked user and an unknown user (so the
//           setting cannot be detected); creating a group with a restricted user
//           is refused too; adding becomes possible once the person added you
//           as a contact, or has messaged you; a 'nobody' user still cannot be
//           added by a contact, but CAN join through an invite link that an admin
//           approves (asking to join is consent); switching back to 'everyone'
//           makes adding work again; default users are unaffected.
//           EXPORT AND CHECKUP: the data export contains the privacy settings,
//           the group-add setting, verified contacts, message requests, star and
//           poll counts and username-change info, and still no secrets; the
//           security checkup shows a verified-contacts check, hides the
//           "anyone can message you" note for users who changed it and shows it
//           for those who did not, and turns into a WARNING (with a lower score,
//           and still_current false in the export) when a verified contact
//           changes their key.
//           Run it with:  npm test -- day13.mjs     (about 1-3 minutes)
// =============================================================================
import crypto from 'node:crypto';
import { io } from 'socket.io-client';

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
for (const name of ['ann', 'bob', 'cat', 'dan', 'eve', 'fay', 'gus', 'hal']) u[name] = await register(`${name}${n}`);
const catS = await connect(u.cat);
const halS = await connect(u.hal);

const gid = (
  await http(u.ann, 'POST', '/groups', {
    name: 'Add controls',
    members: [u.bob.id],
    envelopes: [wrap(u.ann.id), wrap(u.bob.id)],
  })
).json.group.id;
const addTo = (who) => http(u.ann, 'POST', `/groups/${gid}/members`, { userId: who.id, wrappedKey: 'A'.repeat(64), iv: 'A'.repeat(16) });

console.log('\n-- Group-add settings --');
{
  check('default: anyone can add you', (await http(u.cat, 'GET', '/group-privacy')).json.groupPrivacy.whoCanAdd, 'everyone');
  check('an unknown value is rejected (400)', (await http(u.cat, 'PUT', '/group-privacy', { whoCanAdd: 'friends' })).status, 400);
  check('an unknown field is rejected (400)', (await http(u.cat, 'PUT', '/group-privacy', { whoCanAdd: 'nobody', admin: true })).status, 400);
  check('an empty update is rejected (400)', (await http(u.cat, 'PUT', '/group-privacy', {})).status, 400);

  const mk = catS.log.length;
  const set = await http(u.cat, 'PUT', '/group-privacy', { whoCanAdd: 'contacts' });
  check('a user restricts adding to contacts (200)', set.json.groupPrivacy.whoCanAdd, 'contacts');
  check('the own devices are told live', (await waitEvent(catS, 'group-privacy:updated', { from: mk }))?.whoCanAdd, 'contacts');
  await http(u.dan, 'PUT', '/group-privacy', { whoCanAdd: 'nobody' });
  await http(u.gus, 'PUT', '/group-privacy', { whoCanAdd: 'nobody' });
  await http(u.hal, 'PUT', '/group-privacy', { whoCanAdd: 'contacts' });
  await http(u.eve, 'POST', '/blocks', { userId: u.ann.id });
}

console.log('\n-- Adding people to groups --');
{
  const r1 = await addTo(u.cat);
  check('a stranger cannot add a contacts-only user (409)', r1.status, 409);
  const text = r1.json.error;
  const r2 = await addTo(u.dan);
  check('a nobody user gives the identical answer', [r2.status, r2.json.error], [409, text]);
  const r3 = await addTo(u.eve);
  check('a user who blocked you gives the identical answer', [r3.status, r3.json.error], [409, text]);
  const r4 = await http(u.ann, 'POST', `/groups/${gid}/members`, { userId: crypto.randomUUID(), wrappedKey: 'A'.repeat(64), iv: 'A'.repeat(16) });
  check('an unknown user gives the identical answer', [r4.status, r4.json.error], [409, text]);

  const created = await http(u.ann, 'POST', '/groups', { name: 'With cat', members: [u.cat.id], envelopes: [wrap(u.ann.id), wrap(u.cat.id)] });
  check('creating a group with a restricted user is refused (409)', [created.status, created.json.error], [409, text]);

  await http(u.cat, 'POST', '/contacts', { userId: u.ann.id });
  check('once they added you as a contact the add works (201)', (await addTo(u.cat)).status, 201);

  await http(u.dan, 'POST', '/contacts', { userId: u.ann.id });
  check('a nobody user still cannot be added, even by a contact (409)', (await addTo(u.dan)).status, 409);

  const inv = await http(u.ann, 'POST', `/groups/${gid}/invites`, { ttlSeconds: 3600, maxUses: 5 });
  const red = await http(u.dan, 'POST', '/invites/redeem', { token: inv.json.token });
  check('a nobody user can still ask to join with an invite link', red.json.status, 'pending');
  const ap = await http(u.ann, 'POST', `/groups/${gid}/join-requests/${u.dan.id}/approve`, { wrappedKey: 'A'.repeat(64), iv: 'A'.repeat(16) });
  check('and an admin can approve that request (200)', ap.status, 200);
  check('they are now a member', (await http(u.dan, 'GET', `/groups/${gid}`)).status, 200);

  check('another nobody user cannot be added (409)', (await addTo(u.gus)).status, 409);
  await http(u.gus, 'PUT', '/group-privacy', { whoCanAdd: 'everyone' });
  check('after switching back to everyone the add works (201)', (await addTo(u.gus)).status, 201);

  check('a contacts-only user who never dealt with you cannot be added (409)', (await addTo(u.hal)).status, 409);
  await emit(halS, 'message:send', { to: u.ann.id, ciphertext: CT, iv: IV });
  check('once they have messaged you they can be added (201)', (await addTo(u.hal)).status, 201);

  check('a default user can be added (201)', (await addTo(u.fay)).status, 201);
}

console.log('\n-- Export and checkup --');
{
  await http(u.ann, 'PUT', '/privacy', { whoCanMessage: 'requests' });
  await http(u.ann, 'PUT', '/group-privacy', { whoCanAdd: 'contacts' });
  check('verifying a person works (200)', (await http(u.ann, 'PUT', `/verifications/${u.fay.id}`, { fingerprint: fp(KEY) })).status, 200);

  const sec1 = await http(u.ann, 'GET', '/account/security');
  check('the checkup shows verified contacts as fine', sec1.json.checks.find((c) => c.id === 'verified_keys')?.status, 'ok');
  check('a user with message requests on gets no "anyone can message you" note', sec1.json.checks.some((c) => c.id === 'strangers'), false);
  check('a default user does get that note', (await http(u.bob, 'GET', '/account/security')).json.checks.some((c) => c.id === 'strangers'), true);

  const exportOf = async (user) => {
    const res = await fetch(`${API}/api/account/export`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: ORIGIN, Cookie: user.cookie },
      body: JSON.stringify({ password: PASSWORD }),
    });
    const text = await res.text();
    return { status: res.status, text, data: JSON.parse(text) };
  };

  const e1 = await exportOf(u.ann);
  check('the export succeeds (200)', e1.status, 200);
  check('it includes the message privacy setting', e1.data.privacy.who_can_message, 'requests');
  check('it includes the group-add setting', e1.data.groupPrivacy.who_can_add, 'contacts');
  check('it lists the verified contact as still current', [e1.data.verifiedContacts.length, e1.data.verifiedContacts[0]?.still_current], [1, true]);
  check('it includes the username-change date', 'username_changed_at' in e1.data.profile, true);
  check('it includes star and poll counts', [typeof e1.data.starredCount, typeof e1.data.polls.created, typeof e1.data.polls.voted], ['number', 'number', 'number']);
  check('it lists message requests received', Array.isArray(e1.data.messageRequestsReceived), true);
  check('it never contains secrets', [/password_hash/i, /secret_enc/i, /code_hash/i].some((r) => r.test(e1.text)), false);

  check('the verified person rotates their key (200)', (await http(u.fay, 'PUT', '/users/me/key', { publicKey: NEW_KEY, password: PASSWORD })).status, 200);
  const sec2 = await http(u.ann, 'GET', '/account/security');
  check('the checkup warns that a verified contact changed their key', sec2.json.checks.find((c) => c.id === 'verified_keys')?.status, 'warn');
  check('the score dropped', sec2.json.score < sec1.json.score, true);
  const e2 = await exportOf(u.ann);
  check('the export marks the verification as no longer current', e2.data.verifiedContacts[0]?.still_current, false);
}

catS.close();
halS.close();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

// File: server/tests/day13.mjs
// End of file