// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/models/GroupPrivacy.js
// Purpose : Data-access layer for the "who can add me to groups" setting.
//           getGroupPrivacy returns the user's setting (no row means the
//           default, 'everyone'). setGroupPrivacy stores 'contacts' or 'nobody'
//           with an upsert, and for 'everyone' DELETES the row instead, so only
//           users who restricted something have data on file. The setting is
//           ENFORCED in models/Group.js (checkAddable); this file only stores
//           it. All queries are parameterised.
// =============================================================================
import { query } from '../config/db.js';

export async function getGroupPrivacy(userId) {
  const { rows } = await query('SELECT who_can_add FROM group_privacy WHERE user_id = $1', [userId]);
  return rows[0] ?? { who_can_add: 'everyone' };
}

export async function setGroupPrivacy(userId, whoCanAdd) {
  if (whoCanAdd === 'everyone') {
    await query('DELETE FROM group_privacy WHERE user_id = $1', [userId]);
    return { who_can_add: 'everyone' };
  }
  const { rows } = await query(
    `INSERT INTO group_privacy (user_id, who_can_add) VALUES ($1, $2)
     ON CONFLICT (user_id) DO UPDATE SET who_can_add = EXCLUDED.who_can_add, updated_at = now()
     RETURNING who_can_add`,
    [userId, whoCanAdd]
  );
  return rows[0];
}

// File: server/src/models/GroupPrivacy.js
// End of file