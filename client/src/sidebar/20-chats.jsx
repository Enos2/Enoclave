// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/20-chats.jsx
// Purpose : The list of 1-to-1 conversations, newest first (the server's
//           order, kept up to date as messages arrive). Each row is a plain link
//           to "#/chat/<id>", so the browser's back button works, shows the
//           person's avatar and name and a badge with the number of messages
//           that arrived since the page loaded while that chat was not open
//           (the server does not track unread counts), and highlights the open
//           chat. An empty list shows a hint instead.
// =============================================================================
import Avatar from '../components/Avatar.jsx';
import { usePath } from '../lib/router.js';
import { useStore } from '../lib/store.js';

export default function Chats() {
  const conversations = useStore((s) => s.direct.conversations);
  const unread = useStore((s) => s.direct.unread);
  const path = usePath();

  if (!conversations.length) {
    return <p className="muted small chats-empty">No chats yet. Search for a username above.</p>;
  }
  return (
    <nav className="chats" aria-label="Chats">
      {conversations.map((c) => (
        <a key={c.id} href={`#/chat/${c.id}`} className={`chat-item${path === `/chat/${c.id}` ? ' active' : ''}`}>
          <Avatar name={c.username} />
          <span className="grow">@{c.username}</span>
          {unread[c.id] > 0 && <span className="badge">{unread[c.id]}</span>}
        </a>
      ))}
    </nav>
  );
}

// File: client/src/sidebar/20-chats.jsx
// End of file