// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/jobs/requestSweeper.js
// Purpose : Background job, started automatically at boot and run every hour.
//           Message requests that were never accepted expire after 30 days: in
//           ONE statement it finds the stale requests (pending or declined, not
//           touched for 30 days; rows another process is working on are
//           skipped), deletes the waiting messages of stale PENDING requests -
//           but only if the sender is still a stranger (never a contact of the
//           recipient and never messaged by them), so a request that became a
//           real conversation is never touched - and removes the stale request
//           rows themselves. Accepted requests are never removed. A guard flag
//           stops a slow run from overlapping the next, errors are caught and
//           logged so the job can never crash the server, and the timer is
//           unref'd so it does not block shutdown.
// =============================================================================
import { query } from '../config/db.js';
import { logger } from '../utils/logger.js';

export function startRequestSweeper() {
  let running = false;

  const run = async () => {
    if (running) return;
    running = true;
    try {
      await query(
        `WITH stale AS (
           SELECT recipient_id, sender_id, state FROM message_requests
           WHERE state <> 'accepted' AND updated_at < now() - interval '30 days'
           FOR UPDATE SKIP LOCKED
         ),
         purged AS (
           DELETE FROM messages m USING stale s
           WHERE s.state = 'pending'
             AND m.from_id = s.sender_id AND m.to_id = s.recipient_id
             AND NOT EXISTS (SELECT 1 FROM contacts c WHERE c.owner_id = s.recipient_id AND c.contact_id = s.sender_id)
             AND NOT EXISTS (SELECT 1 FROM messages x WHERE x.from_id = s.recipient_id AND x.to_id = s.sender_id)
           RETURNING m.id
         )
         DELETE FROM message_requests r USING stale s
         WHERE r.recipient_id = s.recipient_id AND r.sender_id = s.sender_id`
      );
    } catch (err) {
      logger.error('request sweep failed', { err });
    } finally {
      running = false;
    }
  };

  run();
  const timer = setInterval(run, 60 * 60_000);
  timer.unref();
  return timer;
}

// File: server/src/jobs/requestSweeper.js
// End of file