// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/e2e-helpers.test.mjs
// Purpose : Automated tests for the helpers of the browser test runner, run in
//           Node:  npm test  (they need neither Playwright nor a browser).
//           The independent one-time-password code is checked against the five
//           official RFC 6238 test vectors (secret "12345678901234567890", the
//           6-digit code is the last six digits of the RFC's 8-digit values) and the
//           Base32 decoder against the RFC's own secret and bad input. uniqueName
//           must always produce a valid username (lowercase letters, digits,
//           underscore, at most 24 characters, never empty), until must return the
//           first truthy value, keep polling through errors and falsy answers, and
//           fail with a message that names what was awaited; withTimeout must reject
//           slow promises; excerpt and stripAnsi must produce readable report text.
// =============================================================================
import assert from 'node:assert/strict';
import test from 'node:test';
import { base32Decode, totp } from '../e2e/lib/totp.mjs';
import { excerpt, stripAnsi, green, red, rand, uniqueName, until, withTimeout } from '../e2e/lib/util.mjs';

const RFC_SECRET = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';

test('one-time codes match the official RFC 6238 vectors', () => {
  const vectors = [
    [59, '287082'],
    [1111111109, '081804'],
    [1111111111, '050471'],
    [1234567890, '005924'],
    [2000000000, '279037'],
  ];
  for (const [seconds, code] of vectors) assert.equal(totp(RFC_SECRET, seconds * 1000), code, `at ${seconds} s`);
  assert.equal(totp(RFC_SECRET, 59_000), totp(RFC_SECRET, 30_000), 'the same 30-second step gives the same code');
  assert.notEqual(totp(RFC_SECRET, 59_000), totp(RFC_SECRET, 60_000), 'the next step gives another code');
});

test('Base32 decoding handles the RFC secret and rejects bad input', () => {
  assert.equal(base32Decode(RFC_SECRET).toString('ascii'), '12345678901234567890');
  assert.equal(base32Decode(RFC_SECRET.toLowerCase()).toString('ascii'), '12345678901234567890');
  assert.equal(base32Decode('MFRGG===').toString('ascii'), 'abc');
  assert.throws(() => base32Decode('ABC1'), /Invalid Base32/);
});

test('generated usernames are always valid and unique per tag', () => {
  for (const label of ['alice', 'alice-phone', 'Moderator!!', '', '###', 'averyveryverylonglabel']) {
    const name = uniqueName(label, '12345');
    assert.match(name, /^[a-z0-9_]{3,24}$/, name);
    assert.ok(name.startsWith('e2e_') && name.endsWith('_12345'));
  }
  assert.notEqual(uniqueName('alice', '11111'), uniqueName('alice', '22222'));
  assert.match(rand(), /^\d{5}$/);
});

test('until waits for the first truthy answer and explains a timeout', async () => {
  let calls = 0;
  const found = await until(() => ++calls >= 3 && 'ok', { timeout: 2000, interval: 10 });
  assert.equal(found, 'ok');
  assert.equal(calls, 3);

  let tries = 0;
  assert.equal(await until(() => { tries += 1; if (tries < 3) throw new Error('not yet'); return 42; }, { timeout: 2000, interval: 10 }), 42);

  await assert.rejects(() => until(() => false, { timeout: 120, interval: 20, message: 'the thing' }), /Timed out after 120 ms waiting for the thing/);
  await assert.rejects(() => until(() => { throw new Error('boom'); }, { timeout: 100, interval: 20, message: 'x' }), /waiting for x \(boom\)/);

  await assert.rejects(() => withTimeout(new Promise(() => {}), 50, 'too slow'), /too slow/);
  assert.equal(await withTimeout(Promise.resolve(7), 1000, 'unused'), 7);
});

test('report text is readable and colour codes can be removed', () => {
  assert.equal(excerpt('  a\n\n  b\t c  '), 'a b c');
  assert.equal(excerpt('x'.repeat(600), 10), 'xxxxxxxxxx');
  assert.equal(excerpt(null), '');
  assert.equal(stripAnsi(`${green('PASS')} and ${red('FAIL')}`), 'PASS and FAIL');
});

// File: client/tests/e2e-helpers.test.mjs
// End of file