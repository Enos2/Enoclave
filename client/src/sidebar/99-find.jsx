// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/99-find.jsx
// Purpose : Ctrl+F (or Cmd+F) in an open chat opens its search instead of the browser's.
//           Elsewhere the browser's own search works as usual. It draws nothing.
// =============================================================================
import { useEffect } from 'react';

export default function FindShortcut() {
  useEffect(() => {
    function onKey(e) {
      if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== 'f') return;
      const button = document.querySelector('.chat-search > button');
      if (!button) return;
      e.preventDefault();
      const box = () => document.querySelector('[aria-label="Search messages"]');
      if (!box()) button.click();
      setTimeout(() => box()?.focus(), 0);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return null;
}

// File: client/src/sidebar/99-find.jsx
// End of file
