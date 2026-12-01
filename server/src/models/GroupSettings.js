// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/models/GroupSettings.js
// Purpose : Data-access layer for group settings; today that is one setting,
//           announcement-only mode. getGroupSettings returns the settings to
//           MEMBERS only (null for everyone else, which the route turns into
//           404 so group ids cannot be probed). setAnnouncementOnly changes the
//           setting in ONE atomic statement that succeeds only for a current
//           group ADMIN; if it changes nothing, the answer is 'forbidden' for a
//           member and 'not_found' for a non-member. isAnnouncementOnly is the
//           internal lookup used by the group message handler to explain a
//           refusal. The setting itself is enforced elsewhere: in the message
//           INSERT (models/GroupMessage.js) and by a database trigger for polls
//           (migration 014). All queries are parameterised.
// =============================================================================
import { query } from '../config/db.js';
import { getMembership } from './Group.js';

export async function getGroupSettings(groupId, userId) {
  if (!(await getMembership(groupId, userId))) return null;
  const { rows } = await query('SELECT announcement_only FROM chat_groups WHERE id = $1', [groupId]);
  return rows[0] ?? null;
}

export async function isAnnouncementOnly(groupId) {
  const { rows } = await query('SELECT announcement_only FROM chat_groups WHERE id = $1', [groupId]);
  return rows[0]?.announcement_only === true;
}

// Returns 'ok' | 'forbidden' | 'not_found'.
export async function setAnnouncementOnly({ groupId, actorId, value }) {
  const { rowCount } = await query(
    `UPDATE chat_groups g
     SET announcement_only = $3, updated_at = now()
     WHERE g.id = $1
       AND EXISTS (SELECT 1 FROM group_members gm WHERE gm.group_id = g.id AND gm.user_id = $2 AND gm.role = 'admin')`,
    [groupId, actorId, value]
  );
  if (rowCount) return 'ok';
  return (await getMembership(groupId, actorId)) ? 'forbidden' : 'not_found';
}

// File: server/src/models/GroupSettings.js
// End of file