// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/crypto.test.mjs
// Purpose : Automated tests for src/lib/crypto.js, run in Node (which has the
//           same WebCrypto API as the browser):  npm test
//           They prove the properties the whole security model rests on: the
//           fingerprint equals the server's formula (SHA-256 of "<x>.<y>", checked
//           against Node's own crypto); both people derive the same message key
//           and can read each other; tampering and wrong keys are detected
//           (decrypt returns null); output fits the server's validation limits
//           even for 3000 four-byte characters; the private key cannot be
//           exported; group keys survive wrap -> unwrap, work for wrapping to
//           yourself, and cannot be unwrapped by a third party; a message key can
//           never open a wrapped group key (domain separation); and safety
//           numbers are identical on both sides, well-formed, and different for a
//           different person.
// =============================================================================
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import {
  decryptBytes,
  decryptText,
  deriveWrapKey,
  derivePairKey,
  encryptText,
  fingerprintOf,
  generateIdentity,
  importGroupKey,
  newGroupKeyBytes,
  safetyNumber,
  unwrapGroupKey,
  wrapGroupKey,
} from '../src/lib/crypto.js';

test('the fingerprint matches the server formula', async () => {
  const jwk = { kty: 'EC', crv: 'P-256', x: 'A'.repeat(43), y: 'B'.repeat(43) };
  assert.equal(await fingerprintOf(jwk), createHash('sha256').update(`${jwk.x}.${jwk.y}`).digest('hex'));
});

test('both sides derive the same message key', async () => {
  const a = await generateIdentity();
  const b = await generateIdentity();
  const sealed = await encryptText(await derivePairKey(a.privateKey, b.publicJwk), 'hello Nairobi ✓');
  assert.equal(await decryptText(await derivePairKey(b.privateKey, a.publicJwk), sealed.ciphertext, sealed.iv), 'hello Nairobi ✓');
});

test('tampering and wrong keys are detected', async () => {
  const a = await generateIdentity();
  const b = await generateIdentity();
  const c = await generateIdentity();
  const key = await derivePairKey(a.privateKey, b.publicJwk);
  const sealed = await encryptText(key, 'secret');
  const flipped = sealed.ciphertext[0] === 'A' ? `B${sealed.ciphertext.slice(1)}` : `A${sealed.ciphertext.slice(1)}`;
  assert.equal(await decryptText(key, flipped, sealed.iv), null);
  assert.equal(await decryptText(await derivePairKey(a.privateKey, c.publicJwk), sealed.ciphertext, sealed.iv), null);
  assert.equal(await decryptText(key, 'not base64 !!!', sealed.iv), null);
});

test('output fits the server limits', async () => {
  const a = await generateIdentity();
  const b = await generateIdentity();
  const key = await derivePairKey(a.privateKey, b.publicJwk);
  const sealed = await encryptText(key, '😀'.repeat(3000));
  assert.match(sealed.ciphertext, /^[A-Za-z0-9+/=]+$/);
  assert.ok(sealed.ciphertext.length <= 20000, `ciphertext is ${sealed.ciphertext.length} characters`);
  assert.ok(sealed.iv.length >= 16 && sealed.iv.length <= 32);
  assert.deepEqual(Object.keys(a.publicJwk).sort(), ['crv', 'kty', 'x', 'y']);
  assert.match(a.publicJwk.x, /^[A-Za-z0-9_-]{43}$/);
});

test('the private key cannot be exported', async () => {
  const a = await generateIdentity();
  await assert.rejects(() => globalThis.crypto.subtle.exportKey('jwk', a.privateKey));
});

test('group keys survive wrapping, also for oneself, and a third party cannot open them', async () => {
  const admin = await generateIdentity();
  const member = await generateIdentity();
  const other = await generateIdentity();
  const groupKey = await importGroupKey(newGroupKeyBytes());
  const sealed = await encryptText(groupKey, 'group hello');

  const envelope = await wrapGroupKey(groupKey, admin.privateKey, member.publicJwk);
  assert.ok(envelope.wrappedKey.length <= 200 && envelope.wrappedKey.length === 64);
  assert.ok(envelope.iv.length >= 16);
  const unwrapped = await unwrapGroupKey(envelope, member.privateKey, admin.publicJwk);
  assert.equal(await decryptText(unwrapped, sealed.ciphertext, sealed.iv), 'group hello');

  const self = await unwrapGroupKey(await wrapGroupKey(groupKey, admin.privateKey, admin.publicJwk), admin.privateKey, admin.publicJwk);
  assert.equal(await decryptText(self, sealed.ciphertext, sealed.iv), 'group hello');

  await assert.rejects(() => unwrapGroupKey(envelope, other.privateKey, admin.publicJwk));
});

test('a message key cannot open a wrapped group key (domain separation)', async () => {
  const a = await generateIdentity();
  const b = await generateIdentity();
  const envelope = await wrapGroupKey(await importGroupKey(newGroupKeyBytes()), a.privateKey, b.publicJwk);
  const messageKey = await derivePairKey(b.privateKey, a.publicJwk);
  assert.equal(await decryptBytes(messageKey, envelope.wrappedKey, envelope.iv), null);
  assert.notEqual(await deriveWrapKey(b.privateKey, a.publicJwk), messageKey);
});

test('safety numbers are identical on both sides and well formed', async () => {
  const a = await generateIdentity();
  const b = await generateIdentity();
  const c = await generateIdentity();
  const ab = await safetyNumber(a.publicJwk, b.publicJwk);
  assert.equal(ab, await safetyNumber(b.publicJwk, a.publicJwk));
  assert.match(ab, /^\d{5}( \d{5}){5}$/);
  assert.notEqual(ab, await safetyNumber(a.publicJwk, c.publicJwk));
});

// File: client/tests/crypto.test.mjs
// End of file