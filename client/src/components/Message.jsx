// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/Message.jsx
// Purpose : One chat bubble. The text is rendered as plain text (React escapes
//           it and line breaks are kept), so a message can never inject HTML or
//           script. A message this device cannot decrypt (for example sent while
//           another device held the key) shows a lock note instead of garbage.
//           The small line under the text shows markers - 🔥 burn-after-read, ⏱
//           it will disappear, "edited" - and the time. For the user's OWN
//           messages it also shows delivery state: … sending, ✓ sent, ✓✓
//           delivered, blue ✓✓ read, or "Not sent" with the server's reason
//           when it failed; own messages have an Unsend button, which removes the
//           message for BOTH people.
// =============================================================================
const time = (t) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function Ticks({ status }) {
  if (status === 'sending') return <span className="ticks" title="Sending">…</span>;
  if (status === 'sent') return <span className="ticks" title="Sent">✓</span>;
  if (status === 'delivered') return <span className="ticks" title="Delivered">✓✓</span>;
  if (status === 'read') return <span className="ticks read" title="Read">✓✓</span>;
  return null;
}

export default function Message({ m, status, onUnsend }) {
  return (
    <div className={`msg ${m.mine ? 'mine' : 'theirs'}`}>
      <div className={`bubble${status === 'failed' ? ' failed' : ''}`}>
        {m.undecryptable ? <em className="muted">🔒 This message cannot be decrypted on this device.</em> : <span className="text">{m.text}</span>}
        <span className="meta">
          {m.burn ? '🔥 ' : ''}
          {m.expiresAt ? '⏱ ' : ''}
          {m.editedAt ? 'edited · ' : ''}
          {time(m.createdAt)}
          {m.mine && <Ticks status={status} />}
        </span>
      </div>
      {status === 'failed' && <div className="error small">Not sent: {m.error}</div>}
      {m.mine && status !== 'sending' && (
        <button type="button" className="link small unsend" onClick={onUnsend}>
          Unsend
        </button>
      )}
    </div>
  );
}

// File: client/src/components/Message.jsx
// End of file