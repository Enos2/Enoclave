// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/merge.js
// Purpose : Pure helpers for combining message lists. keepUnsent: after the history is reloaded
//           (reconnect, reopening a chat) keep this device's messages that are still sending or
//           have failed, unless the server copy (same IV) is in the reload. prependOlder: put an
//           older page in front of the list without repeating anything.
// =============================================================================
export const PAGE_SIZE = 100;

export function keepUnsent(previous, loaded) {
  const arrived = new Set(loaded.map((m) => m.iv));
  const unsent = (previous ?? []).filter((m) => m.id.startsWith('local:') && !arrived.has(m.iv));
  return unsent.length ? [...loaded, ...unsent] : loaded;
}

export function prependOlder(list, older) {
  const have = new Set(list.map((m) => m.id));
  return [...older.filter((m) => !have.has(m.id)), ...list];
}

// File: client/src/lib/merge.js
// End of file
