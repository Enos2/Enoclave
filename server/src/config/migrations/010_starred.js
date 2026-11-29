// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/config/migrations/010_starred.js
// Purpose : Database changes for Day 10 (starred messages). starred_direct and
//           starred_group are each user's PRIVATE bookmarks on direct and group
//           messages: one row per user per message (the primary key prevents
//           duplicates) with the time it was starred. Both reference their
//           message with ON DELETE CASCADE, so unsending, expiring, burning,
//           clearing a chat or destroying a room removes the star
//           automatically; both reference the user with ON DELETE CASCADE, so
//           deleting an account removes its stars. The per-user limit (500
//           across both tables) is enforced by the model under an advisory
//           lock. The server sees which message ids a user starred (plaintext
//           metadata) but never message content. Calls need no tables: call
//           state is kept in memory only and no call history is stored. Safe to
//           run twice (IF NOT EXISTS). Never edit after applying.
// =============================================================================
export const name = '010_starred';

export const sql = `
CREATE TABLE IF NOT EXISTS starred_direct (
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message_id uuid NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  starred_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, message_id)
);
CREATE INDEX IF NOT EXISTS starred_direct_user_idx ON starred_direct (user_id, starred_at DESC);

CREATE TABLE IF NOT EXISTS starred_group (
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message_id uuid NOT NULL REFERENCES group_messages(id) ON DELETE CASCADE,
  starred_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, message_id)
);
CREATE INDEX IF NOT EXISTS starred_group_user_idx ON starred_group (user_id, starred_at DESC);
`;

// File: server/src/config/migrations/010_starred.js
// End of file