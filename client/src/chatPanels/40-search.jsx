// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/chatPanels/40-search.jsx
// Purpose : "🔍 Search in this chat" under the header of every chat (a chatPanels
//           plug-in, direct and group). It expands to a search box; every match shows
//           who wrote it, the time and the text around the match with the hit marked,
//           newest first (up to 30); clicking a match scrolls to that message and
//           flashes it. The search runs ON THIS DEVICE over the decrypted messages that
//           are on screen (the most recent 100; "Search older messages too" loads up to
//           2000 more), because the server only holds
//           ciphertext and cannot search it - the panel says so. Messages that have
//           disappeared are no longer on screen and are not found.
// =============================================================================
import { useEffect, useMemo, useRef, useState } from 'react';
import { loadOlder } from '../actions/history.js';
import { searchMessages } from '../lib/search.js';
import { hideSpoilers } from '../lib/spoiler.js';
import { getState, useStore } from '../lib/store.js';

const MAX_PAGES = 20; // at most 2000 older messages per press

export default function ChatSearch({ ctx }) {
  const messages = useStore((s) => (ctx.kind === 'group' ? s.groups.messages[ctx.id] : s.direct.messages[ctx.id]));
  const peerName = useStore((s) => s.direct.peers[ctx.id]?.username);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const slice = ctx.kind === 'group' ? 'groups' : 'direct';
  const more = useStore((s) => s[slice].more[ctx.id]);
  const wanted = useRef(true);

  useEffect(() => {
    wanted.current = true;
    return () => {
      wanted.current = false; // leaving the chat stops the loading
    };
  }, []);

  async function searchOlder() {
    setBusy(true);
    try {
      for (let page = 0; page < MAX_PAGES && wanted.current && getState()[slice].more[ctx.id]; page += 1) {
        await loadOlder(ctx.kind, ctx.id);
      }
    } catch (err) {
      ctx.setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const results = useMemo(
    () =>
      open
        ? searchMessages((messages ?? []).map((m) => ({ ...m, text: hideSpoilers(m.text) })), q, { nameOf: (m) => (m.mine ? 'You' : ctx.kind === 'group' ? m.fromName ?? 'Former member' : peerName ?? 'Them') })
        : [],
    [open, messages, q, ctx.kind, peerName]
  );

  function jump(id) {
    const el = document.getElementById(`m-${id}`);
    if (!el) return;
    el.scrollIntoView({ block: 'center' });
    el.classList.add('flash');
    setTimeout(() => el.classList.remove('flash'), 1600);
  }

  return (
    <div className="chat-search">
      <button type="button" className="link small" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        🔍 Search in this chat
      </button>
      {open && (
        <div className="search-body">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search messages…" aria-label="Search messages" autoComplete="off" autoFocus />
          <p className="muted small">Searches the messages on this screen, on this device: the server cannot search encrypted messages.</p>
          {more && (
            <button type="button" className="link small" onClick={searchOlder} disabled={busy}>
              {busy ? 'Loading older messages…' : 'Search older messages too'}
            </button>
          )}
          {q.trim().length >= 2 && results.length === 0 && <p className="muted small">No match.</p>}
          <ul className="search-hits">
            {results.map((r) => (
              <li key={r.id}>
                <button type="button" className="search-hit" onClick={() => jump(r.id)}>
                  <span className="muted small">{r.who} · {new Date(r.at).toLocaleString()}</span>
                  <span>
                    {r.before}
                    <mark>{r.hit}</mark>
                    {r.after}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// File: client/src/chatPanels/40-search.jsx
// End of file