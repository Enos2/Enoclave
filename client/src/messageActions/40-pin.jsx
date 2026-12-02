// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/messageActions/40-pin.jsx
// Purpose : "Pin" / "Unpin" in a message's ⋯ menu. Pins are SHARED by everyone
//           in the chat and shown in the pinned bar under the header. A direct
//           chat allows 3 pins (either person may pin); a group allows 5 and only
//           group admins may pin - the server enforces both, and its message
//           ("Only group admins can do this", "Too many pinned messages") is
//           shown in the chat's error banner.
// =============================================================================
import { togglePin } from '../actions/message-extras.js';
import { useStore } from '../lib/store.js';

const NONE = [];

export default function PinAction({ m, ctx, tools }) {
  const pinned = useStore((s) => (s.pins.byChat[ctx.key] ?? NONE).some((p) => p.messageId === m.id));

  async function toggle() {
    tools.close();
    try {
      await togglePin(ctx, m);
    } catch (err) {
      ctx.setError(err.message);
    }
  }

  return (
    <button type="button" className="menu-item" onClick={toggle}>
      {pinned ? '📌 Unpin' : '📌 Pin'}
    </button>
  );
}

// File: client/src/messageActions/40-pin.jsx
// End of file