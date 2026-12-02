// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/messageActions/30-star.jsx
// Purpose : "Star" / "Remove star" in a message's ⋯ menu. Stars are PRIVATE
//           bookmarks: nobody else sees them, and they follow the user to their
//           other devices. (The server learns which message ids are starred, not
//           what the messages say.) At most 500 messages can be starred. Errors
//           are shown in the chat's error banner.
// =============================================================================
import { toggleStar } from '../actions/message-extras.js';
import { useStore } from '../lib/store.js';

export default function StarAction({ m, ctx, tools }) {
  const starred = useStore((s) => Boolean(s.stars.ids[m.id]));

  async function toggle() {
    tools.close();
    try {
      await toggleStar(ctx, m);
    } catch (err) {
      ctx.setError(err.message);
    }
  }

  return (
    <button type="button" className="menu-item" onClick={toggle}>
      {starred ? '★ Remove star' : '☆ Star'}
    </button>
  );
}

// File: client/src/messageActions/30-star.jsx
// End of file