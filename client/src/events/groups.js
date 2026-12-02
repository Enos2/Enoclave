// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/events/groups.js
// Purpose : Realtime events for group chats (auto-registered by
//           lib/registry.js). 'socket:connect' loads the group list on every
//           (re)connect. 'group:message', 'group:message:edited' and
//           'group:message:deleted' update the open and cached conversations.
//           'group:updated' (a rename, membership change, role change, settings
//           change, a new key epoch, or "this group needs a new key") refreshes
//           the group; an ADMIN's browser then creates the new key when one is
//           needed, and every member downloads the new epoch's key
//           (actions/groups.js onGroupUpdated). 'group:removed' (I left or was
//           removed) and 'group:destroyed' (a self-destruct room ended) remove the
//           group from the screen. 'group:joined' (my join request was approved)
//           reloads the list. 'group:join_request' (admins) reloads the pending
//           requests. Background failures are ignored on purpose: the next event
//           or reconnect refreshes.
// =============================================================================
import {
  dropGroup,
  loadGroups,
  loadJoinRequests,
  onGroupUpdated,
  receiveGroupEdit,
  receiveGroupMessage,
  removeGroupMessage,
} from '../actions/groups.js';

const quiet = (promise) => Promise.resolve(promise).catch(() => {});

export default function register({ on }) {
  on('socket:connect', () => quiet(loadGroups()));
  on('group:message', (m) => quiet(receiveGroupMessage(m)));
  on('group:message:edited', (m) => quiet(receiveGroupEdit(m)));
  on('group:message:deleted', ({ groupId, id }) => removeGroupMessage(groupId, id));
  on('group:updated', (d) => quiet(onGroupUpdated(d)));
  on('group:removed', ({ groupId }) => dropGroup(groupId));
  on('group:destroyed', ({ groupId }) => dropGroup(groupId));
  on('group:joined', () => quiet(loadGroups()));
  on('group:join_request', ({ groupId }) => quiet(loadJoinRequests(groupId)));
}

// File: client/src/events/groups.js
// End of file