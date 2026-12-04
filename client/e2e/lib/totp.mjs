// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/lib/totp.mjs
// Purpose : A tiny, independent implementation of time-based one-time passwords
//           (RFC 6238: HMAC-SHA-1, 30-second steps, 6 digits) for the two-factor
//           test. The test reads the secret the app displays when two-factor is
//           turned on - exactly what a person types into an authenticator app -
//           and needs the code that app would show. It is written separately from
//           the server's implementation on purpose, so the test checks the server
//           against the standard and not against itself, and it is verified against
//           the official RFC 6238 test vectors (tests/e2e-helpers.test.mjs).
//           base32Decode turns the secret's Base32 text into bytes (throwing on any
//           character outside the alphabet); totp(secret, nowMs) returns the code.
// =============================================================================
import crypto from 'node:crypto';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function base32Decode(text) {
  let bits = 0;
  let value = 0;
  const out = [];
  for (const ch of String(text).replace(/=+$/, '').toUpperCase()) {
    const index = ALPHABET.indexOf(ch);
    if (index < 0) throw new Error(`Invalid Base32 character "${ch}"`);
    value = (value << 5) | index;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

export function totp(secretBase32, nowMs = Date.now(), stepSeconds = 30, digits = 6) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(nowMs / 1000 / stepSeconds)));
  const hmac = crypto.createHmac('sha1', base32Decode(secretBase32)).update(counter).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary = ((hmac[offset] & 0x7f) << 24) | (hmac[offset + 1] << 16) | (hmac[offset + 2] << 8) | hmac[offset + 3];
  return String(binary % 10 ** digits).padStart(digits, '0');
}

// File: client/e2e/lib/totp.mjs
// End of file