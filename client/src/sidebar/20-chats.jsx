// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/20-chats.jsx
// Purpose : The list of 1-to-1 conversations. Order: PINNED chats first (📌), then
//           the rest in the server's order (newest message first, kept up to date as
//           messages arrive); ARCHIVED chats leave the list and are gathered under a
//           collapsible "Archived (n)" heading at the bottom, which shows how many
//           messages arrived in them. Each row is a plain link to "#/chat/<id>", so
//           the browser's back button works; it shows the person's avatar and name, a
//           green dot when they are online (only mutual contacts share online status),
//           🔕 for a muted chat, and a badge with the number of messages that arrived
//           since the page loaded while that chat was not open (grey for a muted
//           chat; the server does not track unread counts). The open chat is
//           highlighted. People whose messages are still MESSAGE REQUESTS are not
//           listed here (they appear in the "Message requests" section) until you
//           accept them. An empty list shows a hint.
// =============================================================================
import '../actions/chatprefs.js';
import { nameMatches } from '../lib/chatfilter.js';
import '../actions/drafts.js';
import Avatar from '../components/Avatar.jsx';
import { isMuted, prefKey, splitChats } from '../lib/chatprefs.js';
import { usePath } from '../lib/router.js';
import { useStore } from '../lib/store.js';

function Row({ chat, path, unread, presence, pref }) {
  const draft = useStore((s) => s.drafts.byChat[`direct:${chat.id}`]);
  const q = useStore((s) => s.chatfilter.q);
  const muted = isMuted(pref);
  if (!nameMatches(chat.username, q)) return null;
  return (
    <a href={`#/chat/${chat.id}`} className={`chat-item${path === `/chat/${chat.id}` ? ' active' : ''}`}>
      <Avatar name={chat.username} />
      <span className="grow">@{chat.username}</span>
      {draft?.trim() && path !== `/chat/${chat.id}` && <span className="draft-mark">Draft</span>}
      {pref?.pinned && <span title="Pinned" aria-label="Pinned">📌</span>}
      {muted && <span title="Muted" aria-label="Muted">🔕</span>}
      {presence?.online && <span className="dot" title="Online" />}
      {unread > 0 && <span className={`badge${muted ? ' muted-badge' : ''}`}>{unread}</span>}
    </a>
  );
}

export default function Chats() {
  const conversations = useStore((s) => s.direct.conversations);
  const unread = useStore((s) => s.direct.unread);
  const requests = useStore((s) => s.requests.list);
  const presence = useStore((s) => s.presence.byUser);
  const prefs = useStore((s) => s.chatprefs.byKey);
  const path = usePath();

  const pending = new Set(requests.map((r) => r.senderId));
  const { active, archived } = splitChats(conversations.filter((c) => !pending.has(c.id)), prefs, 'direct');
  const archivedUnread = archived.reduce((sum, c) => sum + (unread[c.id] ?? 0), 0);

  if (!active.length && !archived.length) return <p className="muted small chats-empty">No chats yet. Search for a username above.</p>;
  const row = (c) => <Row key={c.id} chat={c} path={path} unread={unread[c.id] ?? 0} presence={presence[c.id]} pref={prefs[prefKey('direct', c.id)]} />;
  return (
    <>
      <nav className="chats" aria-label="Chats">{active.map(row)}</nav>
      {archived.length > 0 && (
        <details className="archived">
          <summary>Archived ({archived.length}){archivedUnread > 0 ? ` · ${archivedUnread} new` : ''}</summary>
          <nav className="chats" aria-label="Archived chats">{archived.map(row)}</nav>
        </details>
      )}
    </>
  );
}

// File: client/src/sidebar/20-chats.jsx
// End of file