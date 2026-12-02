// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/15-requests.jsx
// Purpose : The "Message requests" section of the sidebar: people you do not
//           know who wrote to you while your privacy setting is "requests". Each
//           row opens the chat (where a banner offers Accept, Decline or Block)
//           and shows how many messages are waiting. The section is hidden when
//           there are no requests; accepted people move to the normal chat list.
// =============================================================================
import Avatar from '../components/Avatar.jsx';
import { useStore } from '../lib/store.js';

export default function Requests() {
  const list = useStore((s) => s.requests.list);
  if (!list.length) return null;
  return (
    <section className="requests" aria-label="Message requests">
      <h3>Message requests ({list.length})</h3>
      <nav className="chats">
        {list.map((r) => (
          <a key={r.senderId} href={`#/chat/${r.senderId}`} className="chat-item">
            <Avatar name={r.username} />
            <span className="grow">@{r.username}</span>
            <span className="badge">{r.messageCount}</span>
          </a>
        ))}
      </nav>
    </section>
  );
}

// File: client/src/sidebar/15-requests.jsx
// End of file