// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/titlebadge.js
// Purpose : The unread counter shown in the browser tab, pure and tested in Node.
//           unreadTotal(direct, groups, prefs, now) adds up the unread messages of
//           every chat ("direct" and "groups" are maps from chat id to count) EXCEPT
//           chats that are muted (a mute still running) or archived - the same chats
//           that must not demand attention - and ignores counts that are not positive
//           numbers. titleFor(n) is the tab title: "Enoclave" for none, "(3) Enoclave"
//           for three, "(99+) Enoclave" for more than 99. The counts only cover
//           messages that arrived since the page loaded (the server does not keep
//           unread counts).
// =============================================================================
import { isMuted, prefKey } from './chatprefs.js';

export function unreadTotal(direct, groups, prefs, now = Date.now()) {
  let total = 0;
  for (const [kind, map] of [['direct', direct], ['group', groups]]) {
    for (const [id, count] of Object.entries(map ?? {})) {
      const pref = prefs?.[prefKey(kind, id)];
      if (!(count > 0) || pref?.archived || isMuted(pref, now)) continue;
      total += count;
    }
  }
  return total;
}

export const titleFor = (n) => (n > 0 ? `(${n > 99 ? '99+' : n}) Enoclave` : 'Enoclave');

// File: client/src/lib/titlebadge.js
// End of file