// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/chatPanels/45-older.jsx
// Purpose : "Load older messages" under the chat header, shown only while the server may hold
//           more than what is on screen.
// =============================================================================
import { useState } from 'react';
import { loadOlder } from '../actions/history.js';
import { useStore } from '../lib/store.js';

export default function OlderMessages({ ctx }) {
  const more = useStore((s) => (ctx.kind === 'group' ? s.groups.more[ctx.id] : s.direct.more[ctx.id]));
  const [busy, setBusy] = useState(false);
  if (!more) return null;

  async function load() {
    setBusy(true);
    try {
      await loadOlder(ctx.kind, ctx.id);
    } catch (err) {
      ctx.setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="older-messages">
      <button type="button" className="link small" onClick={load} disabled={busy}>
        {busy ? 'Loading…' : '↑ Load older messages'}
      </button>
    </div>
  );
}

// File: client/src/chatPanels/45-older.jsx
// End of file
