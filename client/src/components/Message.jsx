// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/Message.jsx
// Purpose : One chat bubble, built from plug-in parts so features never edit this
//           file. THE BODY: plain text is drawn by components/RichText.jsx - React
//           text with safe clickable links and @mentions of chat members, never HTML,
//           so a message can never inject HTML or script. A TYPED message (a file, a
//           voice note, a reply ...) is decoded with lib/payload.js - which validates
//           every field strictly - and drawn by the module in
//           src/plugins/messageBodies that declares that kind; an unknown or invalid
//           payload shows "Unsupported message". A message this device cannot decrypt
//           shows a lock note. The small line under the body shows markers (🔥 burn
//           after read, ⏱ will disappear, "edited") and the time; for the user's OWN
//           messages also delivery state: … sending, ✓ sent, ✓✓ delivered, blue ✓✓
//           read, or "Not sent" with the reason. Components from src/messageExtras
//           (reaction chips, star/pin flags ...) are drawn under the bubble. A ⋯ button
//           opens a menu made of every component in src/messageActions (react, reply,
//           forward, edit, star, pin, report, unsend ...); the menu closes when
//           clicking elsewhere. "Edit" turns the bubble into an inline editor that
//           sends the new text re-encrypted through ctx.edit. Every message element has
//           the id "m-<message id>", which the in-chat search uses to scroll to it.
//           ctx describes the open chat (see components/ChatView.jsx).
// =============================================================================
import { editableText, withEditedText } from '../lib/editable.js';
import { useEffect, useRef, useState } from 'react';
import { decodePayload } from '../lib/payload.js';
import { messageActions, messageExtras, plugins } from '../lib/slots.js';
import RichText from './RichText.jsx';

const BODIES = plugins('messageBodies');
const time = (t) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function Ticks({ status }) {
  if (status === 'sending') return <span className="ticks" title="Sending">…</span>;
  if (status === 'sent') return <span className="ticks" title="Sent">✓</span>;
  if (status === 'delivered') return <span className="ticks" title="Delivered">✓✓</span>;
  if (status === 'read') return <span className="ticks read" title="Read">✓✓</span>;
  return null;
}

function Body({ m, ctx }) {
  if (m.undecryptable) return <em className="muted">🔒 This message cannot be decrypted on this device.</em>;
  const p = decodePayload(m.text);
  if (p.kind === 'text') {
    return (
      <span className="text">
        <RichText text={p.text} ctx={ctx} />
      </span>
    );
  }
  const found = BODIES.find((b) => b.meta.kind === p.kind);
  if (!found) return <em className="muted">Unsupported message. Update the app to see it.</em>;
  return <found.Component p={p} m={m} ctx={ctx} />;
}

function EditBox({ m, ctx, done }) {
  const original = editableText(m.text) ?? '';
  const [text, setText] = useState(original);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function save() {
    setBusy(true);
    setError('');
    try {
      await ctx.edit(m, withEditedText(m.text, text));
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
        <button type="button" onClick={save} disabled={busy || !text.trim() || text.trim() === original}>Save</button>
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
    <div className={`msg ${m.mine ? 'mine' : 'theirs'}${m.burn ? ' burns' : ''}`} id={`m-${m.id}`}>
      <div className={`bubble${status === 'failed' ? ' failed' : ''}`}>
        {editing ? <EditBox m={m} ctx={ctx} done={() => setEditing(false)} /> : <Body m={m} ctx={ctx} />}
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