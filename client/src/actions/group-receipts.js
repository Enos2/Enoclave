// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/group-receipts.js
// Purpose : Read state and burn timers in GROUP chats. It owns the 'groupreads'
//           slice: byGroup (groupId -> { userId -> time up to which that member has
//           read, in milliseconds }). loadGroupReads reads the other members' cursors
//           from the server (only members with receipts on appear, and only when the
//           user has them on too). setGroupRead records a live update. sendGroupRead
//           tells the group that the user has read up to a message ('receipt:group_read'),
//           which the server stores as ONE cursor and passes to the other members.
//           startGroupBurns sends 'group:read' for burn-after-read messages that this
//           user has now seen (the server starts a message's countdown only when EVERY
//           member has read it), at most 20 per call and each message once;
//           setGroupBurning applies the server's 'group:burning' announcement (the time the
//           message will disappear) to the message on screen.
// =============================================================================
import { api } from '../lib/api.js';
import { emitFast } from '../lib/socket.js';
import { defineSlice, setState } from '../lib/store.js';

defineSlice('groupreads', { byGroup: {} });

export async function loadGroupReads(groupId) {
  const { members } = await api.receipts.group(groupId);
  const reads = Object.fromEntries(members.map((m) => [m.userId, Date.parse(m.lastReadAt)]));
  setState((s) => ({ groupreads: { byGroup: { ...s.groupreads.byGroup, [groupId]: reads } } }));
}

export function setGroupRead(groupId, userId, time) {
  if (!Number.isFinite(time)) return;
  setState((s) => {
    const current = s.groupreads.byGroup[groupId] ?? {};
    return { groupreads: { byGroup: { ...s.groupreads.byGroup, [groupId]: { ...current, [userId]: Math.max(current[userId] ?? 0, time) } } } };
  });
}

export function sendGroupRead(groupId, upToId) {
  emitFast('receipt:group_read', { groupId, upTo: upToId });
}

export function startGroupBurns(groupId, messages, alreadySent) {
  let n = 0;
  for (const m of messages) {
    if (m.mine || !m.burn || m.expiresAt || m.id.startsWith('local:') || alreadySent.has(m.id) || n >= 20) continue;
    alreadySent.add(m.id);
    emitFast('group:read', { groupId, id: m.id });
    n += 1;
  }
}

export function setGroupBurning(groupId, messageId, expiresAt) {
  const at = Date.parse(expiresAt);
  if (!Number.isFinite(at)) return;
  setState((s) => {
    const list = s.groups.messages[groupId];
    if (!list) return {};
    return { groups: { ...s.groups, messages: { ...s.groups.messages, [groupId]: list.map((m) => (m.id === messageId ? { ...m, expiresAt: at } : m)) } } };
  });
}

// File: client/src/actions/group-receipts.js
// End of file