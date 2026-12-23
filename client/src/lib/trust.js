// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/trust.js
// Purpose : The pure rules of "has this person's key changed?", tested in Node.
//           The first encryption key the app sees for a person is remembered on
//           THIS device (trust on first use); later it is compared with what the
//           server says now. peerFpKey(meId, peerId) names the stored value - the
//           logged-in user's id is part of the name, so accounts that share a
//           browser never share what they remember. compareFingerprints(stored,
//           current) answers 'new' (nothing remembered yet), 'same' or 'changed'.
// =============================================================================
export const peerFpKey = (meId, peerId) => `peerfp:${meId}:${peerId}`;

export function compareFingerprints(stored, current) {
  if (!stored) return 'new';
  return stored === current ? 'same' : 'changed';
}

// File: client/src/lib/trust.js
// End of file