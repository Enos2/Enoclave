// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/reminders.js
// Purpose : "Remind me" about a message. Saved on this device so they survive a reload; each
//           holds just which chat and message and when, never the text. They only show
//           while the app is open.
// =============================================================================
import { defineSlice, getState, setState } from './store.js';

defineSlice('reminders', { list: [] });

const storageKey = (user) => `enoclave.reminders.${user}`;

// Only well-formed entries are taken from storage.
export function readReminders(raw) {
  try {
    const list = JSON.parse(raw ?? '[]');
    return list.filter((r) => ['direct', 'group'].includes(r.kind) && typeof r.id === 'string' && typeof r.messageId === 'string' && Number.isFinite(r.due));
  } catch {
    return [];
  }
}

// Brings back this user's reminders after a reload.
export function loadReminders(user) {
  try {
    const list = readReminders(localStorage.getItem(storageKey(user)));
    setState(() => ({ reminders: { list } }));
  } catch {
    // storage is blocked: reminders last until the page is closed
  }
}

function change(fn) {
  setState((s) => ({ reminders: { list: fn(s.reminders.list) } }));
  const { me, reminders } = getState();
  try {
    localStorage.setItem(storageKey(me?.id), JSON.stringify(reminders.list));
  } catch {
    // storage is blocked
  }
}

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
