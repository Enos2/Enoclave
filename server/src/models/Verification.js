// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/models/Verification.js
// Purpose : Data-access layer for verified contacts: a private, per-user record
//           that "I compared safety numbers with this person and their key was
//           X". fingerprintOf(publicKey) defines X: the SHA-256 (lowercase hex)
//           of the text "<x>.<y>" built from the public key's coordinates -
//           clients compute the same value with WebCrypto, so both sides agree.
//           setVerified runs in one transaction under a per-user lock: it loads
//           the person's CURRENT key and refuses with 'key_changed' if the
//           fingerprint the client verified is not that key (the key changed
//           between the moment the user looked at the safety number and now),
//           caps the list at 500 people, and stores/refreshes the record.
//           listVerified / getVerified return the stored fingerprint together
//           with the person's current key so the route can tell whether the
//           verification still holds. removeVerified deletes a record. Records
//           vanish with either account (ON DELETE CASCADE). Every query is
//           parameterised. Verification data is private to the user who made
//           it; the verified person is never told.
// =============================================================================
import crypto from 'node:crypto';
import { query, withTransaction } from '../config/db.js';

export const MAX_VERIFIED = 500;

export const fingerprintOf = (publicKey) =>
  crypto.createHash('sha256').update(`${publicKey.x}.${publicKey.y}`).digest('hex');

// Returns { verifiedAt } or { error: 'not_found' | 'key_changed' | 'limit' }.
export async function setVerified({ userId, peerId, fingerprint }) {
  return withTransaction(async (c) => {
    await c.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`verified:${userId}`]);

    const u = await c.query('SELECT public_key FROM users WHERE id = $1', [peerId]);
    if (!u.rowCount) return { error: 'not_found' };
    if (fingerprintOf(u.rows[0].public_key) !== fingerprint) return { error: 'key_changed' };

    const n = await c.query('SELECT count(*)::int AS n FROM verified_contacts WHERE user_id = $1 AND peer_id <> $2', [
      userId,
      peerId,
    ]);
    if (n.rows[0].n >= MAX_VERIFIED) return { error: 'limit' };

    const r = await c.query(
      `INSERT INTO verified_contacts (user_id, peer_id, key_fingerprint) VALUES ($1, $2, $3)
       ON CONFLICT (user_id, peer_id) DO UPDATE
         SET key_fingerprint = EXCLUDED.key_fingerprint, verified_at = now()
       RETURNING verified_at`,
      [userId, peerId, fingerprint]
    );
    return { verifiedAt: r.rows[0].verified_at };
  });
}

export async function listVerified(userId) {
  const { rows } = await query(
    `SELECT u.id, u.username, u.public_key, v.key_fingerprint, v.verified_at
     FROM verified_contacts v JOIN users u ON u.id = v.peer_id
     WHERE v.user_id = $1
     ORDER BY u.username`,
    [userId]
  );
  return rows;
}

export async function getVerified(userId, peerId) {
  const { rows } = await query(
    `SELECT u.id, u.username, u.public_key, v.key_fingerprint, v.verified_at
     FROM verified_contacts v JOIN users u ON u.id = v.peer_id
     WHERE v.user_id = $1 AND v.peer_id = $2`,
    [userId, peerId]
  );
  return rows[0] || null;
}

export async function removeVerified(userId, peerId) {
  const { rowCount } = await query('DELETE FROM verified_contacts WHERE user_id = $1 AND peer_id = $2', [userId, peerId]);
  return rowCount > 0;
}

// File: server/src/models/Verification.js
// End of file