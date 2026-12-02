// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/ChatView.jsx
// Purpose : One 1-to-1 conversation. On mount it opens the chat (loads and
//           decrypts the history, syncs receipts - see actions/direct.js) and
//           closes it again on unmount. Shows the header (back link, avatar,
//           name, "typing…" or "End-to-end encrypted", a Security button that
//           reveals the safety-number panel, and Clear chat), an optional error
//           banner, the messages and the composer. Messages whose expiry time has
//           passed (disappearing or burned) are hidden on screen right away; a
//           15-second timer re-checks. The list scrolls to the newest message
//           when messages are added. When the page becomes visible again it sends
//           the pending read receipt and starts burn timers. The composer stays
//           disabled until the history has loaded. Clearing a chat asks for
//           confirmation because it deletes the conversation for BOTH people.
// =============================================================================
import { useEffect, useMemo, useRef, useState } from 'react';
import { clearChat, closeChat, markActiveRead, openChat, unsend } from '../actions/direct.js';
import { navigate } from '../lib/router.js';
import { useStore } from '../lib/store.js';
import Avatar from './Avatar.jsx';
import Composer from './Composer.jsx';
import Message from './Message.jsx';
import Security from './Security.jsx';

function statusOf(m, cursor) {
  if (m.status === 'failed' || m.status === 'sending') return m.status;
  if (cursor && m.createdAt <= cursor) return 'read';
  return m.status === 'delivered' ? 'delivered' : 'sent';
}

export default function ChatView({ peerId }) {
  const peer = useStore((s) => s.direct.peers[peerId]);
  const messages = useStore((s) => s.direct.messages[peerId]);
  const cursor = useStore((s) => s.direct.cursors[peerId] ?? 0);
  const typingUntil = useStore((s) => s.direct.typing[peerId] ?? 0);
  const loadError = useStore((s) => s.direct.loadError);
  const [error, setError] = useState('');
  const [showSecurity, setShowSecurity] = useState(false);
  const [now, setNow] = useState(Date.now());
  const endRef = useRef(null);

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

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [visible.length, peerId]);

  async function onUnsend(id) {
    setError('');
    try {
      await unsend(id);
    } catch (err) {
      setError(err.message);
    }
  }

  async function onClear() {
    if (!window.confirm(`Delete this whole conversation for you AND @${peer?.username ?? 'them'}? This cannot be undone.`)) return;
    setError('');
    try {
      await clearChat(peerId);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="chat">
      <header className="chat-head">
        <a className="back" href="#/" aria-label="Back to chats">←</a>
        <Avatar name={peer?.username ?? '?'} />
        <div className="grow">
          <strong>{peer ? `@${peer.username}` : '…'}</strong>
          <div className="muted small">{typingUntil > Date.now() ? 'typing…' : 'End-to-end encrypted'}</div>
        </div>
        <button type="button" className="ghost" onClick={() => setShowSecurity((v) => !v)}>🔒 Security</button>
        <button type="button" className="ghost" onClick={onClear}>Clear</button>
      </header>

      {showSecurity && peer && <Security peerId={peerId} />}
      {(error || loadError) && <div className="banner error" role="alert">{error || loadError}</div>}

      <div className="messages">
        {messages === undefined && !loadError && <p className="muted center">Loading…</p>}
        {messages !== undefined && visible.length === 0 && <p className="muted center">No messages yet. Say hello.</p>}
        {visible.map((m) => (
          <Message key={m.id} m={m} status={m.mine ? statusOf(m, cursor) : null} onUnsend={() => onUnsend(m.id)} />
        ))}
        <div ref={endRef} />
      </div>

      <Composer peerId={peerId} disabled={messages === undefined} onError={setError} />
    </section>
  );
}

// File: client/src/components/ChatView.jsx
// End of file