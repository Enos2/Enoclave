// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/group-typing.js
// Purpose : "Is typing" in groups. It owns the 'grouptyping' slice: byGroup
//           (groupId -> { userId -> time until which that person shows as typing, or
//           0 }). sendGroupTyping(groupId, typing) tells the server that you started or
//           stopped typing in a group (the server passes it only to members who also
//           have typing indicators on, and never stores it); setGroupTyping records
//           that somebody else is typing, which expires by itself after about 6
//           seconds in case the "stopped" signal never arrives.
// =============================================================================
import { emitFast } from '../lib/socket.js';
import { defineSlice, setState } from '../lib/store.js';

defineSlice('grouptyping', { byGroup: {} });

export function sendGroupTyping(groupId, typing) {
  emitFast('typing:set', { groupId, typing });
}

export function setGroupTyping(groupId, userId, typing) {
  setState((s) => ({
    grouptyping: { byGroup: { ...s.grouptyping.byGroup, [groupId]: { ...(s.grouptyping.byGroup[groupId] ?? {}), [userId]: typing ? Date.now() + 6000 : 0 } } },
  }));
  if (typing) {
    setTimeout(
      () =>
        setState((s) => {
          const current = s.grouptyping.byGroup[groupId];
          if (!current?.[userId] || current[userId] > Date.now()) return {};
          return { grouptyping: { byGroup: { ...s.grouptyping.byGroup, [groupId]: { ...current, [userId]: 0 } } } };
        }),
      6100
    );
  }
}

// File: client/src/actions/group-typing.js
// End of file