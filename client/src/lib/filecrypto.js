// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/filecrypto.js
// Purpose : Encryption of attachments (files and voice notes), on WebCrypto only
//           and free of browser-only APIs so it is tested in Node. encryptFile
//           takes the raw bytes and returns { ciphertext, key, iv }: a fresh
//           random AES-256-GCM key and 12-byte IV for EVERY file, and the
//           ciphertext as raw bytes (no base64, which would add a third to a
//           25 MB upload). Before encrypting, the data is put in a small
//           container: a 4-byte big-endian length, the data, and zero padding up
//           to at least 12 bytes - the server refuses uploads under 28 bytes
//           (12 + the 16-byte authentication tag), and the length header lets
//           decryption cut the padding off again. decryptFile reverses it and
//           returns the bytes, or null for ANY problem (wrong key or IV,
//           tampering, truncation, a nonsense length header). The key and IV are
//           never sent to the server: they travel inside the encrypted chat
//           message (see lib/payload.js).
// =============================================================================
const { subtle } = globalThis.crypto;
const MIN_PLAIN = 12;

export async function encryptFile(bytes) {
  const data = new Uint8Array(bytes);
  const plain = new Uint8Array(Math.max(MIN_PLAIN, 4 + data.length));
  new DataView(plain.buffer).setUint32(0, data.length);
  plain.set(data, 4);

  const key = globalThis.crypto.getRandomValues(new Uint8Array(32));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const aes = await subtle.importKey('raw', key, { name: 'AES-GCM' }, false, ['encrypt']);
  const ciphertext = new Uint8Array(await subtle.encrypt({ name: 'AES-GCM', iv }, aes, plain));
  return { ciphertext, key, iv };
}

export async function decryptFile(ciphertext, key, iv) {
  try {
    const aes = await subtle.importKey('raw', key, { name: 'AES-GCM' }, false, ['decrypt']);
    const plain = new Uint8Array(await subtle.decrypt({ name: 'AES-GCM', iv }, aes, ciphertext));
    if (plain.length < 4) return null;
    const length = new DataView(plain.buffer).getUint32(0);
    if (length > plain.length - 4) return null;
    return plain.slice(4, 4 + length);
  } catch {
    return null;
  }
}

// File: client/src/lib/filecrypto.js
// End of file