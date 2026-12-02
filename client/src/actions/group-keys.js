// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/group-keys.js
// Purpose : Where group keys live on THIS device, and how they travel. A group
//           has one AES-256-GCM key per EPOCH; the epoch increases whenever the
//           membership changes in a way that requires a fresh key (someone
//           leaves or is removed, or a member replaces their device key). Keys
//           are saved in the keystore under "gk:<userId>:<groupId>:<epoch>" (the
//           user id is part of the name, so accounts never share keys) with a
//           small in-memory cache that is dropped whenever the loaded identity
//           changes. saveGroupKey / getGroupKey read and write them; newGroupKey
//           makes a fresh random key. buildEnvelopes wraps one key for a list of
//           members ({ id, publicKey }) using MY private key and each member's
//           public key, returning the { userId, wrappedKey, iv } entries the
//           server stores - it never sees a key. ingestEnvelopes takes the
//           envelopes the server returns for me (one per epoch, each with the
//           WRAPPER's public key) and unwraps every epoch I do not hold yet; an
//           envelope that cannot be opened (for example wrapped for a key I no
//           longer have) is skipped, not an error; it returns the newest epoch
//           seen. encryptGroup / decryptGroup encrypt and decrypt with the key of
//           a given epoch; decryptGroup returns null when the key is missing or
//           the message does not open. Old epochs are kept, so history stays
//           readable after a rekey. Only wrapped keys leave this device.
// =============================================================================
import { decryptText, encryptText, importGroupKey, newGroupKeyBytes, unwrapGroupKey, wrapGroupKey } from '../lib/crypto.js';
import { identity } from '../lib/keys.js';
import { kvGet, kvSet } from '../lib/keystore.js';

const cache = new Map();
let cacheOwner = null;

function slot(groupId, epoch) {
  const me = identity();
  if (cacheOwner !== me) {
    cache.clear();
    cacheOwner = me;
  }
  return { memKey: `${groupId}:${epoch}`, dbKey: `gk:${me.userId}:${groupId}:${epoch}` };
}

export async function saveGroupKey(groupId, epoch, key) {
  const s = slot(groupId, epoch);
  cache.set(s.memKey, key);
  await kvSet(s.dbKey, key);
}

export async function getGroupKey(groupId, epoch) {
  const s = slot(groupId, epoch);
  if (cache.has(s.memKey)) return cache.get(s.memKey);
  const saved = await kvGet(s.dbKey);
  if (saved) cache.set(s.memKey, saved);
  return saved ?? null;
}

export const newGroupKey = () => importGroupKey(newGroupKeyBytes());

export async function buildEnvelopes(groupKey, members) {
  const me = identity();
  return Promise.all(
    members.map(async (m) => ({ userId: m.id, ...(await wrapGroupKey(groupKey, me.privateKey, m.publicKey)) }))
  );
}

export async function ingestEnvelopes(groupId, envelopes) {
  const me = identity();
  let latest = 0;
  for (const env of envelopes) {
    latest = Math.max(latest, env.epoch);
    if (await getGroupKey(groupId, env.epoch)) continue;
    try {
      const key = await unwrapGroupKey({ wrappedKey: env.wrappedKey, iv: env.iv }, me.privateKey, env.wrapperPublicKey);
      await saveGroupKey(groupId, env.epoch, key);
    } catch {
      /* this epoch was wrapped for a key this device does not hold */
    }
  }
  return latest;
}

export async function encryptGroup(groupId, epoch, text) {
  const key = await getGroupKey(groupId, epoch);
  if (!key) throw new Error("This device does not have the group's current key yet. An admin's device will provide it shortly.");
  return encryptText(key, text);
}

export async function decryptGroup(groupId, epoch, ciphertext, iv) {
  const key = await getGroupKey(groupId, epoch);
  return key ? decryptText(key, ciphertext, iv) : null;
}

// File: client/src/actions/group-keys.js
// End of file