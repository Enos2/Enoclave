// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/utils/vapid.js
// Purpose : The server's push-notification identity (a VAPID key pair), made with
//           Node's own crypto so it does not depend on the web-push package (whose
//           module layout changed between major versions). generateVapidKeys()
//           makes a P-256 key pair and returns { publicKey, privateKey } as
//           URL-safe base64 without padding: the public key is the 65-byte
//           uncompressed point (87 characters), the private key 32 bytes (43
//           characters; a short private key is left-padded with zeros, which
//           Node can return for roughly one key in 256). isVapidPublicKey,
//           isVapidPrivateKey and isVapidSubject validate configuration values: a
//           subject is a mailto: address or an https:// address. This file
//           imports nothing from the application, so scripts and tests can use it
//           without loading the server configuration.
// =============================================================================
import crypto from 'node:crypto';

export function generateVapidKeys() {
  const ecdh = crypto.createECDH('prime256v1');
  ecdh.generateKeys();
  let priv = ecdh.getPrivateKey();
  if (priv.length < 32) priv = Buffer.concat([Buffer.alloc(32 - priv.length), priv]);
  return { publicKey: ecdh.getPublicKey().toString('base64url'), privateKey: priv.toString('base64url') };
}

export const isVapidPublicKey = (v) => typeof v === 'string' && /^[A-Za-z0-9_-]{87}$/.test(v);
export const isVapidPrivateKey = (v) => typeof v === 'string' && /^[A-Za-z0-9_-]{43}$/.test(v);
export const isVapidSubject = (v) => typeof v === 'string' && /^(mailto:[^\s@]+@[^\s@]+|https:\/\/[^\s]+)$/.test(v);

// File: server/src/utils/vapid.js
// End of file