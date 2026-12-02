// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/messageExtras/10-reactions.jsx
// Purpose : The reaction chips under a bubble: one chip per reaction used, with
//           its count; the chip of the user's own reaction is highlighted, and
//           clicking a chip toggles the user's reaction (the same as the menu).
//           Nothing is drawn when a message has no reactions. Errors go to the
//           chat's error banner.
// =============================================================================
import { REACTIONS, react } from '../actions/message-extras.js';
import { useStore } from '../lib/store.js';

export default function Reactions({ m, ctx }) {
  const list = useStore((s) => s.reactions.byMessage[m.id]);
  const meId = useStore((s) => s.me?.id);
  if (!list?.length) return null;

  const counts = {};
  for (const r of list) counts[r.reaction] = (counts[r.reaction] ?? 0) + 1;
  const mine = list.find((r) => r.userId === meId)?.reaction;

  async function toggle(key) {
    try {
      await react(ctx, m, mine === key ? null : key);
    } catch (err) {
      ctx.setError(err.message);
    }
  }

  return (
    <div className="reaction-row">
      {Object.entries(counts).map(([key, n]) => (
        <button key={key} type="button" className={`chip${mine === key ? ' on' : ''}`} onClick={() => toggle(key)}>
          {REACTIONS[key] ?? '?'} {n}
        </button>
      ))}
    </div>
  );
}

// File: client/src/messageExtras/10-reactions.jsx
// End of file