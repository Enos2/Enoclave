// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/99-shortcuts.jsx
// Purpose : Alt+Down and Alt+Up open the next or previous chat or group, in the order the
//           sidebar shows them. Chats hidden in a closed "Archived" list are skipped. It draws
//           nothing.
// =============================================================================
import { useEffect } from 'react';
import { neighbour } from '../lib/chatnav.js';

export default function ChatShortcuts() {
  useEffect(() => {
    function onKey(e) {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      const links = [...document.querySelectorAll('nav.chats a.chat-item')];
      const hrefs = links.filter((a) => a.checkVisibility()).map((a) => a.getAttribute('href'));
      const next = neighbour(hrefs, window.location.hash, e.key === 'ArrowDown' ? 1 : -1);
      if (!next) return;
      e.preventDefault();
      window.location.hash = next;
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return null;
}

// File: client/src/sidebar/99-shortcuts.jsx
// End of file
