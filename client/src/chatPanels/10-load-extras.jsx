// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/chatPanels/10-load-extras.jsx
// Purpose : A panel that draws nothing and only loads data: when a chat's
//           messages are ready and the realtime connection is online it loads
//           that chat's reactions and pins (so the chips, the pinned bar and the
//           pin/star flags are correct), and again after every reconnect, which
//           catches anything missed while offline. Failures are ignored on
//           purpose; the next event or reconnect refreshes the data.
// =============================================================================
import { useEffect } from 'react';
import { loadPins, loadReactions } from '../actions/message-extras.js';
import { useStore } from '../lib/store.js';

export default function LoadExtras({ ctx }) {
  const online = useStore((s) => s.connection === 'online');

  useEffect(() => {
    if (!ctx.ready || !online) return;
    loadReactions(ctx).catch(() => {});
    loadPins(ctx).catch(() => {});
  }, [ctx, online]);

  return null;
}

// File: client/src/chatPanels/10-load-extras.jsx
// End of file