// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/crypto.js
// Purpose : ALL cryptography of the app, built only on the browser's WebCrypto
//           API (no third-party crypto code) and free of browser-only APIs, so
//           it is unit-tested in Node (tests/crypto.test.mjs).
//           IDENTITY: generateIdentity makes an ECDH P-256 key pair whose
//           PRIVATE key is non-extractable (it can be used but never read or
//           exported, even by a script on the page); the public half is a JWK
//           reduced to { kty, crv, x, y }, exactly what the server stores.
//           MESSAGE KEYS: derivePairKey runs ECDH between my private key and
//           the other person's public key, then HKDF-SHA-256 (fixed salt, info
//           "enoclave-message-key-v1") into a non-extractable AES-256-GCM key;
//           both people derive the same key. encryptText / decryptText use a
//           fresh random 12-byte IV per message; ciphertext and IV travel as
//           base64 (which is what the server's validation expects).
//           decrypt returns null for ANY failure (wrong key, tampering).
//           GROUP KEYS: a group key is 32 random bytes imported as an AES-GCM
//           key. wrapGroupKey encrypts it for one member with a key derived from
//           my private key and their public key using a DIFFERENT HKDF label
//           ("enoclave-group-wrap-v1": domain separation, so a message key can
//           never open a wrapped group key); the result is the { wrappedKey, iv }
//           the server stores as an "envelope" (48 bytes, 64 base64 characters).
//           unwrapGroupKey reverses it using the WRAPPER's public key.
//           FINGERPRINT AND SAFETY NUMBER: fingerprintOf is the SHA-256 (hex) of
//           the text "<x>.<y>" - the same formula as the server's verified
//           contacts; safetyNumber is six groups of five digits derived from
//           BOTH public keys in sorted order, so both people see the same number
//           and a changed key changes it.
// =============================================================================
const { subtle } = globalThis.crypto;
const enc = new TextEncoder();
const dec = new TextDecoder();

const EC = { name: 'ECDH', namedCurve: 'P-256' };
const SALT = enc.encode('enoclave-e2ee-salt-v1');
const INFO_MESSAGE = 'enoclave-message-key-v1';
const INFO_WRAP = 'enoclave-group-wrap-v1';

export function toB64(data) {
  const bytes = new Uint8Array(data);
  let s = '';
  for (let i = 0; i < bytes.length; i += 1) s += String.fromCharCode(bytes[i]);
  return btoa(s);
}

export function fromB64(b64) {
  const s = atob(b64);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i += 1) out[i] = s.charCodeAt(i);
  return out;
}

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const cleanJwk = (j) => ({ kty: j.kty, crv: j.crv, x: j.x, y: j.y });

export async function generateIdentity() {
  const pair = await subtle.generateKey(EC, false, ['deriveBits']);
  return { privateKey: pair.privateKey, publicJwk: cleanJwk(await subtle.exportKey('jwk', pair.publicKey)) };
}

export async function fingerprintOf(jwk) {
  return hex(await subtle.digest('SHA-256', enc.encode(`${jwk.x}.${jwk.y}`)));
}

async function deriveAesKey(privateKey, peerJwk, info) {
  const peerPublic = await subtle.importKey('jwk', cleanJwk(peerJwk), EC, false, []);
  const bits = await subtle.deriveBits({ name: 'ECDH', public: peerPublic }, privateKey, 256);
  const hkdf = await subtle.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
  return subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt: SALT, info: enc.encode(info) },
    hkdf,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export const derivePairKey = (privateKey, peerJwk) => deriveAesKey(privateKey, peerJwk, INFO_MESSAGE);
export const deriveWrapKey = (privateKey, peerJwk) => deriveAesKey(privateKey, peerJwk, INFO_WRAP);

export async function encryptBytes(key, bytes) {
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const sealed = await subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes);
  return { ciphertext: toB64(sealed), iv: toB64(iv) };
}

export async function decryptBytes(key, ciphertext, iv) {
  try {
    return new Uint8Array(await subtle.decrypt({ name: 'AES-GCM', iv: fromB64(iv) }, key, fromB64(ciphertext)));
  } catch {
    return null;
  }
}

export const encryptText = (key, text) => encryptBytes(key, enc.encode(text));

export async function decryptText(key, ciphertext, iv) {
  const bytes = await decryptBytes(key, ciphertext, iv);
  return bytes === null ? null : dec.decode(bytes);
}

// ---- group keys -----------------------------------------------------------------------------

export const newGroupKeyBytes = () => globalThis.crypto.getRandomValues(new Uint8Array(32));

// Extractable on purpose: an admin must be able to wrap the key again for a new member.
export const importGroupKey = (bytes) => subtle.importKey('raw', bytes, { name: 'AES-GCM' }, true, ['encrypt', 'decrypt']);

export async function wrapGroupKey(groupKey, myPrivateKey, peerJwk) {
  const raw = new Uint8Array(await subtle.exportKey('raw', groupKey));
  const wrapKey = await deriveWrapKey(myPrivateKey, peerJwk);
  const { ciphertext, iv } = await encryptBytes(wrapKey, raw);
  return { wrappedKey: ciphertext, iv };
}

export async function unwrapGroupKey({ wrappedKey, iv }, myPrivateKey, wrapperJwk) {
  const wrapKey = await deriveWrapKey(myPrivateKey, wrapperJwk);
  const raw = await decryptBytes(wrapKey, wrappedKey, iv);
  if (raw === null) throw new Error('Could not unwrap the group key');
  return importGroupKey(raw);
}

// ---- safety number ------------------------------------------------------------------------------

export async function safetyNumber(jwkA, jwkB) {
  const parts = [`${jwkA.x}.${jwkA.y}`, `${jwkB.x}.${jwkB.y}`].sort();
  const digest = new Uint8Array(await subtle.digest('SHA-256', enc.encode(parts.join('|'))));
  const groups = [];
  for (let i = 0; i < 6; i += 1) {
    let n = 0n;
    for (let j = 0; j < 5; j += 1) n = (n << 8n) | BigInt(digest[i * 5 + j]);
    groups.push(String(n % 100000n).padStart(5, '0'));
  }
  return groups.join(' ');
}

// File: client/src/lib/crypto.js
// End of file