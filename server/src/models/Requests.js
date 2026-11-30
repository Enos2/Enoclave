// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/models/Requests.js
// Purpose : Data-access layer for the recipient's side of message requests.
//           listRequests returns the PENDING requests a user can act on: the
//           sender is still a stranger (not a contact, never messaged by the
//           user), is not blocked by the user, and still has at least one
//           unexpired message waiting; each comes with the number of waiting
//           messages. acceptRequest marks a sender as accepted (idempotent; also
//           lifts an earlier decline); the sender can then message freely and
//           ring the user. declineRequest runs in one transaction: it works only
//           for a genuinely pending request from a stranger, marks it declined
//           and DELETES the stranger's messages to the user, so unwanted content
//           does not linger (further messages from that sender are then silently
//           dropped, and they are not told). Both return false / null when there
//           is no such request, which the routes turn into 404. All queries are
//           parameterised.
// =============================================================================
import { query, withTransaction } from '../config/db.js';

const STRANGER = `
  NOT EXISTS (SELECT 1 FROM contacts c WHERE c.owner_id = $1::uuid AND c.contact_id = $2::uuid)
  AND NOT EXISTS (SELECT 1 FROM messages x WHERE x.from_id = $1::uuid AND x.to_id = $2::uuid)`;

export async function listRequests(recipientId) {
  const { rows } = await query(
    `SELECT r.sender_id, u.username, r.created_at, r.updated_at,
            (SELECT count(*)::int FROM messages m
             WHERE m.from_id = r.sender_id AND m.to_id = r.recipient_id
               AND (m.expires_at IS NULL OR m.expires_at > now())) AS message_count
     FROM message_requests r
     JOIN users u ON u.id = r.sender_id
     WHERE r.recipient_id = $1 AND r.state = 'pending'
       AND NOT EXISTS (SELECT 1 FROM blocks b WHERE b.blocker_id = $1 AND b.blocked_id = r.sender_id)
       AND NOT EXISTS (SELECT 1 FROM contacts c WHERE c.owner_id = r.recipient_id AND c.contact_id = r.sender_id)
       AND NOT EXISTS (SELECT 1 FROM messages x WHERE x.from_id = r.recipient_id AND x.to_id = r.sender_id)
       AND EXISTS (SELECT 1 FROM messages m2
                   WHERE m2.from_id = r.sender_id AND m2.to_id = r.recipient_id
                     AND (m2.expires_at IS NULL OR m2.expires_at > now()))
     ORDER BY r.updated_at DESC
     LIMIT 50`,
    [recipientId]
  );
  return rows;
}

export async function acceptRequest(recipientId, senderId) {
  const { rowCount } = await query(
    `UPDATE message_requests SET state = 'accepted', updated_at = now()
     WHERE recipient_id = $1 AND sender_id = $2`,
    [recipientId, senderId]
  );
  return rowCount > 0;
}

// Returns { deleted } or null when there is no pending request from a stranger.
export async function declineRequest(recipientId, senderId) {
  return withTransaction(async (c) => {
    const r = await c.query(
      `UPDATE message_requests SET state = 'declined', updated_at = now()
       WHERE recipient_id = $1::uuid AND sender_id = $2::uuid AND state = 'pending'
         AND ${STRANGER}
       RETURNING 1`,
      [recipientId, senderId]
    );
    if (!r.rowCount) return null;
    const d = await c.query('DELETE FROM messages WHERE from_id = $2 AND to_id = $1', [recipientId, senderId]);
    return { deleted: d.rowCount };
  });
}

// File: server/src/models/Requests.js
// End of file