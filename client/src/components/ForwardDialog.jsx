// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/ForwardDialog.jsx
// Purpose : The dialog for forwarding a message's text to another chat. It shows
//           what will be sent (shortened), a filter box, and every person the user
//           has a conversation with (message requests are not offered) and every
//           group, each with a Send button; after sending a row shows "✓ Sent" and the
//           dialog stays open so the same text can go to several chats. Failures are
//           explained in the dialog. It is a real modal: role=dialog with a title,
//           focus moves into it, Tab stays inside, Escape or a click on the backdrop
//           closes it, and focus goes back to where it came from. State comes from
//           actions/forward.js.
// =============================================================================
import { useEffect, useRef, useState } from 'react';
import { closeForward, forwardTo } from '../actions/forward.js';
import { useStore } from '../lib/store.js';

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export default function ForwardDialog() {
  const { text, sent, busy, error } = useStore((s) => s.forward);
  const conversations = useStore((s) => s.direct.conversations);
  const requests = useStore((s) => s.requests.list);
  const groups = useStore((s) => s.groups.list);
  const [q, setQ] = useState('');
  const boxRef = useRef(null);
  const firstRef = useRef(null);
  const opener = useRef(document.activeElement);

  useEffect(() => {
    firstRef.current?.focus();
    const returnTo = opener.current;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        closeForward();
        return;
      }
      if (e.key !== 'Tab' || !boxRef.current) return;
      const items = [...boxRef.current.querySelectorAll(FOCUSABLE)].filter((el) => !el.disabled);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      returnTo?.focus?.();
    };
  }, []);

  const pending = new Set(requests.map((r) => r.senderId));
  const term = q.trim().toLowerCase();
  const rows = [
    ...conversations.filter((c) => !pending.has(c.id)).map((c) => ({ kind: 'direct', id: c.id, label: `@${c.username}` })),
    ...groups.map((g) => ({ kind: 'group', id: g.id, label: g.name })),
  ].filter((r) => !term || r.label.toLowerCase().includes(term));

  return (
    <div className="dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && closeForward()}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="forward-title" ref={boxRef}>
        <h2 id="forward-title">Forward message</h2>
        <blockquote className="quote"><span>{text.length > 140 ? `${text.slice(0, 140)}…` : text}</span></blockquote>
        <input ref={firstRef} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a chat…" aria-label="Find a chat" autoComplete="off" />
        <ul className="forward-list">
          {rows.map((r) => {
            const key = `${r.kind}:${r.id}`;
            return (
              <li key={key} className="forward-row">
                <span className="grow">{r.label}</span>
                {sent.includes(key) ? (
                  <span className="ok-note">✓ Sent</span>
                ) : (
                  <button type="button" disabled={Boolean(busy)} onClick={() => forwardTo(r.kind, r.id)}>{busy === key ? 'Sending…' : 'Send'}</button>
                )}
              </li>
            );
          })}
          {rows.length === 0 && <li className="muted small">No chats match.</li>}
        </ul>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="button" className="ghost" onClick={closeForward}>Close</button>
      </div>
    </div>
  );
}

// File: client/src/components/ForwardDialog.jsx
// End of file