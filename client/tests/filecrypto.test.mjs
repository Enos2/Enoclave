// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/filecrypto.test.mjs
// Purpose : Automated tests for lib/filecrypto.js, run in Node:  npm test
//           Files of 0, 1, 5, 12, 1000 and 1,000,000 bytes decrypt back to
//           exactly the original; the ciphertext size always equals
//           max(12, 4 + length) + 16 and is never under the server's 28-byte
//           minimum, even for an empty file; a wrong key, a wrong IV, a flipped
//           byte and a truncated upload are all rejected with null; and every
//           encryption uses a fresh key, IV and ciphertext even for identical
//           data.
// =============================================================================
import assert from 'node:assert/strict';
import test from 'node:test';
import { decryptFile, encryptFile } from '../src/lib/filecrypto.js';

const sample = (n) => Uint8Array.from({ length: n }, (_, i) => i % 251);

test('files of any size round trip and respect the server size rules', async () => {
  for (const n of [0, 1, 5, 12, 1000, 1_000_000]) {
    const data = sample(n);
    const { ciphertext, key, iv } = await encryptFile(data);
    assert.equal(ciphertext.length, Math.max(12, 4 + n) + 16, `size for ${n} bytes`);
    assert.ok(ciphertext.length >= 28, 'the server refuses uploads under 28 bytes');
    assert.deepEqual(await decryptFile(ciphertext, key, iv), data, `round trip for ${n} bytes`);
  }
});

test('wrong keys, tampering and truncation are rejected', async () => {
  const { ciphertext, key, iv } = await encryptFile(sample(500));
  const other = await encryptFile(sample(500));
  assert.equal(await decryptFile(ciphertext, other.key, iv), null);
  assert.equal(await decryptFile(ciphertext, key, other.iv), null);

  const flipped = ciphertext.slice();
  flipped[10] ^= 0xff;
  assert.equal(await decryptFile(flipped, key, iv), null);
  assert.equal(await decryptFile(ciphertext.slice(0, ciphertext.length - 1), key, iv), null);
  assert.equal(await decryptFile(new Uint8Array(3), key, iv), null);
});

test('every file gets a fresh key, IV and ciphertext', async () => {
  const a = await encryptFile(sample(64));
  const b = await encryptFile(sample(64));
  assert.notDeepEqual(a.key, b.key);
  assert.notDeepEqual(a.iv, b.iv);
  assert.notDeepEqual(a.ciphertext, b.ciphertext);
  assert.equal(a.key.length, 32);
  assert.equal(a.iv.length, 12);
});

// File: client/tests/filecrypto.test.mjs
// End of file