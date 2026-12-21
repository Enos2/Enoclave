// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/97-title.jsx
// Purpose : Puts the unread count into the browser tab's title ("(3) Enoclave")
//           so the user sees new messages while working in another tab. It is a
//           sidebar module only because the shell always renders those; it draws
//           nothing. The count covers direct and group messages that arrived since
//           the page loaded in chats that are not muted or archived
//           (lib/titlebadge.js) and clears as the chats are opened; the plain title
//           is restored when the user logs out.
// =============================================================================
import { useEffect } from 'react';
import '../actions/chatprefs.js';
import { titleFor, unreadTotal } from '../lib/titlebadge.js';
import { useStore } from '../lib/store.js';

export default function TitleBadge() {
  const direct = useStore((s) => s.direct.unread);
  const groups = useStore((s) => s.groups.unread);
  const prefs = useStore((s) => s.chatprefs.byKey);
  const total = unreadTotal(direct, groups, prefs);

  useEffect(() => {
    document.title = titleFor(total);
    return () => {
      document.title = 'Enoclave';
    };
  }, [total]);

  return null;
}

// File: client/src/sidebar/97-title.jsx
// End of file