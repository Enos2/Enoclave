// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/messageExtras/20-flags.jsx
// Purpose : A small line under a bubble that tells the user when the message is
//           pinned (shared by the whole chat) and/or starred (private to the
//           user). Nothing is drawn for ordinary messages.
// =============================================================================
import { useStore } from '../lib/store.js';

const NONE = [];

export default function Flags({ m, ctx }) {
  const starred = useStore((s) => Boolean(s.stars.ids[m.id]));
  const pinned = useStore((s) => (s.pins.byChat[ctx.key] ?? NONE).some((p) => p.messageId === m.id));
  if (!starred && !pinned) return null;
  return (
    <div className="flag-row">
      {pinned && <span>📌 Pinned</span>}
      {starred && <span>⭐ Starred</span>}
    </div>
  );
}

// File: client/src/messageExtras/20-flags.jsx
// End of file