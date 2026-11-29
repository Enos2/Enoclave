// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/models/Stats.js
// Purpose : The numbers behind the admin dashboard, from ONE query made of
//           independent counting sub-selects. Everything here is an AGGREGATE:
//           counts and totals, never a user name, id, message, key or any
//           content, so the dashboard cannot be used to spy on anyone. Covers
//           users (total, new in 24 hours and 7 days, suspended, with two-factor
//           on), activity (active sessions, distinct users seen in the last 24
//           hours, direct and group messages sent in the last 24 hours - counted
//           only, never read), content (groups, bytes of stored encrypted
//           files, scheduled messages waiting) and moderation (open reports,
//           how many of them are flagged by the anti-brigading rule). Message
//           counts include messages that expired but have not been swept yet
//           (the sweeper runs every minute), so they are approximate by a
//           small margin. The query has no parameters.
// =============================================================================
import { query } from '../config/db.js';

export async function getStats() {
  const { rows } = await query(
    `SELECT
       (SELECT count(*)::int FROM users) AS users_total,
       (SELECT count(*)::int FROM users WHERE created_at > now() - interval '24 hours') AS users_24h,
       (SELECT count(*)::int FROM users WHERE created_at > now() - interval '7 days') AS users_7d,
       (SELECT count(*)::int FROM users WHERE suspended_until IS NOT NULL AND suspended_until > now()) AS suspended,
       (SELECT count(*)::int FROM two_factor WHERE enabled) AS two_factor_users,
       (SELECT count(*)::int FROM sessions WHERE revoked_at IS NULL AND expires_at > now()) AS active_sessions,
       (SELECT count(DISTINCT user_id)::int FROM sessions
          WHERE revoked_at IS NULL AND expires_at > now() AND last_seen_at > now() - interval '24 hours') AS active_users_24h,
       (SELECT count(*)::int FROM messages WHERE created_at > now() - interval '24 hours') AS messages_24h,
       (SELECT count(*)::int FROM group_messages WHERE created_at > now() - interval '24 hours') AS group_messages_24h,
       (SELECT count(*)::int FROM chat_groups) AS groups_total,
       (SELECT COALESCE(sum(size_bytes), 0)::float8 FROM files WHERE status = 'ready' AND expires_at > now()) AS file_bytes,
       (SELECT count(*)::int FROM scheduled_messages) AS scheduled_pending,
       (SELECT count(*)::int FROM reports WHERE status = 'open') AS reports_open,
       (SELECT count(*)::int FROM reports WHERE status = 'open' AND flagged) AS reports_flagged`
  );
  return rows[0];
}

// File: server/src/models/Stats.js
// End of file