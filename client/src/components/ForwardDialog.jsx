// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/ForwardDialog.jsx
// Purpose : The dialog for forwarding a message's text to another chat. It shows
//           what will be sent (shortened), a search box and, as rows with a Send
//           button, the people the user already chats with (message requests are not
//           offered), the user's contacts and every group. Typing in the box filters
//           those rows AND, after a short pause, searches for a username (a person who
//           hid from search is found by their exact username), so text can be forwarded
//           to anyone, including someone the user has never written to; the server's
//           rules still apply to the new message (the person may not accept messages
//           from strangers). After sending, a row shows "✓ Sent" and the dialog stays
//           open so the same text can go to several chats. Failures are explained in the
//           dialog. It is a real modal: role=dialog with a title, focus moves into it,
//           Tab stays inside, Escape or a click on the backdrop closes it, and focus goes
//           back to where it came from. State comes from actions/forward.js.
// =============================================================================
import { useEffect, useRef, useState } from 'react';
import { closeForward, forwardTo } from '../actions/forward.js';
import { api } from '../lib/api.js';
import { useStore } from '../lib/store.js';

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export default function ForwardDialog() {
  const { text, sent, busy, error } = useStore((s) => s.forward);
  const conversations = useStore((s) => s.direct.conversations);
  const requests = useStore((s) => s.requests.list);
  const contacts = useStore((s) => s.contacts.list);
  const groups = useStore((s) => s.groups.list);
  const meId = useStore((s) => s.me?.id);
  const [q, setQ] = useState('');
  const [found, setFound] = useState([]);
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

  const term = q.trim().toLowerCase().replace(/^@/, '');
  useEffect(() => {
    if (!/^[a-z0-9_]{2,24}$/.test(term)) {
      setFound([]);
      return undefined;
    }
    let cancelled = false;
    const timer = setTimeout(() => {
      api.users
        .search(term)
        .then(({ users }) => {
          if (!cancelled) setFound(users.filter((u) => u.id !== meId));
        })
        .catch(() => {
          if (!cancelled) setFound([]);
        });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [term, meId]);

  const pending = new Set(requests.map((r) => r.senderId));
  const rows = new Map();
  const add = (row) => {
    const key = `${row.kind}:${row.id}`;
    if (!rows.has(key)) rows.set(key, { ...row, key });
  };
  for (const c of conversations) if (!pending.has(c.id)) add({ kind: 'direct', id: c.id, label: `@${c.username}` });
  for (const c of contacts) add({ kind: 'direct', id: c.id, label: `@${c.username}` });
  for (const g of groups) add({ kind: 'group', id: g.id, label: g.name });
  const shown = [...rows.values()].filter((r) => !term || r.label.toLowerCase().includes(term));
  for (const u of found) if (!rows.has(`direct:${u.id}`)) shown.push({ kind: 'direct', id: u.id, label: `@${u.username}`, key: `direct:${u.id}` });

  return (
    <div className="dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && closeForward()}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="forward-title" ref={boxRef}>
        <h2 id="forward-title">Forward message</h2>
        <blockquote className="quote"><span>{text.length > 140 ? `${text.slice(0, 140)}…` : text}</span></blockquote>
        <input ref={firstRef} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a chat or a username…" aria-label="Find a chat" autoComplete="off" />
        <ul className="forward-list">
          {shown.map((r) => (
            <li key={r.key} className="forward-row">
              <span className="grow">{r.label}</span>
              {sent.includes(r.key) ? (
                <span className="ok-note">✓ Sent</span>
              ) : (
                <button type="button" disabled={Boolean(busy)} onClick={() => forwardTo(r.kind, r.id)}>{busy === r.key ? 'Sending…' : 'Send'}</button>
              )}
            </li>
          ))}
          {shown.length === 0 && <li className="muted small">No chats match. Type a username to search for a person.</li>}
        </ul>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="button" className="ghost" onClick={closeForward}>Close</button>
      </div>
    </div>
  );
}

// File: client/src/components/ForwardDialog.jsx
// End of file