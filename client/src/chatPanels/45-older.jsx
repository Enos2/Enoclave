// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/chatPanels/45-older.jsx
// Purpose : "Load older messages" under the chat header, shown only while the server may hold
//           more than what is on screen. It also reloads older messages that a reconnect
//           took off the screen.
// =============================================================================
import { useEffect, useRef, useState } from 'react';
import { loadOlder } from '../actions/history.js';
import { PAGE_SIZE } from '../lib/merge.js';
import { getState, useStore } from '../lib/store.js';

const NONE = [];

export default function OlderMessages({ ctx }) {
  const more = useStore((s) => (ctx.kind === 'group' ? s.groups.more[ctx.id] : s.direct.more[ctx.id]));
  const [busy, setBusy] = useState(false);
  const slice = ctx.kind === 'group' ? 'groups' : 'direct';
  const list = useStore((s) => s[slice].messages[ctx.id]) ?? NONE;
  const reach = useRef(null); // time of the oldest message the reader has loaded

  // A reload (after a reconnect) keeps only the latest page: fetch back what was
  // on screen from the server, so anything deleted meanwhile stays deleted.
  useEffect(() => {
    const sent = list.filter((m) => !m.id.startsWith('local:'));
    if (sent.length > PAGE_SIZE) reach.current = sent[0].createdAt;
    else if (more && reach.current && sent[0]?.createdAt > reach.current) restore(reach.current);
  }, [list, more]);

  async function restore(until) {
    reach.current = null;
    const oldest = () => getState()[slice].messages[ctx.id]?.find((m) => !m.id.startsWith('local:'))?.createdAt;
    try {
      for (let page = 0; page < 20 && getState()[slice].more[ctx.id] && oldest() > until; page += 1) {
        await loadOlder(ctx.kind, ctx.id);
      }
    } catch (err) {
      ctx.setError(err.message);
    }
  }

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
