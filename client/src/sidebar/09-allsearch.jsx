// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/09-allsearch.jsx
// Purpose : "Search all chats": finds words in the chats opened since signing in, on this
//           device. Choosing a result opens the chat at that message.
// =============================================================================
import { useState } from 'react';
import { searchChats } from '../lib/allsearch.js';
import { useStore } from '../lib/store.js';

export default function AllSearch() {
  const [q, setQ] = useState('');
  const direct = useStore((s) => s.direct);
  const groups = useStore((s) => s.groups);

  const chats = q.trim().length < 2 ? [] : [
    ...Object.entries(direct.messages).map(([id, messages]) => ({ kind: 'chat', id, messages, name: direct.peers[id]?.username ?? 'Chat' })),
    ...Object.entries(groups.messages).map(([id, messages]) => ({ kind: 'group', id, messages, name: groups.details[id]?.name ?? 'Group' })),
  ];
  const results = searchChats(chats, q);

  function open(r) {
    setQ('');
    window.location.hash = `#/${r.kind}/${r.chatId}`;
    let tries = 20; // the chat may still be loading
    const find = () => {
      const el = document.getElementById(`m-${r.id}`);
      if (el) el.scrollIntoView({ block: 'center' });
      else if ((tries -= 1) > 0) setTimeout(find, 250);
    };
    find();
  }

  return (
    <div className="all-search">
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search all chats…" aria-label="Search all chats" autoComplete="off" />
      {q.trim().length >= 2 && (
        <>
          <p className="muted small">Only chats opened since you signed in are searched.</p>
          <ul>
            {results.map((r) => (
              <li key={`${r.chatId}-${r.id}`}>
                <button type="button" className="search-hit all-hit" onClick={() => open(r)}>
                  <span className="muted small">{r.chatName} · {r.who}</span>
                  <span>{r.before}<mark>{r.hit}</mark>{r.after}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

// File: client/src/sidebar/09-allsearch.jsx
// End of file
