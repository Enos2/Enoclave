// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/config/migrations/009_polls_verifications.js
// Purpose : Database changes for Day 9. POLLS: polls holds one row per group
//           poll - the question and options travel as ONE ciphertext encrypted
//           with the group key at a given epoch (the server never reads them),
//           plus the option count (2-10, enforced by a CHECK), whether the poll
//           is anonymous, an optional deadline (closes_at) and the time it was
//           closed (closed_at). poll_tallies keeps the running vote count per
//           option (votes can never go negative). poll_voters records who has
//           voted, which prevents double voting; its "choice" column is filled
//           for normal polls and deliberately left NULL for ANONYMOUS polls, so
//           the database holds no link between a voter and their choice. All
//           three tables cascade-delete with their group, and voter rows
//           cascade with the user. VERIFIED CONTACTS: verified_contacts stores,
//           per user, which other users they verified and the SHA-256
//           fingerprint of the key they verified (64 lowercase hex characters,
//           enforced by a CHECK); if the other person later changes their key,
//           the stored fingerprint no longer matches and the verification is
//           reported as broken. Safe to run twice (IF NOT EXISTS). Never edit
//           after applying.
// =============================================================================
export const name = '009_polls_verifications';

export const sql = `
CREATE TABLE IF NOT EXISTS polls (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id     uuid NOT NULL REFERENCES chat_groups(id) ON DELETE CASCADE,
  created_by   uuid REFERENCES users(id) ON DELETE SET NULL,
  epoch        integer NOT NULL,
  ciphertext   text NOT NULL CHECK (length(ciphertext) <= 4000),
  iv           text NOT NULL CHECK (length(iv) <= 32),
  option_count integer NOT NULL CHECK (option_count BETWEEN 2 AND 10),
  anonymous    boolean NOT NULL DEFAULT false,
  created_at   timestamptz NOT NULL DEFAULT now(),
  closes_at    timestamptz,
  closed_at    timestamptz
);
CREATE INDEX IF NOT EXISTS polls_group_idx ON polls (group_id, created_at DESC);
CREATE INDEX IF NOT EXISTS polls_due_idx ON polls (closes_at) WHERE closed_at IS NULL AND closes_at IS NOT NULL;

CREATE TABLE IF NOT EXISTS poll_tallies (
  poll_id      uuid NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
  option_index integer NOT NULL CHECK (option_index BETWEEN 0 AND 9),
  votes        integer NOT NULL DEFAULT 0 CHECK (votes >= 0),
  PRIMARY KEY (poll_id, option_index)
);

CREATE TABLE IF NOT EXISTS poll_voters (
  poll_id  uuid NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
  user_id  uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  choice   integer CHECK (choice BETWEEN 0 AND 9),
  voted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (poll_id, user_id)
);
CREATE INDEX IF NOT EXISTS poll_voters_user_idx ON poll_voters (user_id);

CREATE TABLE IF NOT EXISTS verified_contacts (
  user_id         uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  peer_id         uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  key_fingerprint text NOT NULL CHECK (key_fingerprint ~ '^[a-f0-9]{64}$'),
  verified_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, peer_id),
  CHECK (user_id <> peer_id)
);
CREATE INDEX IF NOT EXISTS verified_contacts_peer_idx ON verified_contacts (peer_id);
`;

// File: server/src/config/migrations/009_polls_verifications.js
// End of file