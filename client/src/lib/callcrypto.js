// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/callcrypto.js
// Purpose : The security layer of call setup, free of browser-only APIs so it is
//           tested in Node. The server RELAYS the messages that set up a call but
//           must never be able to tamper with them: the SDP contains the DTLS
//           fingerprints that authenticate the call's encryption, and a server
//           that could swap them could sit in the middle of the call; ICE
//           candidates contain IP addresses. So both are encrypted with the
//           PAIRWISE message key of the two people (lib/keys.js), and travel as
//           "<iv>.<ciphertext>" (base64 never contains a dot) in the fields the
//           server only size-checks. packText encrypts for a peer; unpackText
//           reverses it and returns null for anything that is not a valid
//           encrypted package or does not decrypt. parseCandidate strictly
//           validates a decrypted candidate (a string up to 2000 characters, an
//           optional mid up to 100 characters, a line index 0-255, an optional
//           username fragment) and returns an object ready for
//           RTCPeerConnection.addIceCandidate, or null. looksLikeSdp checks that a
//           decrypted description starts with "v=0" and fits the server's
//           20,000-character field, so garbage is never fed to the browser's WebRTC
//           parser.
// =============================================================================
import { decryptFrom, encryptFor } from './keys.js';

export async function packText(peer, text) {
  const { ciphertext, iv } = await encryptFor(peer, text);
  return `${iv}.${ciphertext}`;
}

export async function unpackText(peer, packed) {
  if (typeof packed !== 'string') return null;
  const parts = packed.split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  return decryptFrom(peer, parts[1], parts[0]);
}

const optional = (value, ok) => value === null || value === undefined || ok(value);

export function parseCandidate(text) {
  let o;
  try {
    o = JSON.parse(text);
  } catch {
    return null;
  }
  if (!o || typeof o.candidate !== 'string' || o.candidate.length > 2000) return null;
  if (!optional(o.sdpMid, (v) => typeof v === 'string' && v.length <= 100)) return null;
  if (!optional(o.sdpMLineIndex, (v) => Number.isInteger(v) && v >= 0 && v <= 255)) return null;
  if (!optional(o.usernameFragment, (v) => typeof v === 'string' && v.length <= 100)) return null;
  return {
    candidate: o.candidate,
    sdpMid: o.sdpMid ?? null,
    sdpMLineIndex: o.sdpMLineIndex ?? null,
    usernameFragment: o.usernameFragment ?? undefined,
  };
}

export const looksLikeSdp = (text) => typeof text === 'string' && text.startsWith('v=0') && text.length <= 20_000;

// File: client/src/lib/callcrypto.js
// End of file