// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/store.js
// Purpose : The shared application state - a tiny store (no library) that
//           React reads through useSyncExternalStore. State is a plain object
//           of "slices". defineSlice(name, initial) lets any feature module add
//           its own slice when it loads, so features never edit this file.
//           getState reads, setState(patch | fn) shallow-merges and notifies,
//           resetState(overrides) returns to the initial values (used on logout,
//           in ONE update so no component ever sees a half-cleared state) and
//           useStore(selector) subscribes a component. RULES: state is only
//           ever replaced, never mutated; selectors must return values that
//           already exist in state (no freshly built arrays or objects), which
//           keeps renders cheap and avoids render loops. Core slices defined
//           here: phase ('loading' | 'signedOut' | 'keyConflict' | 'ready'), me,
//           conflict ('missing' | 'replaced' | null), notice (a message for the
//           login screen) and connection ('online' | 'offline').
// =============================================================================
import { useSyncExternalStore } from 'react';

const initials = {};
const subscribers = new Set();
let state = {};

const subscribe = (callback) => {
  subscribers.add(callback);
  return () => subscribers.delete(callback);
};
const emit = () => {
  for (const callback of subscribers) callback();
};

export const getState = () => state;

export function defineSlice(name, initial) {
  initials[name] = initial;
  if (!(name in state)) state = { ...state, [name]: initial };
}

export function setState(patch) {
  const next = typeof patch === 'function' ? patch(state) : patch;
  state = { ...state, ...next };
  emit();
}

export function resetState(overrides = {}) {
  state = { ...initials, ...overrides };
  emit();
}

export function useStore(selector) {
  return useSyncExternalStore(subscribe, () => selector(state));
}

defineSlice('phase', 'loading');
defineSlice('me', null);
defineSlice('conflict', null);
defineSlice('notice', null);
defineSlice('connection', 'offline');

// File: client/src/lib/store.js
// End of file