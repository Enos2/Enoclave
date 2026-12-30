// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/chattools/GoToDate.jsx
// Purpose : "Go to date": pick a day and jump to its first message, loading older messages
//           as needed (at most 20 pages).
// =============================================================================
import { useState } from 'react';
import { loadOlder } from '../../actions/history.js';
import { firstFrom, mayBeEarlier, startOfDate } from '../../lib/bydate.js';
import { getState } from '../../lib/store.js';

export default function GoToDate({ ctx }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function go(value) {
    if (!value || busy) return;
    const time = startOfDate(value);
    const slice = ctx.kind === 'group' ? 'groups' : 'direct';
    const list = () => getState()[slice].messages[ctx.id] ?? [];
    setBusy(true);
    ctx.setError('');
    try {
      for (let page = 0; page < 20 && getState()[slice].more[ctx.id] && mayBeEarlier(list(), time); page += 1) {
        await loadOlder(ctx.kind, ctx.id);
      }
      await new Promise((resolve) => setTimeout(resolve, 0)); // let the pages be drawn
      const found = firstFrom(list(), time);
      if (!found) ctx.setError('There are no messages on or after that day.');
      else document.getElementById(`m-${found.id}`)?.scrollIntoView({ block: 'start' });
    } catch (err) {
      ctx.setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="go-to-date">
      <button type="button" className="link small" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        📅 Go to date
      </button>
      {open && <input type="date" aria-label="Go to date" disabled={busy} onChange={(e) => go(e.target.value)} />}
    </div>
  );
}

// File: client/src/components/chattools/GoToDate.jsx
// End of file
