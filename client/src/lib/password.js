// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/password.js
// Purpose : Makes a random password with the browser's secure random numbers, without
//           look-alike characters (0 O 1 l I).
// =============================================================================
const ALPHABET = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!#$%&+-=?@';

export function makePassword(length = 20) {
  // numbers at or above "limit" are drawn again, so every character is equally likely
  const limit = 256 - (256 % ALPHABET.length);
  let out = '';
  while (out.length < length) {
    for (const byte of crypto.getRandomValues(new Uint8Array(length))) {
      if (byte < limit && out.length < length) out += ALPHABET[byte % ALPHABET.length];
    }
  }
  return out;
}

// File: client/src/lib/password.js
// End of file