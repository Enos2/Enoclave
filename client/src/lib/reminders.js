// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/reminders.js
// Purpose : "Remind me" about a message. Kept in memory only, and holds just which chat and
//           message, never the text. Closing or reloading the tab forgets reminders.
// =============================================================================
import { defineSlice, setState } from './store.js';

defineSlice('reminders', { list: [] });

const change = (fn) => setState((s) => ({ reminders: { list: fn(s.reminders.list) } }));

export function addReminder(kind, id, messageId, minutes, now = Date.now()) {
  change((list) => [...list.filter((r) => r.messageId !== messageId), { kind, id, messageId, due: now + minutes * 60_000 }]);
}

export const dropReminder = (messageId) => change((list) => list.filter((r) => r.messageId !== messageId));

export const dueReminders = (list, now) => list.filter((r) => r.due <= now);

export function nextDue(list, now) {
  const later = list.filter((r) => r.due > now).map((r) => r.due);
  return later.length ? Math.min(...later) : null;
}

// File: client/src/lib/reminders.js
// End of file