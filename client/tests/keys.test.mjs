// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/keys.test.mjs
// Purpose : Automated test of the key ring (src/lib/keys.js), run in Node where
//           the keystore automatically falls back to memory:  npm test
//           It checks the claim the whole chat history relies on: messages stay
//           readable when EITHER side replaces their encryption key. Alice's
//           side runs through the real module (encryptFor / decryptFrom);
//           Bob's side uses the crypto primitives directly. Steps: a message
//           from Bob decrypts; Alice's message decrypts for Bob; after BOB
//           replaces his key the old message is still readable by Alice, new
//           messages use the new key (and the old key cannot read them); after
//           ALICE replaces her key the old message is still readable and new
//           messages work with her new key.
// =============================================================================
import assert from 'node:assert/strict';
import test from 'node:test';
import { decryptText, derivePairKey, encryptText, generateIdentity } from '../src/lib/crypto.js';
import { commitIdentity, decryptFrom, encryptFor } from '../src/lib/keys.js';

test('history stays readable when either side replaces their key', async () => {
  const alice1 = await generateIdentity();
  await commitIdentity('alice', alice1);

  const bob1 = await generateIdentity();
  const bobAs1 = { id: 'bob', publicKey: bob1.publicJwk };
  const bobKey1 = await derivePairKey(bob1.privateKey, alice1.publicJwk);

  const old = await encryptText(bobKey1, 'old message');
  assert.equal(await decryptFrom(bobAs1, old.ciphertext, old.iv), 'old message');

  const sent = await encryptFor(bobAs1, 'hi bob');
  assert.equal(await decryptText(bobKey1, sent.ciphertext, sent.iv), 'hi bob');

  // Bob replaces his key.
  const bob2 = await generateIdentity();
  const bobAs2 = { id: 'bob', publicKey: bob2.publicJwk };
  assert.equal(await decryptFrom(bobAs2, old.ciphertext, old.iv), 'old message');
  const sent2 = await encryptFor(bobAs2, 'hi new bob');
  const bobKey2 = await derivePairKey(bob2.privateKey, alice1.publicJwk);
  assert.equal(await decryptText(bobKey2, sent2.ciphertext, sent2.iv), 'hi new bob');
  assert.equal(await decryptText(bobKey1, sent2.ciphertext, sent2.iv), null);

  // Alice replaces her key.
  const alice2 = await generateIdentity();
  await commitIdentity('alice', alice2);
  assert.equal(await decryptFrom(bobAs2, old.ciphertext, old.iv), 'old message');
  const sent3 = await encryptFor(bobAs2, 'from the new alice');
  const bobKey3 = await derivePairKey(bob2.privateKey, alice2.publicJwk);
  assert.equal(await decryptText(bobKey3, sent3.ciphertext, sent3.iv), 'from the new alice');
});

// File: client/tests/keys.test.mjs
// End of file