// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/models/Push.js
// Purpose : Data-access layer for push subscriptions. saveSubscription runs in
//           one transaction under a per-user lock: it inserts the subscription or,
//           when that endpoint already exists, MOVES it to the current user and
//           session (a browser belongs to whoever logged in last, so a shared
//           computer never keeps notifying the previous person) and then keeps
//           only the newest 10 per user. removeSubscription deletes by endpoint,
//           but only the caller's own. listSubscriptions returns a user's devices
//           (id, endpoint, time). activeSubscriptions returns the subscriptions
//           that may be used right now for a set of users: the registering
//           session must still be active (not revoked, not expired) and the user
//           must not be suspended. mutedUsers tells which of those users have the
//           given chat (a person id or a group id) muted. markResult records
//           success (clears failures) or failure (and deletes the subscription
//           after 8 failures in a row); removeById deletes one. Every query is
//           parameterised.
// =============================================================================
import { query, withTransaction } from '../config/db.js';

export const MAX_PER_USER = 10;
const MAX_FAILURES = 8;

export async function saveSubscription({ userId, sessionId, endpoint, p256dh, auth }) {
  return withTransaction(async (c) => {
    await c.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`push:${userId}`]);
    await c.query(
      `INSERT INTO push_subscriptions (user_id, session_id, endpoint, p256dh, auth)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (endpoint) DO UPDATE SET
         user_id = EXCLUDED.user_id, session_id = EXCLUDED.session_id,
         p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth, failures = 0, updated_at = now()`,
      [userId, sessionId, endpoint, p256dh, auth]
    );
    await c.query(
      `DELETE FROM push_subscriptions
       WHERE user_id = $1
         AND id NOT IN (SELECT id FROM push_subscriptions WHERE user_id = $1 ORDER BY updated_at DESC LIMIT $2)`,
      [userId, MAX_PER_USER]
    );
  });
}

export async function removeSubscription(userId, endpoint) {
  await query('DELETE FROM push_subscriptions WHERE user_id = $1 AND endpoint = $2', [userId, endpoint]);
}

export async function listSubscriptions(userId) {
  const { rows } = await query(
    'SELECT id, endpoint, created_at FROM push_subscriptions WHERE user_id = $1 ORDER BY updated_at DESC',
    [userId]
  );
  return rows;
}

export async function activeSubscriptions(userIds) {
  const { rows } = await query(
    `SELECT p.id, p.user_id, p.endpoint, p.p256dh, p.auth
     FROM push_subscriptions p
     JOIN sessions s ON s.id = p.session_id AND s.revoked_at IS NULL AND s.expires_at > now()
     JOIN users u ON u.id = p.user_id AND NOT (u.suspended_until IS NOT NULL AND u.suspended_until > now())
     WHERE p.user_id = ANY($1::uuid[])`,
    [userIds]
  );
  return rows;
}

export async function mutedUsers(userIds, chatId) {
  const { rows } = await query(
    `SELECT DISTINCT user_id FROM chat_prefs
     WHERE user_id = ANY($1::uuid[]) AND (peer_id = $2::uuid OR group_id = $2::uuid)
       AND muted_until IS NOT NULL AND muted_until > now()`,
    [userIds, chatId]
  );
  return rows.map((r) => r.user_id);
}

export async function removeById(id) {
  await query('DELETE FROM push_subscriptions WHERE id = $1', [id]);
}

export async function markResult(id, result) {
  if (result === 'ok') {
    await query('UPDATE push_subscriptions SET failures = 0, last_ok_at = now() WHERE id = $1', [id]);
    return;
  }
  const { rows } = await query('UPDATE push_subscriptions SET failures = failures + 1 WHERE id = $1 RETURNING failures', [id]);
  if (rows[0]?.failures >= MAX_FAILURES) await removeById(id);
}

// File: server/src/models/Push.js
// End of file