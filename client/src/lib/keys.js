// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/keys.js
// Purpose : Key management for the logged-in user, on top of crypto.js and the
//           keystore. IDENTITY: newIdentity generates a key pair without saving
//           it; commitIdentity saves it under the USER ID (not the username,
//           which can change) and makes it current; loadIdentity restores it at
//           start-up; identity() returns the current one; forgetIdentity drops
//           it from memory on logout (the saved copy stays so the user can log
//           in again and read their history).
//           KEY RING: the server holds one public key per person, so after
//           EITHER side replaces a key the old shared secret would be lost and
//           old messages unreadable. To avoid that, each conversation keeps a
//           ring (max 10) of derived AES keys, one per (my key, their key)
//           pair, saved in the keystore. ringFor(peer) makes sure the ring
//           starts with the key for the peer's CURRENT public key (deriving and
//           saving it if new). encryptFor always uses the newest key;
//           decryptFrom tries every key in the ring (AES-GCM authentication
//           makes a wrong key fail cleanly) and returns null if none opens the
//           message. Only derived keys are stored for rings, never private keys
//           or plaintext.
// =============================================================================
import { decryptText, derivePairKey, encryptText, fingerprintOf, generateIdentity } from './crypto.js';
import { kvGet, kvSet } from './keystore.js';

const MAX_RING = 10;

let current = null; // { userId, privateKey, publicJwk, fp }
const rings = new Map(); // cache: "<myFp>:<peerId>:<theirFp>" -> Promise<ring>

export const newIdentity = generateIdentity;

async function adopt(userId, id) {
  current = { userId, privateKey: id.privateKey, publicJwk: id.publicJwk, fp: await fingerprintOf(id.publicJwk) };
  rings.clear();
  return current;
}

export async function commitIdentity(userId, id) {
  await kvSet(`identity:${userId}`, { privateKey: id.privateKey, publicJwk: id.publicJwk });
  return adopt(userId, id);
}

export async function loadIdentity(userId) {
  const saved = await kvGet(`identity:${userId}`);
  return saved ? adopt(userId, saved) : null;
}

export function identity() {
  if (!current) throw new Error('No encryption key is loaded');
  return current;
}

export function forgetIdentity() {
  current = null;
  rings.clear();
}

async function buildRing(me, peer, theirFp) {
  const storeKey = `ring:${me.userId}:${peer.id}`;
  let ring = (await kvGet(storeKey)) ?? [];
  const at = ring.findIndex((e) => e.mine === me.fp && e.theirs === theirFp);
  if (at === 0) return ring;
  const entry =
    at > 0
      ? ring.splice(at, 1)[0]
      : { mine: me.fp, theirs: theirFp, key: await derivePairKey(me.privateKey, peer.publicKey) };
  ring = [entry, ...ring].slice(0, MAX_RING);
  await kvSet(storeKey, ring);
  return ring;
}

export async function ringFor(peer) {
  const me = identity();
  const theirFp = await fingerprintOf(peer.publicKey);
  const cacheKey = `${me.fp}:${peer.id}:${theirFp}`;
  if (!rings.has(cacheKey)) {
    rings.set(
      cacheKey,
      buildRing(me, peer, theirFp).catch((err) => {
        rings.delete(cacheKey);
        throw err;
      })
    );
  }
  return rings.get(cacheKey);
}

export async function encryptFor(peer, text) {
  const ring = await ringFor(peer);
  return encryptText(ring[0].key, text);
}

export async function decryptFrom(peer, ciphertext, iv) {
  const ring = await ringFor(peer);
  for (const entry of ring) {
    const text = await decryptText(entry.key, ciphertext, iv);
    if (text !== null) return text;
  }
  return null;
}

// File: client/src/lib/keys.js
// End of file