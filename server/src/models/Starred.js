// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/models/Starred.js
// Purpose : Data-access layer for starred (bookmarked) messages - private to
//           the user who starred them. setStarred runs in one transaction under
//           a per-user lock, so parallel requests cannot exceed the limit of
//           500 stars (direct and group together). It first checks the user can
//           SEE the message: a direct message must involve them and not be
//           expired; a group message needs current membership, a send time after
//           they joined, and neither message nor room expired. Anything else is
//           'not_found' (never "forbidden"), so ids cannot be probed. Starring
//           an already starred message is harmless ({changed: false});
//           unstarring is always allowed. listStarred returns both kinds
//           together, newest star first, as full message rows (ciphertext
//           included, so clients can display them): group stars are hidden
//           while the user is not a member, and expired messages are hidden.
//           Stars disappear automatically with their message (ON DELETE
//           CASCADE). Every query is parameterised; the only SQL chosen in code
//           comes from a fixed internal lookup keyed by the validated kind.
// =============================================================================
import { query, withTransaction } from '../config/db.js';

export const MAX_STARRED = 500;

const KINDS = {
  direct: {
    visible: `SELECT 1 FROM messages
              WHERE id = $1 AND (from_id = $2 OR to_id = $2) AND (expires_at IS NULL OR expires_at > now())`,
    exists: 'SELECT 1 FROM starred_direct WHERE user_id = $1 AND message_id = $2',
    insert: 'INSERT INTO starred_direct (user_id, message_id) VALUES ($1, $2)',
    remove: 'DELETE FROM starred_direct WHERE user_id = $1 AND message_id = $2',
  },
  group: {
    visible: `SELECT 1
              FROM group_messages m
              JOIN group_members gm ON gm.group_id = m.group_id AND gm.user_id = $2
              JOIN chat_groups g ON g.id = m.group_id
              WHERE m.id = $1 AND m.created_at >= gm.joined_at
                AND (m.expires_at IS NULL OR m.expires_at > now())
                AND (g.expires_at IS NULL OR g.expires_at > now())`,
    exists: 'SELECT 1 FROM starred_group WHERE user_id = $1 AND message_id = $2',
    insert: 'INSERT INTO starred_group (user_id, message_id) VALUES ($1, $2)',
    remove: 'DELETE FROM starred_group WHERE user_id = $1 AND message_id = $2',
  },
};

// kind: 'direct' | 'group'. Returns { error: 'not_found' | 'limit' } or { changed }.
export async function setStarred({ kind, messageId, userId, starred }) {
  const sql = KINDS[kind];
  if (!sql) return { error: 'not_found' };

  return withTransaction(async (c) => {
    await c.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`starred:${userId}`]);

    const visible = await c.query(sql.visible, [messageId, userId]);
    if (!visible.rowCount) return { error: 'not_found' };

    if (!starred) {
      const d = await c.query(sql.remove, [userId, messageId]);
      return { changed: d.rowCount > 0 };
    }

    if ((await c.query(sql.exists, [userId, messageId])).rowCount) return { changed: false };

    const n = await c.query(
      `SELECT ((SELECT count(*) FROM starred_direct WHERE user_id = $1)
             + (SELECT count(*) FROM starred_group WHERE user_id = $1))::int AS n`,
      [userId]
    );
    if (n.rows[0].n >= MAX_STARRED) return { error: 'limit' };

    await c.query(sql.insert, [userId, messageId]);
    return { changed: true };
  });
}

export async function listStarred(userId, limit) {
  const { rows } = await query(
    `SELECT * FROM (
       SELECT 'direct'::text AS kind, s.starred_at, m.id, m.from_id, m.to_id, NULL::uuid AS group_id, NULL::int AS epoch,
              m.ciphertext, m.iv, m.created_at, m.expires_at, m.burn_after_read_seconds, m.edited_at
       FROM starred_direct s JOIN messages m ON m.id = s.message_id
       WHERE s.user_id = $1 AND (m.expires_at IS NULL OR m.expires_at > now())
       UNION ALL
       SELECT 'group'::text AS kind, s.starred_at, m.id, m.from_id, NULL::uuid AS to_id, m.group_id, m.epoch,
              m.ciphertext, m.iv, m.created_at, m.expires_at, m.burn_after_read_seconds, m.edited_at
       FROM starred_group s
       JOIN group_messages m ON m.id = s.message_id
       JOIN group_members gm ON gm.group_id = m.group_id AND gm.user_id = $1
       JOIN chat_groups g ON g.id = m.group_id
       WHERE s.user_id = $1 AND m.created_at >= gm.joined_at
         AND (m.expires_at IS NULL OR m.expires_at > now())
         AND (g.expires_at IS NULL OR g.expires_at > now())
     ) x
     ORDER BY starred_at DESC
     LIMIT $2`,
    [userId, limit]
  );
  return rows;
}

// File: server/src/models/Starred.js
// End of file