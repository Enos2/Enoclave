// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/config/migrations/012_privacy_requests.js
// Purpose : Database changes for Day 12 (privacy controls and message
//           requests). privacy_settings holds, per user, who_can_message
//           ('everyone' - the default, 'requests' - strangers arrive as message
//           requests, 'contacts' - only people the user knows; enforced by a
//           CHECK) and discoverable (whether partial username searches may find
//           the user). A user without a row has the defaults. message_requests
//           has one row per recipient + sender pair that ever tried to message
//           a recipient who is not accepting strangers: state ('pending',
//           'accepted' or 'declined', set by the RECIPIENT) and attempts, the
//           number of messages the stranger tried to send while unknown. The
//           attempts counter is increased for EVERY try, including tries that
//           are silently dropped (blocked or declined senders), so that all
//           kinds of strangers hit the SAME 3-message limit and nobody can tell
//           from the behaviour whether they were blocked or declined. Both
//           tables cascade-delete with their users. The sweeper job removes
//           stale unanswered requests after 30 days. Safe to run twice (IF NOT
//           EXISTS). Never edit after applying.
// =============================================================================
export const name = '012_privacy_requests';

export const sql = `
CREATE TABLE IF NOT EXISTS privacy_settings (
  user_id         uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  who_can_message text NOT NULL DEFAULT 'everyone' CHECK (who_can_message IN ('everyone', 'requests', 'contacts')),
  discoverable    boolean NOT NULL DEFAULT true,
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS message_requests (
  recipient_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sender_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  state        text NOT NULL DEFAULT 'pending' CHECK (state IN ('pending', 'accepted', 'declined')),
  attempts     integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (recipient_id, sender_id),
  CHECK (recipient_id <> sender_id)
);
CREATE INDEX IF NOT EXISTS message_requests_pending_idx ON message_requests (recipient_id, updated_at DESC) WHERE state = 'pending';
CREATE INDEX IF NOT EXISTS message_requests_stale_idx ON message_requests (updated_at) WHERE state <> 'accepted';
`;

// File: server/src/config/migrations/012_privacy_requests.js
// End of file