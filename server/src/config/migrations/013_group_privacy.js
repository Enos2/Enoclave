// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/config/migrations/013_group_privacy.js
// Purpose : Database change for Day 13 (group-add controls). group_privacy
//           holds, per user, who_can_add: who may add them to a group -
//           'everyone' (the default), 'contacts' (only people the user knows:
//           contacts, people they have messaged, accepted senders) or 'nobody'
//           (nobody can add them; they can still join through an invite link,
//           because asking to join is consent). A CHECK constraint enforces the
//           three values. A user without a row has the default, and the model
//           deletes the row again when a user returns to 'everyone', so nothing
//           unnecessary is stored. The row cascades with the user. The rule
//           itself is enforced in models/Group.js (checkAddable), which every
//           way of adding people passes through. Safe to run twice (IF NOT
//           EXISTS). Never edit after applying.
// =============================================================================
export const name = '013_group_privacy';

export const sql = `
CREATE TABLE IF NOT EXISTS group_privacy (
  user_id     uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  who_can_add text NOT NULL DEFAULT 'everyone' CHECK (who_can_add IN ('everyone', 'contacts', 'nobody')),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
`;

// File: server/src/config/migrations/013_group_privacy.js
// End of file