// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/08-filter.jsx
// Purpose : A box that narrows the chat and group lists to the names that match. Ctrl+K (or Cmd+K)
//           jumps to it, Enter opens the first match and Escape clears it. It filters on this device only; the username search below finds new people.
// =============================================================================
import { useEffect, useRef } from 'react';
import { setChatFilter } from '../lib/chatfilter.js';
import { useStore } from '../lib/store.js';

export default function ChatFilter() {
  const q = useStore((s) => s.chatfilter.q);
  const box = useRef(null);

  useEffect(() => {
    function onKey(e) {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'k') return;
      e.preventDefault();
      box.current?.focus();
      box.current?.select();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function onKeyDown(e) {
    if (e.key === 'Escape') setChatFilter('');
    if (e.key !== 'Enter') return;
    const first = [...document.querySelectorAll('nav.chats a.chat-item')].find((a) => a.checkVisibility());
    if (!first) return;
    setChatFilter('');
    window.location.hash = first.getAttribute('href');
  }
  return (
    <div className="chat-filter">
      <input
        ref={box}
        type="search"
        value={q}
        onChange={(e) => setChatFilter(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Filter chats or find messages…"
        aria-label="Filter your chats"
        autoComplete="off"
      />
    </div>
  );
}

// File: client/src/sidebar/08-filter.jsx
// End of file
