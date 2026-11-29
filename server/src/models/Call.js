// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/models/Call.js
// Purpose : The database question behind a call invitation: may this user ring
//           that user? canCall answers in ONE query with one of: 'not_found'
//           (no such user), 'i_blocked' (the caller blocked the callee - the
//           caller already knows this, so an explicit error is fine),
//           'no_relation' (the two have never exchanged a message and neither
//           added the other as a contact - strangers cannot ring people), or
//           'blocked_me' (the callee blocked the caller) or 'ok'. The ORDER is
//           deliberate: the relationship check comes BEFORE the "blocked me"
//           check, so someone with no relationship to the callee gets the same
//           error whether or not they are blocked, and a block is never
//           revealed to a stranger. The handler treats 'blocked_me' as a
//           silent call (the caller sees normal ringing, the callee is never
//           rung). The query is parameterised.
// =============================================================================
import { query } from '../config/db.js';

export async function canCall(me, to) {
  const { rows } = await query(
    `SELECT
       EXISTS (SELECT 1 FROM users WHERE id = $2::uuid) AS found,
       EXISTS (SELECT 1 FROM blocks WHERE blocker_id = $1::uuid AND blocked_id = $2::uuid) AS i_blocked,
       EXISTS (SELECT 1 FROM blocks WHERE blocker_id = $2::uuid AND blocked_id = $1::uuid) AS blocked_me,
       (EXISTS (SELECT 1 FROM messages
                WHERE (from_id = $1::uuid AND to_id = $2::uuid) OR (from_id = $2::uuid AND to_id = $1::uuid))
        OR EXISTS (SELECT 1 FROM contacts
                   WHERE (owner_id = $1::uuid AND contact_id = $2::uuid) OR (owner_id = $2::uuid AND contact_id = $1::uuid))
       ) AS related`,
    [me, to]
  );
  const r = rows[0];
  if (!r.found) return 'not_found';
  if (r.i_blocked) return 'i_blocked';
  if (!r.related) return 'no_relation';
  if (r.blocked_me) return 'blocked_me';
  return 'ok';
}

// File: server/src/models/Call.js
// End of file