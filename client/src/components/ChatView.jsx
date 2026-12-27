// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/ChatView.jsx
// Purpose : One 1-to-1 conversation. On mount it opens the chat (loads and
//           decrypts the history, syncs receipts - see actions/direct.js) and
//           closes it on unmount. It builds the chat context "ctx" that all
//           plug-ins receive (kind, id, key, ready, edit, unsend, decrypt,
//           messageIds, setError). The header shows the back link, avatar, name,
//           a status line ("typing…", "online", "online · focusing/away" - online
//           status is only visible between mutual contacts - or "End-to-end
//           encrypted"), the Security button (safety-number panel) and a ⋯ menu
//           with: add to / remove from contacts, block / unblock, clear chat
//           (deletes the conversation for BOTH people, after a confirmation).
//           Below the header come the chat panels from src/chatPanels (message
//           request banner, pinned bar, data loaders ...), the optional error
//           banner, the messages and the composer. Messages whose expiry time
//           has passed are hidden at once (a 15-second timer re-checks). When
//           the page becomes visible again the pending read receipt is sent. The
//           composer is disabled until the history has loaded and while the
//           person is blocked.
// =============================================================================
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { clearChat, closeChat, markActiveRead, openChat } from '../actions/direct.js';
import { directContext } from '../actions/message-extras.js';
import { addContact, blockUser, removeContact, unblockUser } from '../actions/social.js';
import { navigate } from '../lib/router.js';
import { chatPanels } from '../lib/slots.js';
import { useStore } from '../lib/store.js';
import { useStickyScroll } from '../lib/stickyscroll.js';
import Avatar from './Avatar.jsx';
import Composer from './Composer.jsx';
import DayDivider from './DayDivider.jsx';
import Message from './Message.jsx';
import Security from './Security.jsx';

function statusOf(m, cursor) {
  if (m.status === 'failed' || m.status === 'sending') return m.status;
  if (cursor && m.createdAt <= cursor) return 'read';
  return m.status === 'delivered' ? 'delivered' : 'sent';
}

function subtitle(typing, presence) {
  if (typing) return 'typing…';
  if (presence?.online) return presence.status === 'focus' ? 'online · focusing' : presence.status === 'away' ? 'online · away' : 'online';
  return 'End-to-end encrypted';
}

export default function ChatView({ peerId }) {
  const peer = useStore((s) => s.direct.peers[peerId]);
  const messages = useStore((s) => s.direct.messages[peerId]);
  const cursor = useStore((s) => s.direct.cursors[peerId] ?? 0);
  const typingUntil = useStore((s) => s.direct.typing[peerId] ?? 0);
  const loadError = useStore((s) => s.direct.loadError);
  const presence = useStore((s) => s.presence.byUser[peerId]);
  const isContact = useStore((s) => s.contacts.list.some((c) => c.id === peerId));
  const isBlocked = useStore((s) => s.contacts.blocks.some((b) => b.id === peerId));
  const [error, setError] = useState('');
  const [showSecurity, setShowSecurity] = useState(false);
  const [now, setNow] = useState(Date.now());
  const menuRef = useRef(null);

  const ready = messages !== undefined;
  const ctx = useMemo(() => ({ ...directContext(peerId, setError), ready }), [peerId, ready]);
  const name = peer?.username ?? 'them';

  useEffect(() => {
    openChat(peerId);
    return () => closeChat(peerId);
  }, [peerId]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') markActiveRead();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  const visible = useMemo(() => (messages ?? []).filter((m) => !m.expiresAt || m.expiresAt > now), [messages, now]);

  const { listRef, onScroll, unseen, away, jump } = useStickyScroll(visible[visible.length - 1]);

  const run = (fn, confirmText) => async () => {
    if (menuRef.current) menuRef.current.open = false;
    if (confirmText && !window.confirm(confirmText)) return;
    setError('');
    try {
      await fn();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="chat">
      <header className="chat-head">
        <a className="back" href="#/" aria-label="Back to chats">←</a>
        <Avatar name={peer?.username ?? '?'} />
        <div className="grow">
          <strong>{peer ? `@${peer.username}` : '…'}</strong>
          <div className="muted small">{subtitle(typingUntil > Date.now(), presence)}</div>
        </div>
        <button type="button" className="ghost" onClick={() => setShowSecurity((v) => !v)}>🔒 Security</button>
        <details className="menu" ref={menuRef}>
          <summary aria-label="Chat menu">⋯</summary>
          <div className="menu-list">
            {isContact ? (
              <button type="button" onClick={run(() => removeContact(peerId))}>Remove from contacts</button>
            ) : (
              !isBlocked && <button type="button" onClick={run(() => addContact(peerId))}>Add to contacts</button>
            )}
            {isBlocked ? (
              <button type="button" onClick={run(() => unblockUser(peerId))}>Unblock @{name}</button>
            ) : (
              <button type="button" className="danger" onClick={run(() => blockUser(peerId), `Block @${name}? They will not be able to message or call you, and they will not be told.`)}>
                Block @{name}
              </button>
            )}
            <button
              type="button"
              className="danger"
              onClick={run(async () => {
                await clearChat(peerId);
                navigate('/');
              }, `Delete this whole conversation for you AND @${name}? This cannot be undone.`)}
            >
              Clear chat
            </button>
          </div>
        </details>
      </header>

      {showSecurity && peer && <Security peerId={peerId} />}
      {chatPanels.map(({ id, Component }) => (
        <Component key={id} ctx={ctx} />
      ))}
      {(error || loadError) && <div className="banner error" role="alert">{error || loadError}</div>}

      <div className="messages" ref={listRef} onScroll={onScroll}>
        {messages === undefined && !loadError && <p className="muted center">Loading…</p>}
        {messages !== undefined && visible.length === 0 && <p className="muted center">No messages yet. Say hello.</p>}
        {visible.map((m, i) => (
          <Fragment key={m.id}>
            <DayDivider previous={visible[i - 1]} message={m} />
            <Message m={m} status={m.mine ? statusOf(m, cursor) : null} ctx={ctx} />
          </Fragment>
        ))}
      </div>
      {(unseen || away) && (
        <button type="button" className="new-messages" onClick={jump}>{unseen ? '↓ New messages' : '↓ Latest'}</button>
      )}

      {isBlocked && <div className="banner">You blocked @{name}. Unblock them from the menu to send messages.</div>}
      <Composer peerId={peerId} disabled={!ready || isBlocked} onError={setError} />
    </section>
  );
}

// File: client/src/components/ChatView.jsx
// End of file