// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/models/Profile.js
// Purpose : Data-access layer for the user's own profile. getProfile returns
//           the current username, when it was last changed and when the next
//           change is allowed. changeUsername runs in one transaction that LOCKS
//           the user row, so two parallel requests cannot both pass the checks:
//           it refuses the current name ('same'), refuses while the 30-day
//           cooldown from the previous change is running ('cooldown', with the
//           date the user may try again), and turns a unique-constraint
//           violation (someone else owns the name, even if they grabbed it a
//           millisecond ago) into 'taken'. The cooldown is judged by the
//           SERVER's clock. The caller has already re-confirmed the passphrase
//           and validated the format. Every other table refers to users by id,
//           so a rename changes nothing else. All queries are parameterised; the
//           only value placed into SQL text is the constant day count below.
// =============================================================================
import { query, withTransaction } from '../config/db.js';

export const USERNAME_COOLDOWN_DAYS = 30;
const NEXT = `CASE WHEN username_changed_at IS NULL THEN NULL
                   ELSE username_changed_at + interval '${USERNAME_COOLDOWN_DAYS} days' END`;

export async function getProfile(userId) {
  const { rows } = await query(
    `SELECT username, created_at, username_changed_at, ${NEXT} AS next_change_at FROM users WHERE id = $1`,
    [userId]
  );
  return rows[0] || null;
}

// Returns { username, nextChangeAt } or { error: 'not_found' | 'same' | 'cooldown' | 'taken' }.
export async function changeUsername({ userId, username }) {
  try {
    return await withTransaction(async (c) => {
      const u = await c.query(
        `SELECT username,
                (username_changed_at IS NOT NULL
                 AND username_changed_at > now() - interval '${USERNAME_COOLDOWN_DAYS} days') AS cooling,
                ${NEXT} AS next_change_at
         FROM users WHERE id = $1 FOR UPDATE`,
        [userId]
      );
      if (!u.rowCount) return { error: 'not_found' };
      const row = u.rows[0];
      if (row.username === username) return { error: 'same' };
      if (row.cooling) return { error: 'cooldown', nextChangeAt: row.next_change_at };

      const up = await c.query(
        `UPDATE users SET username = $2, username_changed_at = now(), updated_at = now()
         WHERE id = $1
         RETURNING username, username_changed_at + interval '${USERNAME_COOLDOWN_DAYS} days' AS next_change_at`,
        [userId, username]
      );
      return { username: up.rows[0].username, nextChangeAt: up.rows[0].next_change_at };
    });
  } catch (err) {
    if (err?.code === '23505') return { error: 'taken' };
    throw err;
  }
}

// File: server/src/models/Profile.js
// End of file