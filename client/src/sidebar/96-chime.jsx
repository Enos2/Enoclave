// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/96-chime.jsx
// Purpose : Plays the sound when a message arrives in a chat that is not open (muted and
//           archived chats do not count). The open chat is handled by chatPanels/91-chime.
// =============================================================================
import { useEffect, useRef } from 'react';
import { chimeOn, playChime } from '../lib/chime.js';
import { useStore } from '../lib/store.js';
import { unreadTotal } from '../lib/titlebadge.js';

export default function ChimeElsewhere() {
  const total = useStore((s) => unreadTotal(s.direct.unread, s.groups.unread, s.chatprefs.byKey));
  const before = useRef(total);

  useEffect(() => {
    if (total > before.current && chimeOn()) playChime();
    before.current = total;
  }, [total]);

  return null;
}

// File: client/src/sidebar/96-chime.jsx
// End of file
