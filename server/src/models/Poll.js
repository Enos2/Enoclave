// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/models/Poll.js
// Purpose : Data-access layer for group polls. The question and options are a
//           single ciphertext the server cannot read; it stores the option
//           count, the vote tallies and who has voted.
//           createPoll runs in one transaction under a per-user lock and a lock
//           on the group row: the caller must be a member of a live group whose
//           key epoch matches (and which is not waiting for a rekey - the same
//           rules as sending a group message); at most 20 polls may be open per
//           group and a user may create 10 per hour. The deadline is computed
//           from the SERVER clock. A poll counts as closed as soon as closed_at
//           is set OR its deadline has passed, so voting stops exactly at the
//           deadline even before the sweeper job records it.
//           votePoll locks the poll row, so concurrent votes cannot corrupt the
//           tallies. Only members who joined before the poll was created can
//           vote. Normal polls: one vote per member, changeable until the poll
//           closes (the old option is decremented, the new one incremented).
//           ANONYMOUS polls: the voter row is stored with choice NULL, so
//           nothing links a person to their choice; a vote cannot be changed.
//           closePoll / deletePoll: only the creator or a group admin.
//           getPoll, listPolls: only for members who could see the poll, with
//           the caller's own vote. closeDuePolls (used by the poll sweeper job)
//           closes every poll whose deadline has passed in ONE statement and
//           returns its final tallies. All queries are parameterised.
// =============================================================================
import { query, withTransaction } from '../config/db.js';

export const MAX_OPEN_POLLS = 20;
export const MAX_POLLS_PER_HOUR = 10;

const IS_CLOSED = '(p.closed_at IS NOT NULL OR (p.closes_at IS NOT NULL AND p.closes_at <= now()))';
const TALLIES = '(SELECT array_agg(t.votes ORDER BY t.option_index) FROM poll_tallies t WHERE t.poll_id = p.id)';
const COLS = `p.id, p.group_id, p.created_by, p.epoch, p.ciphertext, p.iv, p.option_count, p.anonymous,
              p.created_at, p.closes_at, ${IS_CLOSED} AS is_closed, ${TALLIES} AS tallies`;
const MINE = `EXISTS (SELECT 1 FROM poll_voters v WHERE v.poll_id = p.id AND v.user_id = $2) AS has_voted,
              (SELECT v.choice FROM poll_voters v WHERE v.poll_id = p.id AND v.user_id = $2) AS my_choice`;

// Returns { poll } or { error: 'not_found' | 'needs_rekey' | 'epoch_mismatch' | 'limit' | 'rate' }.
export async function createPoll({ groupId, userId, epoch, ciphertext, iv, optionCount, anonymous, closesInSeconds }) {
  return withTransaction(async (c) => {
    await c.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`polls:${userId}`]);

    const g = await c.query(
      `SELECT g.epoch, g.needs_rekey
       FROM chat_groups g
       JOIN group_members gm ON gm.group_id = g.id AND gm.user_id = $2
       WHERE g.id = $1 AND (g.expires_at IS NULL OR g.expires_at > now())
       FOR UPDATE OF g`,
      [groupId, userId]
    );
    if (!g.rowCount) return { error: 'not_found' };
    if (g.rows[0].needs_rekey) return { error: 'needs_rekey' };
    if (g.rows[0].epoch !== epoch) return { error: 'epoch_mismatch' };

    const open = await c.query(`SELECT count(*)::int AS n FROM polls p WHERE p.group_id = $1 AND NOT ${IS_CLOSED}`, [groupId]);
    if (open.rows[0].n >= MAX_OPEN_POLLS) return { error: 'limit' };
    const mine = await c.query(
      "SELECT count(*)::int AS n FROM polls WHERE created_by = $1 AND created_at > now() - interval '1 hour'",
      [userId]
    );
    if (mine.rows[0].n >= MAX_POLLS_PER_HOUR) return { error: 'rate' };

    const ins = await c.query(
      `INSERT INTO polls (group_id, created_by, epoch, ciphertext, iv, option_count, anonymous, closes_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7,
         CASE WHEN $8::double precision IS NULL THEN NULL
              ELSE now() + make_interval(secs => $8::double precision) END)
       RETURNING id`,
      [groupId, userId, epoch, ciphertext, iv, optionCount, anonymous, closesInSeconds ?? null]
    );
    const id = ins.rows[0].id;
    await c.query(
      'INSERT INTO poll_tallies (poll_id, option_index) SELECT $1::uuid, i FROM generate_series(0, $2::int - 1) AS i',
      [id, optionCount]
    );
    const { rows } = await c.query(`SELECT ${COLS} FROM polls p WHERE p.id = $1`, [id]);
    return { poll: rows[0] };
  });
}

// Returns { poll, voters } (voters is null for anonymous polls) or null if the caller cannot see it.
export async function getPoll(pollId, userId) {
  const { rows } = await query(
    `SELECT ${COLS}, ${MINE}
     FROM polls p
     JOIN group_members gm ON gm.group_id = p.group_id AND gm.user_id = $2
     WHERE p.id = $1 AND p.created_at >= gm.joined_at`,
    [pollId, userId]
  );
  if (!rows[0]) return null;
  let voters = null;
  if (!rows[0].anonymous) {
    const v = await query('SELECT user_id, choice FROM poll_voters WHERE poll_id = $1 ORDER BY voted_at', [pollId]);
    voters = v.rows;
  }
  return { poll: rows[0], voters };
}

// status: 'open' | 'closed' | 'all'. The caller must already have checked group membership.
export async function listPolls({ groupId, userId, status, limit }) {
  const { rows } = await query(
    `SELECT ${COLS}, ${MINE}
     FROM polls p
     JOIN group_members gm ON gm.group_id = p.group_id AND gm.user_id = $2
     WHERE p.group_id = $1 AND p.created_at >= gm.joined_at
       AND ($3::text = 'all'
            OR ($3::text = 'open' AND NOT ${IS_CLOSED})
            OR ($3::text = 'closed' AND ${IS_CLOSED}))
     ORDER BY p.created_at DESC
     LIMIT $4`,
    [groupId, userId, status, limit]
  );
  return rows;
}

// Returns { groupId, tallies } or { error: 'not_found' | 'closed' | 'bad_option' | 'already_voted' }.
export async function votePoll({ pollId, userId, option }) {
  return withTransaction(async (c) => {
    const p = await c.query(
      `SELECT p.group_id, p.option_count, p.anonymous, ${IS_CLOSED} AS is_closed
       FROM polls p
       JOIN group_members gm ON gm.group_id = p.group_id AND gm.user_id = $2
       JOIN chat_groups g ON g.id = p.group_id
       WHERE p.id = $1 AND p.created_at >= gm.joined_at
         AND (g.expires_at IS NULL OR g.expires_at > now())
       FOR UPDATE OF p`,
      [pollId, userId]
    );
    if (!p.rowCount) return { error: 'not_found' };
    const row = p.rows[0];
    if (row.is_closed) return { error: 'closed' };
    if (option >= row.option_count) return { error: 'bad_option' };

    const prev = await c.query('SELECT choice FROM poll_voters WHERE poll_id = $1 AND user_id = $2', [pollId, userId]);
    if (prev.rowCount) {
      if (row.anonymous) return { error: 'already_voted' };
      const old = prev.rows[0].choice;
      if (old !== option) {
        await c.query('UPDATE poll_tallies SET votes = votes - 1 WHERE poll_id = $1 AND option_index = $2', [pollId, old]);
        await c.query('UPDATE poll_tallies SET votes = votes + 1 WHERE poll_id = $1 AND option_index = $2', [pollId, option]);
        await c.query('UPDATE poll_voters SET choice = $3, voted_at = now() WHERE poll_id = $1 AND user_id = $2', [
          pollId,
          userId,
          option,
        ]);
      }
    } else {
      await c.query('INSERT INTO poll_voters (poll_id, user_id, choice) VALUES ($1, $2, $3)', [
        pollId,
        userId,
        row.anonymous ? null : option,
      ]);
      await c.query('UPDATE poll_tallies SET votes = votes + 1 WHERE poll_id = $1 AND option_index = $2', [pollId, option]);
    }
    const t = await c.query('SELECT array_agg(votes ORDER BY option_index) AS tallies FROM poll_tallies WHERE poll_id = $1', [pollId]);
    return { groupId: row.group_id, tallies: t.rows[0].tallies };
  });
}

// Creator or group admin only. Returns { groupId, tallies } or { error: 'not_found' | 'forbidden' | 'closed' }.
export async function closePoll({ pollId, userId }) {
  return withTransaction(async (c) => {
    const p = await c.query(
      `SELECT p.group_id, p.created_by, gm.role, ${IS_CLOSED} AS is_closed
       FROM polls p
       JOIN group_members gm ON gm.group_id = p.group_id AND gm.user_id = $2
       WHERE p.id = $1 AND p.created_at >= gm.joined_at
       FOR UPDATE OF p`,
      [pollId, userId]
    );
    if (!p.rowCount) return { error: 'not_found' };
    const row = p.rows[0];
    if (row.created_by !== userId && row.role !== 'admin') return { error: 'forbidden' };
    if (row.is_closed) return { error: 'closed' };
    await c.query('UPDATE polls SET closed_at = now() WHERE id = $1', [pollId]);
    const t = await c.query('SELECT array_agg(votes ORDER BY option_index) AS tallies FROM poll_tallies WHERE poll_id = $1', [pollId]);
    return { groupId: row.group_id, tallies: t.rows[0].tallies };
  });
}

// Creator or group admin only. Returns { groupId } or { error: 'not_found' | 'forbidden' }.
export async function deletePoll({ pollId, userId }) {
  return withTransaction(async (c) => {
    const p = await c.query(
      `SELECT p.group_id, p.created_by, gm.role
       FROM polls p
       JOIN group_members gm ON gm.group_id = p.group_id AND gm.user_id = $2
       WHERE p.id = $1 AND p.created_at >= gm.joined_at
       FOR UPDATE OF p`,
      [pollId, userId]
    );
    if (!p.rowCount) return { error: 'not_found' };
    const row = p.rows[0];
    if (row.created_by !== userId && row.role !== 'admin') return { error: 'forbidden' };
    await c.query('DELETE FROM polls WHERE id = $1', [pollId]);
    return { groupId: row.group_id };
  });
}

// Closes every poll whose deadline has passed. Returns [{ id, group_id, tallies }].
export async function closeDuePolls() {
  const { rows } = await query(
    `WITH closed AS (
       UPDATE polls SET closed_at = closes_at
       WHERE closed_at IS NULL AND closes_at IS NOT NULL AND closes_at <= now()
       RETURNING id, group_id
     )
     SELECT c.id, c.group_id,
            (SELECT array_agg(t.votes ORDER BY t.option_index) FROM poll_tallies t WHERE t.poll_id = c.id) AS tallies
     FROM closed c`
  );
  return rows;
}

// File: server/src/models/Poll.js
// End of file