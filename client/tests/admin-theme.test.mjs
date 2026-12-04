// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/admin-theme.test.mjs
// Purpose : Automated tests for the pure logic behind the Admin console, reporting
//           and the theme, run in Node:  npm test
//           lib/adminutil.js: every offered suspension length lies inside the
//           server's 60-second to one-year range or is the explicit permanent
//           choice; secondsFor maps choices to seconds, null for permanent, and
//           THROWS for an unknown value so a typo can never become a permanent ban;
//           uptime, encrypted-text and suspension labels read well. lib/reportutil.js:
//           the request body for a direct message, a group message and a person has
//           exactly the fields the server expects; the reporter's text is sent only
//           when they opted in and only for messages; notes and text lose control
//           characters (which the server would refuse) and are cut to the server's
//           limits; unknown reasons and missing ids throw; and a FILE message's
//           decryption key can never reach a report, because only the safe preview
//           is used. lib/themeutil.js: unknown or damaged values fall back to the
//           device setting.
// =============================================================================
import assert from 'node:assert/strict';
import test from 'node:test';
import { toB64 } from '../src/lib/crypto.js';
import { DURATIONS, formatUptime, secondsFor, shortCipher, suspensionLabel } from '../src/lib/adminutil.js';
import { encodeAttachment, previewOf } from '../src/lib/payload.js';
import { REASONS, buildReport, cleanText, reasonLabel } from '../src/lib/reportutil.js';
import { normalizeTheme, themeAttribute } from '../src/lib/themeutil.js';

const ID = '3f2b8c1e-5a4d-4e6f-8a9b-0c1d2e3f4a5b';
const ID2 = '9a8b7c6d-1e2f-4a3b-8c4d-5e6f7a8b9c0d';

test('suspension lengths are safe and typos cannot become permanent bans', () => {
  assert.equal(new Set(DURATIONS.map((d) => d.value)).size, DURATIONS.length);
  for (const d of DURATIONS) {
    assert.ok(d.seconds === null || (Number.isInteger(d.seconds) && d.seconds >= 60 && d.seconds <= 31_536_000), d.label);
    assert.equal(secondsFor(d.value), d.seconds);
  }
  assert.equal(secondsFor('86400'), 86_400);
  assert.equal(secondsFor('permanent'), null);
  assert.deepEqual(DURATIONS.filter((d) => d.seconds === null).map((d) => d.value), ['permanent']);
  for (const bad of ['', 'forever', '12', undefined, null, 0, 'PERMANENT']) assert.throws(() => secondsFor(bad), Error, String(bad));
});

test('uptime reads the way an operator expects', () => {
  assert.equal(formatUptime(0), '0s');
  assert.equal(formatUptime(45), '45s');
  assert.equal(formatUptime(7 * 60), '7m');
  assert.equal(formatUptime(5 * 3600 + 12 * 60), '5h 12m');
  assert.equal(formatUptime(3 * 86_400 + 4 * 3600), '3d 4h');
  assert.equal(formatUptime(-5), '0s');
});

test('encrypted text and suspension state are described clearly', () => {
  assert.equal(shortCipher('A'.repeat(100), 10), `${'A'.repeat(10)}… (100 characters)`);
  assert.equal(shortCipher('abc'), 'abc (3 characters)');
  assert.equal(shortCipher(null), '');
  assert.equal(shortCipher(''), '');
  const fmt = (iso) => `<${iso}>`;
  assert.equal(suspensionLabel({ suspended: false }, fmt), 'Not suspended');
  assert.equal(suspensionLabel({ suspended: true, permanent: true }, fmt), 'Suspended permanently');
  assert.equal(suspensionLabel({ suspended: true, permanent: false, suspendedUntil: '2027-01-01T00:00:00Z' }, fmt), 'Suspended until <2027-01-01T00:00:00Z>');
  assert.equal(suspensionLabel({ suspended: true, permanent: false, suspendedUntil: null }, fmt), 'Suspended permanently');
  assert.equal(reasonLabel('spam'), 'Spam');
  assert.equal(reasonLabel('something-new'), 'something-new');
});

test('a report has exactly the fields the server expects', () => {
  const message = { scope: 'message', chatKind: 'direct', messageId: ID, userId: ID2, username: 'bob', text: 'hello' };
  assert.deepEqual(buildReport({ target: message, reason: 'spam' }), { reason: 'spam', type: 'message', messageId: ID });
  assert.deepEqual(
    buildReport({ target: { ...message, chatKind: 'group' }, reason: 'scam', note: '  they asked for money  ', includeText: true }),
    { reason: 'scam', type: 'group_message', messageId: ID, note: 'they asked for money', evidence: 'hello' }
  );
  assert.deepEqual(buildReport({ target: { scope: 'user', chatKind: 'direct', userId: ID2 }, reason: 'harassment', includeText: true }), {
    reason: 'harassment', type: 'user', targetUserId: ID2,
  });
  assert.deepEqual(buildReport({ target: message, reason: 'other', includeText: false }), { reason: 'other', type: 'message', messageId: ID });
  for (const reason of REASONS) assert.equal(buildReport({ target: message, reason }).reason, reason);
});

test('report text is cleaned and bounded, and bad input is refused', () => {
  const message = { scope: 'message', chatKind: 'direct', messageId: ID, text: 'x'.repeat(5000) };
  const body = buildReport({ target: message, reason: 'spam', note: `a\u0000b\u0007c\nline\ttab${'n'.repeat(2000)}`, includeText: true });
  assert.equal(body.note.length, 1000);
  assert.ok(body.note.startsWith('abc\nline\ttab'));
  assert.equal(body.evidence.length, 4000);
  assert.equal(cleanText('  \u0001\u007f  ', 10), '');
  assert.equal(buildReport({ target: message, reason: 'spam', note: '  \u0000  ' }).note, undefined);
  assert.throws(() => buildReport({ target: message, reason: 'boring' }), Error);
  assert.throws(() => buildReport({ target: { scope: 'message', chatKind: 'direct', messageId: null }, reason: 'spam' }), Error);
  assert.throws(() => buildReport({ target: { scope: 'user', userId: '' }, reason: 'spam' }), Error);
});

test('a file message can never leak its decryption key into a report', () => {
  const key = toB64(new Uint8Array(32).fill(7));
  const iv = toB64(new Uint8Array(12).fill(9));
  const raw = encodeAttachment({ kind: 'file', id: ID, key, iv, name: 'secret.pdf', mime: 'application/pdf', size: 1536 });
  assert.ok(raw.includes(key), 'the raw plaintext does contain the key - that is why only the preview is used');
  const body = buildReport({ target: { scope: 'message', chatKind: 'direct', messageId: ID, text: previewOf(raw) }, reason: 'illegal', includeText: true });
  assert.ok(!body.evidence.includes(key) && !body.evidence.includes(iv));
  assert.match(body.evidence, /secret\.pdf/);
});

test('an unknown theme falls back to the device setting', () => {
  for (const t of ['system', 'light', 'dark']) assert.equal(normalizeTheme(t), t);
  for (const bad of ['purple', '', null, undefined, 42, 'DARK']) assert.equal(normalizeTheme(bad), 'system');
  assert.equal(themeAttribute('light'), 'light');
  assert.equal(themeAttribute('dark'), 'dark');
  assert.equal(themeAttribute('system'), null);
  assert.equal(themeAttribute('anything'), null);
});

// File: client/tests/admin-theme.test.mjs
// End of file