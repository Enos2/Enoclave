// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/group-keys.test.mjs
// Purpose : Automated test of the group key flow (src/actions/group-keys.js), run
//           in Node where the keystore falls back to memory:  npm test
//           Three people act in turn on one "device", switching the loaded
//           identity as the browser would. EPOCH 1: Alice creates the key and
//           wraps it for herself and Bob (envelopes of the exact shape the server
//           stores: 64-character wrapped key, 16-character IV); Bob ingests his
//           envelope - with Alice's public key as wrapper, as the server returns
//           it - and reads Alice's message. EPOCH 2 (Bob was removed): Alice
//           rekeys for herself and Carol. Bob tries to ingest Carol's envelope and
//           cannot (no epoch-2 key, cannot read epoch 2) yet still reads epoch 1;
//           Carol reads epoch 2 but NOT epoch 1 (she was never given it). An
//           envelope that cannot be opened is skipped without an error, and
//           ingesting twice changes nothing.
// =============================================================================
import assert from 'node:assert/strict';
import test from 'node:test';
import { buildEnvelopes, decryptGroup, encryptGroup, getGroupKey, ingestEnvelopes, newGroupKey, saveGroupKey } from '../src/actions/group-keys.js';
import { generateIdentity } from '../src/lib/crypto.js';
import { commitIdentity } from '../src/lib/keys.js';

const asServer = (env, epoch, wrapper) => ({ epoch, wrappedKey: env.wrappedKey, iv: env.iv, wrapperPublicKey: wrapper.publicJwk });

test('group keys travel through envelopes, survive rekeys and stay private', async () => {
  const alice = await generateIdentity();
  const bob = await generateIdentity();
  const carol = await generateIdentity();
  const member = (id, who) => ({ id, publicKey: who.publicJwk });

  // Epoch 1: Alice creates the group.
  await commitIdentity('alice', alice);
  await saveGroupKey('g1', 1, await newGroupKey());
  const key1 = await getGroupKey('g1', 1);
  const envs1 = await buildEnvelopes(key1, [member('alice', alice), member('bob', bob)]);
  assert.deepEqual(envs1.map((e) => e.userId), ['alice', 'bob']);
  assert.ok(envs1.every((e) => e.wrappedKey.length === 64 && e.iv.length === 16));
  const sealed1 = await encryptGroup('g1', 1, 'epoch one');

  // Bob receives his envelope and can read.
  await commitIdentity('bob', bob);
  assert.equal(await getGroupKey('g1', 1), null);
  assert.equal(await ingestEnvelopes('g1', [asServer(envs1[1], 1, alice)]), 1);
  assert.equal(await decryptGroup('g1', 1, sealed1.ciphertext, sealed1.iv), 'epoch one');
  assert.equal(await ingestEnvelopes('g1', [asServer(envs1[1], 1, alice)]), 1); // idempotent

  // Epoch 2: Bob is removed, Alice rekeys for herself and Carol.
  await commitIdentity('alice', alice);
  await saveGroupKey('g1', 2, await newGroupKey());
  const key2 = await getGroupKey('g1', 2);
  const envs2 = await buildEnvelopes(key2, [member('alice', alice), member('carol', carol)]);
  const sealed2 = await encryptGroup('g1', 2, 'epoch two');

  // Bob cannot open Carol's envelope and has no epoch-2 key, but still reads epoch 1.
  await commitIdentity('bob', bob);
  assert.equal(await ingestEnvelopes('g1', [asServer(envs2[1], 2, alice)]), 2);
  assert.equal(await getGroupKey('g1', 2), null);
  assert.equal(await decryptGroup('g1', 2, sealed2.ciphertext, sealed2.iv), null);
  assert.equal(await decryptGroup('g1', 1, sealed1.ciphertext, sealed1.iv), 'epoch one');

  // Carol reads epoch 2 but never had epoch 1.
  await commitIdentity('carol', carol);
  await ingestEnvelopes('g1', [asServer(envs2[1], 2, alice)]);
  assert.equal(await decryptGroup('g1', 2, sealed2.ciphertext, sealed2.iv), 'epoch two');
  assert.equal(await decryptGroup('g1', 1, sealed1.ciphertext, sealed1.iv), null);
});

// File: client/tests/group-keys.test.mjs
// End of file