// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/trust.test.mjs
// Purpose : Automated tests for lib/trust.js and actions/trust.js, run in Node
//           (the keystore falls back to memory):  npm test
//           compareFingerprints answers new / same / changed and the remembered-value
//           name contains BOTH the user and the person. The full flow: the first key
//           is remembered silently with no warning; the same key stays quiet; a
//           replaced key raises a warning that names the old and the new fingerprint
//           and STAYS (checking again does not clear it) until it is acknowledged;
//           after acknowledging the new key is the normal one; going back to the old
//           key is a change again; and a second account in the same browser remembers
//           things separately, so it sees the person's key as new.
// =============================================================================
import assert from 'node:assert/strict';
import test from 'node:test';
import { acknowledgeKey, checkPeerKey } from '../src/actions/trust.js';
import { fingerprintOf, generateIdentity } from '../src/lib/crypto.js';
import { getState } from '../src/lib/store.js';
import { compareFingerprints, peerFpKey } from '../src/lib/trust.js';

test('fingerprints are compared and remembered per user and person', () => {
  assert.equal(compareFingerprints(null, 'aa'), 'new');
  assert.equal(compareFingerprints(undefined, 'aa'), 'new');
  assert.equal(compareFingerprints('', 'aa'), 'new');
  assert.equal(compareFingerprints('aa', 'aa'), 'same');
  assert.equal(compareFingerprints('aa', 'bb'), 'changed');
  assert.notEqual(peerFpKey('alice', 'bob'), peerFpKey('carol', 'bob'));
  assert.notEqual(peerFpKey('alice', 'bob'), peerFpKey('alice', 'dave'));
});

test('a changed key warns until the user decides', async () => {
  const k1 = await generateIdentity();
  const k2 = await generateIdentity();
  const peer1 = { id: 'bob', publicKey: k1.publicJwk };
  const peer2 = { id: 'bob', publicKey: k2.publicJwk };
  const fp1 = await fingerprintOf(k1.publicJwk);
  const fp2 = await fingerprintOf(k2.publicJwk);

  assert.equal(await checkPeerKey('alice', peer1), 'new');
  assert.equal(getState().trust.byPeer.bob, undefined);
  assert.equal(await checkPeerKey('alice', peer1), 'same');
  assert.equal(getState().trust.byPeer.bob, undefined);

  assert.equal(await checkPeerKey('alice', peer2), 'changed');
  assert.deepEqual(getState().trust.byPeer.bob, { oldFp: fp1, newFp: fp2 });
  assert.equal(await checkPeerKey('alice', peer2), 'changed');
  assert.deepEqual(getState().trust.byPeer.bob, { oldFp: fp1, newFp: fp2 });

  assert.equal(await checkPeerKey('carol', peer2), 'new');
  assert.deepEqual(getState().trust.byPeer.bob, undefined);
  assert.equal(await checkPeerKey('alice', peer2), 'changed');

  await acknowledgeKey('alice', peer2);
  assert.equal(getState().trust.byPeer.bob, undefined);
  assert.equal(await checkPeerKey('alice', peer2), 'same');

  assert.equal(await checkPeerKey('alice', peer1), 'changed');
  assert.deepEqual(getState().trust.byPeer.bob, { oldFp: fp2, newFp: fp1 });
});

// File: client/tests/trust.test.mjs
// End of file