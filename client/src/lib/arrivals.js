// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/arrivals.js
// Purpose : Remembers what happens live while a chat's history is being fetched, so that the
//           answer (which may be older than those events) cannot lose a new message or bring
//           back a deleted one. watchArrivals before the request, apply to its result, then stop.
// =============================================================================
const watchers = new Set();

export function noteArrival(chatKey, message) {
  for (const w of watchers) if (w.chatKey === chatKey) w.added.set(message.id, message);
}

export function noteRemoval(messageId) {
  for (const w of watchers) {
    w.added.delete(messageId);
    w.removed.add(messageId);
  }
}

export function watchArrivals(chatKey) {
  const w = { chatKey, added: new Map(), removed: new Set() };
  watchers.add(w);
  return {
    apply(loaded) {
      const have = new Set(loaded.map((m) => m.id));
      const live = [...w.added.values()].filter((m) => !have.has(m.id));
      const all = [...loaded, ...live].filter((m) => !w.removed.has(m.id));
      return live.length ? all.sort((a, b) => a.createdAt - b.createdAt) : all;
    },
    stop: () => watchers.delete(w),
  };
}

// File: client/src/lib/arrivals.js
// End of file
