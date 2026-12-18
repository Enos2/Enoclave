// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/events/group-typing.js
// Purpose : Connects the realtime 'typing:update' event of GROUPS ({ from,
//           groupId, typing }) to actions/group-typing.js (auto-registered by
//           lib/registry.js). The same event without a groupId is the one-to-one
//           typing signal and is handled by events/direct.js, so each kind has exactly
//           one handler.
// =============================================================================
import { setGroupTyping } from '../actions/group-typing.js';

export default function register({ on }) {
  on('typing:update', ({ from, groupId, typing }) => {
    if (groupId) setGroupTyping(groupId, from, typing);
  });
}

// File: client/src/events/group-typing.js
// End of file