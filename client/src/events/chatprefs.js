// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/events/chatprefs.js
// Purpose : Keeps the per-chat options current (auto-registered by
//           lib/registry.js): they are loaded on every (re)connect, and whenever
//           the server announces 'prefs:updated' (the user pinned, archived or muted
//           a chat in another browser) they are loaded again, so every screen shows
//           the same pinned, archived and muted chats. Failures are ignored on
//           purpose: the next event or reconnect refreshes them.
// =============================================================================
import { loadChatPrefs } from '../actions/chatprefs.js';

const quiet = (promise) => Promise.resolve(promise).catch(() => {});

export default function register({ on }) {
  on('socket:connect', () => quiet(loadChatPrefs()));
  on('prefs:updated', () => quiet(loadChatPrefs()));
}

// File: client/src/events/chatprefs.js
// End of file