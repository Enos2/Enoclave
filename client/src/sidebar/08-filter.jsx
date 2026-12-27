// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/08-filter.jsx
// Purpose : A box that narrows the chat and group lists to the names that match. Escape clears
//           it. It filters on this device only; the username search below finds new people.
// =============================================================================
import { setChatFilter } from '../lib/chatfilter.js';
import { useStore } from '../lib/store.js';

export default function ChatFilter() {
  const q = useStore((s) => s.chatfilter.q);
  return (
    <div className="chat-filter">
      <input
        type="search"
        value={q}
        onChange={(e) => setChatFilter(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && setChatFilter('')}
        placeholder="Filter your chats…"
        aria-label="Filter your chats"
        autoComplete="off"
      />
    </div>
  );
}

// File: client/src/sidebar/08-filter.jsx
// End of file
