// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/config/migrations/011_username_cooldown.js
// Purpose : Database change for Day 11 (username change). Adds
//           users.username_changed_at: the time of the user's last username
//           change, NULL if they never changed it (so a first change is allowed
//           immediately). The 30-day cooldown is computed from this column by
//           models/Profile.js on the SERVER clock. Nothing else changes: every
//           other table points to users by id, so a rename never touches
//           messages, groups, contacts, blocks, sessions, verifications or
//           reports (reports also keep a name snapshot). The existing UNIQUE and
//           CHECK constraints on users.username keep applying to new names.
//           Safe to run twice (IF NOT EXISTS). Never edit after applying.
// =============================================================================
export const name = '011_username_cooldown';

export const sql = `
ALTER TABLE users ADD COLUMN IF NOT EXISTS username_changed_at timestamptz;
`;

// File: server/src/config/migrations/011_username_cooldown.js
// End of file