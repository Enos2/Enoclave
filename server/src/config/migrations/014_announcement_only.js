// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/config/migrations/014_announcement_only.js
// Purpose : Database changes for Day 14 (announcement-only groups). Adds
//           chat_groups.announcement_only (default false): when true, only
//           group ADMINS may post messages and create polls; members can still
//           read, react and vote. Messages are guarded inside the INSERT itself
//           (models/GroupMessage.js). Polls are guarded here, in the database:
//           a BEFORE INSERT trigger on polls refuses a poll whose creator is not
//           an admin of an announcement-only group, raising the error
//           'announcement_only' (SQLSTATE P0001), which middleware/errors.js
//           turns into a clear 403. Enforcing it in a trigger means no future
//           code path can create a poll around the rule. Safe to run twice
//           (IF NOT EXISTS / OR REPLACE / DROP TRIGGER IF EXISTS). Never edit
//           after applying.
// =============================================================================
export const name = '014_announcement_only';

export const sql = `
ALTER TABLE chat_groups ADD COLUMN IF NOT EXISTS announcement_only boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION enforce_announcement_only() RETURNS trigger AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM chat_groups g WHERE g.id = NEW.group_id AND g.announcement_only)
     AND NOT EXISTS (SELECT 1 FROM group_members gm
                     WHERE gm.group_id = NEW.group_id AND gm.user_id = NEW.created_by AND gm.role = 'admin') THEN
    RAISE EXCEPTION 'announcement_only' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS polls_announcement_only ON polls;
CREATE TRIGGER polls_announcement_only
  BEFORE INSERT ON polls
  FOR EACH ROW EXECUTE FUNCTION enforce_announcement_only();
`;

// File: server/src/config/migrations/014_announcement_only.js
// End of file