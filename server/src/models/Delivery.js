// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/models/Delivery.js
// Purpose : Decides which "delivered" confirmations may be passed on. A device
//           that received direct messages tells the server their ids;
//           deliveredTargets(ids, recipientId) returns, for each id, the SENDER
//           to notify - but ONLY for messages that were really addressed to the
//           caller (nobody can confirm someone else's messages), have not
//           expired, where BOTH people have read receipts enabled (delivery
//           receipts follow the same privacy switch, in both directions),
//           neither has blocked the other, AND the sender is allowed to receive
//           signals from the recipient (utils/stranger.js): a recipient who only
//           accepts requests or contacts sends NO delivery ticks to a stranger
//           until they have accepted them, so a pending request looks exactly
//           like a blocked or declined one. Everything else is silently left out,
//           so the caller learns nothing about message ids, the other person's
//           settings or blocks. Nothing is stored: delivery is a live
//           notification only. One parameterised query handles up to 50 ids.
// =============================================================================
import { query } from '../config/db.js';
import { signalsAllowed } from '../utils/stranger.js';

export async function deliveredTargets(ids, recipientId) {
  const { rows } = await query(
    `SELECT m.id, m.from_id
     FROM messages m
     WHERE m.id = ANY($1::uuid[]) AND m.to_id = $2::uuid
       AND (m.expires_at IS NULL OR m.expires_at > now())
       AND COALESCE((SELECT read_receipts FROM user_settings WHERE user_id = m.from_id), true)
       AND COALESCE((SELECT read_receipts FROM user_settings WHERE user_id = m.to_id), true)
       AND NOT EXISTS (
         SELECT 1 FROM blocks b
         WHERE (b.blocker_id = m.from_id AND b.blocked_id = m.to_id)
            OR (b.blocker_id = m.to_id AND b.blocked_id = m.from_id))
       AND ${signalsAllowed('m.to_id', 'm.from_id')}`,
    [ids, recipientId]
  );
  return rows;
}

// File: server/src/models/Delivery.js
// End of file