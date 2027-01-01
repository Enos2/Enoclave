// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/09-allsearch.jsx
// Purpose : Shows, under "Filter your chats", the messages that contain what was typed there,
//           from the chats opened since signing in. Nothing leaves this device. Choosing a
//           result opens the chat at that message.
// =============================================================================
import { searchChats } from '../lib/allsearch.js';
import { setChatFilter } from '../lib/chatfilter.js';
import { useStore } from '../lib/store.js';

export default function AllSearch() {
  const q = useStore((s) => s.chatfilter.q); // one box filters names and finds messages
  const direct = useStore((s) => s.direct);
  const groups = useStore((s) => s.groups);

  const chats = q.trim().length < 2 ? [] : [
    ...Object.entries(direct.messages).map(([id, messages]) => ({ kind: 'chat', id, messages, name: direct.peers[id]?.username ?? 'Chat' })),
    ...Object.entries(groups.messages).map(([id, messages]) => ({ kind: 'group', id, messages, name: groups.details[id]?.name ?? 'Group' })),
  ];
  const results = searchChats(chats, q);

  function open(r) {
    setChatFilter('');
    window.location.hash = `#/${r.kind}/${r.chatId}`;
    let tries = 20; // the chat may still be loading
    const find = () => {
      const el = document.getElementById(`m-${r.id}`);
      if (el) el.scrollIntoView({ block: 'center' });
      else if ((tries -= 1) > 0) setTimeout(find, 250);
    };
    find();
  }

  if (q.trim().length < 2) return null;
  return (
    <div className="all-search">
      <p className="muted small">{results.length ? 'In messages' : 'Nothing found in the chats opened since you signed in.'}</p>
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
    </div>
  );
}

// File: client/src/sidebar/09-allsearch.jsx
// End of file
