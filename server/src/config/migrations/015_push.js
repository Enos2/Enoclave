// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/config/migrations/015_push.js
// Purpose : Database change for Day 15 (web push notifications).
//           push_subscriptions holds one row per browser that agreed to get
//           notifications: the push service address (endpoint, unique - the same
//           browser can only belong to one account at a time, so logging in as
//           someone else moves it), the two public values the browser supplied
//           for encrypting the payload (p256dh: 87 characters, auth: 22 - both
//           enforced), the SESSION it was registered from, and a failure counter.
//           Pushes are sent only while that session is still active, so logging
//           out (or revoking a device) stops notifications at once; the row also
//           disappears with the session or the user (ON DELETE CASCADE). The
//           application keeps at most 10 subscriptions per user. No message
//           content or sender is ever stored here. Safe to run twice (IF NOT
//           EXISTS). Never edit after applying.
// =============================================================================
export const name = '015_push';

export const sql = `
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_id uuid NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  endpoint   text NOT NULL UNIQUE CHECK (length(endpoint) <= 1000),
  p256dh     text NOT NULL CHECK (length(p256dh) = 87),
  auth       text NOT NULL CHECK (length(auth) = 22),
  failures   integer NOT NULL DEFAULT 0 CHECK (failures >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  last_ok_at timestamptz
);
CREATE INDEX IF NOT EXISTS push_subscriptions_user_idx ON push_subscriptions (user_id);
CREATE INDEX IF NOT EXISTS push_subscriptions_session_idx ON push_subscriptions (session_id);
`;

// File: server/src/config/migrations/015_push.js
// End of file