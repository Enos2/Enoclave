// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/toasts.js
// Purpose : Small in-app notices. It owns the 'toasts' slice: list of { id, text,
//           href }. pushToast(text, href) shows a notice for 6 seconds; a newer notice
//           for the SAME chat (same href) replaces the older one, so a burst of
//           messages never stacks up, and at most three show at once. dismissToast
//           removes one. A notice carries only who or which group, never message text,
//           so it is safe on a screen others can see.
// =============================================================================
import { defineSlice, setState } from '../lib/store.js';

defineSlice('toasts', { list: [] });

let counter = 0;

export function dismissToast(id) {
  setState((s) => ({ toasts: { list: s.toasts.list.filter((t) => t.id !== id) } }));
}

export function pushToast(text, href) {
  counter += 1;
  const id = counter;
  setState((s) => ({ toasts: { list: [...s.toasts.list.filter((t) => t.href !== href), { id, text, href }].slice(-3) } }));
  setTimeout(() => dismissToast(id), 6000);
}

// File: client/src/actions/toasts.js
// End of file