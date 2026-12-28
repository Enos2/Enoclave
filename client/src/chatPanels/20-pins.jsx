// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/chatPanels/20-pins.jsx
// Purpose : The pinned bar under the chat header: "📌" with the newest pinned
//           message and a count, expanding to the full list on click. Pinned
//           messages arrive from the server as ciphertext and are decrypted on
//           this device through ctx.decrypt (the chat knows which keys apply); a
//           pin that cannot be decrypted shows a lock note, and a pinned file or
//           voice note shows a short label (📎 name, 🎤 Voice message) instead of
//           its raw content. Nothing is drawn when the chat has no pins.
// =============================================================================
import { useEffect, useState } from 'react';
import { previewOf } from '../lib/payload.js';
import { hideSpoilers } from '../lib/spoiler.js';
import { useStore } from '../lib/store.js';

const NONE = [];
const short = (t) => (t.length > 70 ? `${t.slice(0, 70)}…` : t);

export default function Pins({ ctx }) {
  const pins = useStore((s) => s.pins.byChat[ctx.key] ?? NONE);
  const [open, setOpen] = useState(false);
  const [texts, setTexts] = useState({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const next = {};
      for (const p of pins) next[p.messageId] = (await ctx.decrypt(p.message)) ?? null;
      if (!cancelled) setTexts(next);
    })();
    return () => {
      cancelled = true;
    };
  }, [pins, ctx]);

  if (!pins.length) return null;
  const label = (id) => (texts[id] === undefined ? '…' : texts[id] === null ? '🔒 cannot be decrypted' : short(hideSpoilers(previewOf(texts[id]))));

  return (
    <div className="pins-bar">
      <button type="button" className="pins-head" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        📌 <span className="grow">{label(pins[0].messageId)}</span> <span className="muted small">{pins.length} pinned {open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <ul className="pins-list">
          {pins.map((p) => (
            <li key={p.messageId}>{label(p.messageId)}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

// File: client/src/chatPanels/20-pins.jsx
// End of file