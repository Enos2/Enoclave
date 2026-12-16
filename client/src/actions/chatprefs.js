// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/chatprefs.js
// Purpose : Per-chat options (pin, archive, mute, default disappearing timer),
//           stored on the server so they follow the user to other browsers and so
//           the server can respect muting for push notifications. It owns the
//           'chatprefs' slice: byKey ("direct:<id>" / "group:<id>" -> { pinned,
//           archived, mutedUntil, defaultTtlSeconds }, see lib/chatprefs.js) and
//           loaded. loadChatPrefs reads them all; setChatPref(kind, id, patch)
//           changes some of them (the server refuses a sixth pinned chat with 409,
//           and its message is shown by the caller) and reloads so the screen shows
//           what the server really stored.
// =============================================================================
import { api } from '../lib/api.js';
import { normalizePrefs } from '../lib/chatprefs.js';
import { defineSlice, setState } from '../lib/store.js';

defineSlice('chatprefs', { byKey: {}, loaded: false });

export async function loadChatPrefs() {
  const { prefs } = await api.chats.prefs();
  setState({ chatprefs: { byKey: normalizePrefs(prefs), loaded: true } });
}

export async function setChatPref(kind, id, patch) {
  if (kind === 'group') await api.chats.setGroup(id, patch);
  else await api.chats.setDirect(id, patch);
  await loadChatPrefs();
}

// File: client/src/actions/chatprefs.js
// End of file