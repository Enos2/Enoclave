// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/Message.jsx
// Purpose : One chat bubble, now built from plug-in parts so features never
//           edit this file again. The text is rendered as plain text (React
//           escapes it and line breaks are kept), so a message can never inject
//           HTML or script; a message this device cannot decrypt shows a lock
//           note. The small line under the text shows markers (🔥 burn after
//           read, ⏱ will disappear, "edited") and the time; for the user's OWN
//           messages also the delivery state: … sending, ✓ sent, ✓✓ delivered,
//           blue ✓✓ read, or "Not sent" with the server's reason. Components
//           from src/messageExtras (reaction chips, star/pin flags ...) are
//           drawn under the bubble. A ⋯ button opens a menu made of every
//           component in src/messageActions (react, edit, star, pin, unsend ...);
//           the menu closes when clicking elsewhere. "Edit" turns the bubble
//           into an inline editor that sends the new text re-encrypted through
//           ctx.edit. ctx describes the open chat (see components/ChatView.jsx);
//           tools gives actions the way to close the menu or start editing.
// =============================================================================
import { useEffect, useRef, useState } from 'react';
import { messageActions, messageExtras } from '../lib/slots.js';

const time = (t) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function Ticks({ status }) {
  if (status === 'sending') return <span className="ticks" title="Sending">…</span>;
  if (status === 'sent') return <span className="ticks" title="Sent">✓</span>;
  if (status === 'delivered') return <span className="ticks" title="Delivered">✓✓</span>;
  if (status === 'read') return <span className="ticks read" title="Read">✓✓</span>;
  return null;
}

function EditBox({ m, ctx, done }) {
  const [text, setText] = useState(m.text);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function save() {
    setBusy(true);
    setError('');
    try {
      await ctx.edit(m, text);
      done();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="edit-box">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={3000}
        rows={Math.min(6, Math.max(1, text.split('\n').length))}
        aria-label="Edit message"
        autoFocus
        disabled={busy}
      />
      <div className="row">
        <button type="button" onClick={save} disabled={busy || !text.trim() || text.trim() === m.text}>Save</button>
        <button type="button" className="ghost" onClick={done} disabled={busy}>Cancel</button>
      </div>
      {error && <p className="error small">{error}</p>}
    </div>
  );
}

export default function Message({ m, status, ctx }) {
  const [menu, setMenu] = useState(false);
  const [editing, setEditing] = useState(false);
  const toolsRef = useRef(null);

  useEffect(() => {
    if (!menu) return undefined;
    const onDown = (e) => {
      if (!toolsRef.current?.contains(e.target)) setMenu(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [menu]);

  const tools = {
    close: () => setMenu(false),
    beginEdit: () => {
      setMenu(false);
      setEditing(true);
    },
  };
  const canAct = status !== 'sending' && status !== 'failed' && !m.id.startsWith('local:');

  return (
    <div className={`msg ${m.mine ? 'mine' : 'theirs'}`}>
      <div className={`bubble${status === 'failed' ? ' failed' : ''}`}>
        {editing ? (
          <EditBox m={m} ctx={ctx} done={() => setEditing(false)} />
        ) : m.undecryptable ? (
          <em className="muted">🔒 This message cannot be decrypted on this device.</em>
        ) : (
          <span className="text">{m.text}</span>
        )}
        <span className="meta">
          {m.burn ? '🔥 ' : ''}
          {m.expiresAt ? '⏱ ' : ''}
          {m.editedAt ? 'edited · ' : ''}
          {time(m.createdAt)}
          {m.mine && <Ticks status={status} />}
        </span>
      </div>

      {messageExtras.map(({ id, Component }) => (
        <Component key={id} m={m} ctx={ctx} />
      ))}
      {status === 'failed' && <div className="error small">Not sent: {m.error}</div>}

      {canAct && (
        <div className="msg-tools" ref={toolsRef}>
          <button type="button" className="ghost tiny" onClick={() => setMenu((v) => !v)} aria-label="Message actions" aria-expanded={menu}>
            ⋯
          </button>
          {menu && (
            <div className="popover" role="menu">
              {messageActions.map(({ id, Component }) => (
                <Component key={id} m={m} ctx={ctx} tools={tools} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// File: client/src/components/Message.jsx
// End of file