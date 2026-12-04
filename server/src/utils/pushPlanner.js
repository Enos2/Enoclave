// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/utils/pushPlanner.js
// Purpose : The pure decision of WHO should get a push notification when the
//           server emits a realtime event - no database, no network, easy to test.
//           planPushes(event, payload, rooms, isOnline) looks at an event about
//           to be delivered to the private rooms "user:<id>" in "rooms" and
//           returns the notifications to send as [{ userId, type, chat }]:
//           'message:new' -> the RECIPIENT of a direct message (type 'message',
//           chat = the sender's id, which is the chat to open); 'group:message'
//           -> every member in the rooms except the author (type 'group', chat =
//           the group id); 'call:incoming' -> the callee (type 'call', chat = the
//           caller's id). Only people for whom isOnline(userId) is false get one:
//           anyone with a live connection is notified in the app instead. Every
//           other event, a malformed payload, a message to oneself, or missing
//           rooms plans nothing and never throws. The result never contains
//           message text, ciphertext or names - only ids and a type.
// =============================================================================
import { isUuid } from './serialize.js';

const ROOM = /^user:([0-9a-f-]{36})$/i;

function usersOf(rooms) {
  const ids = [];
  for (const room of rooms ?? []) {
    const m = ROOM.exec(String(room));
    if (m && isUuid(m[1])) ids.push(m[1]);
  }
  return ids;
}

export function planPushes(event, payload, rooms, isOnline) {
  if (!payload || typeof payload !== 'object') return [];
  const targets = usersOf(rooms);
  if (!targets.length) return [];

  if (event === 'message:new') {
    const { from, to } = payload;
    if (!isUuid(from) || !isUuid(to) || from === to || !targets.includes(to)) return [];
    return isOnline(to) ? [] : [{ userId: to, type: 'message', chat: from }];
  }
  if (event === 'group:message') {
    const { groupId, from } = payload;
    if (!isUuid(groupId) || !isUuid(from)) return [];
    return targets.filter((id) => id !== from && !isOnline(id)).map((id) => ({ userId: id, type: 'group', chat: groupId }));
  }
  if (event === 'call:incoming') {
    const { from } = payload;
    if (!isUuid(from)) return [];
    return targets.filter((id) => id !== from && !isOnline(id)).map((id) => ({ userId: id, type: 'call', chat: from }));
  }
  return [];
}

// File: server/src/utils/pushPlanner.js
// End of file