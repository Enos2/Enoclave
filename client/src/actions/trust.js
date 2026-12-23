// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/trust.js
// Purpose : Noticing that a person's encryption key changed. It owns the 'trust'
//           slice: byPeer (peerId -> { oldFp, newFp }) for every person whose key
//           differs from the one remembered on this device and whose change has not
//           been acknowledged. checkPeerKey(meId, peer) computes the fingerprint of
//           the peer's CURRENT public key and compares it with the remembered one
//           (lib/trust.js, stored in the keystore, per logged-in user): the first key
//           is remembered silently ('new'), an equal key clears any warning ('same'),
//           a different key sets the warning and keeps the OLD remembered value until
//           the user decides ('changed') - so the warning stays on screen across
//           reloads until it is acknowledged. acknowledgeKey(meId, peer) remembers the
//           current key and clears the warning. This module does not talk to the
//           server; verifying a person (marking the safety number as compared) is a
//           separate, deliberate step in the chat panel.
// =============================================================================
import { fingerprintOf } from '../lib/crypto.js';
import { kvGet, kvSet } from '../lib/keystore.js';
import { defineSlice, setState } from '../lib/store.js';
import { compareFingerprints, peerFpKey } from '../lib/trust.js';

defineSlice('trust', { byPeer: {} });

function setEntry(peerId, entry) {
  setState((s) => {
    const byPeer = { ...s.trust.byPeer };
    if (entry) byPeer[peerId] = entry;
    else delete byPeer[peerId];
    return { trust: { byPeer } };
  });
}

export async function checkPeerKey(meId, peer) {
  const current = await fingerprintOf(peer.publicKey);
  const stored = await kvGet(peerFpKey(meId, peer.id));
  const result = compareFingerprints(stored, current);
  if (result === 'new') {
    await kvSet(peerFpKey(meId, peer.id), current);
    setEntry(peer.id, null);
  } else if (result === 'changed') {
    setEntry(peer.id, { oldFp: stored, newFp: current });
  } else {
    setEntry(peer.id, null);
  }
  return result;
}

export async function acknowledgeKey(meId, peer) {
  await kvSet(peerFpKey(meId, peer.id), await fingerprintOf(peer.publicKey));
  setEntry(peer.id, null);
}

// File: client/src/actions/trust.js
// End of file