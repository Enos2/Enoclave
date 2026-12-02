// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/messageActions/10-react.jsx
// Purpose : The reaction row at the top of a message's ⋯ menu: eight fixed
//           reactions (👍 ❤️ 😂 😮 😢 🙏 🔥 👎). The user's current reaction is
//           highlighted; clicking it again removes it, clicking another replaces
//           it (one reaction per person per message). Reactions are visible to
//           the server and the other people in the chat (they are not encrypted),
//           message content stays encrypted. Errors (for example "Unblock this
//           user first") are shown in the chat's error banner.
// =============================================================================
import { REACTIONS, react } from '../actions/message-extras.js';
import { useStore } from '../lib/store.js';

export default function ReactAction({ m, ctx, tools }) {
  const meId = useStore((s) => s.me?.id);
  const mine = useStore((s) => s.reactions.byMessage[m.id]?.find((r) => r.userId === meId)?.reaction ?? null);

  async function pick(key) {
    tools.close();
    try {
      await react(ctx, m, mine === key ? null : key);
    } catch (err) {
      ctx.setError(err.message);
    }
  }

  return (
    <div className="react-row">
      {Object.entries(REACTIONS).map(([key, emoji]) => (
        <button key={key} type="button" className={`emoji${mine === key ? ' on' : ''}`} onClick={() => pick(key)} aria-label={key.replace('_', ' ')}>
          {emoji}
        </button>
      ))}
    </div>
  );
}

// File: client/src/messageActions/10-react.jsx
// End of file