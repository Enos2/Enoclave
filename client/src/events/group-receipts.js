// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/events/group-receipts.js
// Purpose : Realtime events for group read state (auto-registered by
//           lib/registry.js). 'receipt:group_read' ({ groupId, by, upTo, readAt }: a
//           member read up to a time) updates the "Seen by" lines;
//           'group:burning' ({ groupId, id, expiresAt }: every member has read a
//           burn-after-read message, so its countdown started) lets the message
//           disappear on this screen at the announced time.
// =============================================================================
import { setGroupBurning, setGroupRead } from '../actions/group-receipts.js';

export default function register({ on }) {
  on('receipt:group_read', ({ groupId, by, readAt }) => setGroupRead(groupId, by, Date.parse(readAt)));
  on('group:burning', ({ groupId, id, expiresAt }) => setGroupBurning(groupId, id, expiresAt));
}

// File: client/src/events/group-receipts.js
// End of file