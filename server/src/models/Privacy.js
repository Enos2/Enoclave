// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/models/Privacy.js
// Purpose : The privacy settings and the ONE function that decides whether a
//           direct message may go through. getPrivacy / updatePrivacy read and
//           change a user's who_can_message and discoverable settings (no row
//           means the defaults: everyone / discoverable).
//           routeMessage(sender, recipient, exec) is used by BOTH live sending
//           (socket/handlers/messages.js) and scheduled delivery
//           (models/Scheduled.js; exec lets it run inside that transaction). It
//           returns { action: 'deliver' | 'drop' | 'error', ... }. Order of
//           rules: (1) the sender blocked the recipient -> error 'i_blocked'
//           (they know that). (2) The recipient accepts everyone, or KNOWS the
//           sender (added them as a contact, has messaged them, or accepted
//           their request) -> deliver, except that a recipient who blocked the
//           sender gets a silent 'drop'. (3) A STRANGER and policy 'contacts'
//           -> error 'not_accepting', the same whether or not the stranger is
//           blocked, so a block is never revealed. (4) A STRANGER and policy
//           'requests' -> the attempt is counted in message_requests (atomic
//           upsert): more than 3 tries -> error 'request_limit' for EVERY kind
//           of stranger (pending, declined or blocked), so the behaviour does
//           not reveal which one they are; otherwise a blocked or declined
//           stranger gets a silent 'drop' and an ordinary one gets 'deliver'
//           with request: true (first: true on the very first message, so the
//           caller can notify the recipient once). All queries are parameterised.
// =============================================================================
import { query } from '../config/db.js';

export const REQUEST_LIMIT = 3;
const DEFAULTS = { who_can_message: 'everyone', discoverable: true };

export async function getPrivacy(userId) {
  const { rows } = await query('SELECT who_can_message, discoverable FROM privacy_settings WHERE user_id = $1', [userId]);
  return rows[0] ?? { ...DEFAULTS };
}

export async function updatePrivacy(userId, patch) {
  const { rows } = await query(
    `INSERT INTO privacy_settings (user_id, who_can_message, discoverable)
     VALUES ($1, COALESCE($2::text, 'everyone'), COALESCE($3::boolean, true))
     ON CONFLICT (user_id) DO UPDATE SET
       who_can_message = COALESCE($2::text, privacy_settings.who_can_message),
       discoverable    = COALESCE($3::boolean, privacy_settings.discoverable),
       updated_at      = now()
     RETURNING who_can_message, discoverable`,
    [userId, patch.whoCanMessage ?? null, patch.discoverable ?? null]
  );
  return rows[0];
}

// exec(text, params) defaults to the shared pool; pass (t, p) => client.query(t, p) to run inside a transaction.
export async function routeMessage(sender, recipient, exec = query) {
  const { rows } = await exec(
    `SELECT
       COALESCE((SELECT who_can_message FROM privacy_settings WHERE user_id = $2::uuid), 'everyone') AS policy,
       EXISTS (SELECT 1 FROM blocks WHERE blocker_id = $1::uuid AND blocked_id = $2::uuid) AS i_blocked,
       EXISTS (SELECT 1 FROM blocks WHERE blocker_id = $2::uuid AND blocked_id = $1::uuid) AS blocked_me,
       (EXISTS (SELECT 1 FROM contacts WHERE owner_id = $2::uuid AND contact_id = $1::uuid)
        OR EXISTS (SELECT 1 FROM messages WHERE from_id = $2::uuid AND to_id = $1::uuid)
        OR EXISTS (SELECT 1 FROM message_requests
                   WHERE recipient_id = $2::uuid AND sender_id = $1::uuid AND state = 'accepted')
       ) AS known`,
    [sender, recipient]
  );
  const r = rows[0];

  if (r.i_blocked) return { action: 'error', code: 'i_blocked' };
  if (r.policy === 'everyone' || r.known) return { action: r.blocked_me ? 'drop' : 'deliver' };
  if (r.policy === 'contacts') return { action: 'error', code: 'not_accepting' };

  const up = await exec(
    `INSERT INTO message_requests (recipient_id, sender_id, attempts) VALUES ($2::uuid, $1::uuid, 1)
     ON CONFLICT (recipient_id, sender_id) DO UPDATE
       SET attempts = message_requests.attempts + 1, updated_at = now()
     RETURNING state, attempts`,
    [sender, recipient]
  );
  const row = up.rows[0];
  if (row.attempts > REQUEST_LIMIT) return { action: 'error', code: 'request_limit' };
  if (r.blocked_me || row.state === 'declined') return { action: 'drop' };
  return { action: 'deliver', request: true, first: row.attempts === 1 };
}

// File: server/src/models/Privacy.js
// End of file