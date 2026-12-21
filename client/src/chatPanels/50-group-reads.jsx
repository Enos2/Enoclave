// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/chatPanels/50-group-reads.jsx
// Purpose : An invisible helper for GROUP chats (a chatPanels plug-in; it draws
//           nothing and does nothing in direct chats). It keeps the group's read state
//           in step with what the user is actually looking at: once the chat is ready
//           and the connection online it loads the other members' read state (again
//           after every reconnect); whenever the newest message from somebody else
//           changes while this page is VISIBLE it tells the group the user has read up
//           to it (so the sender's "Seen by" line fills in); for burn-after-read
//           messages the user has now seen it sends the read signal that lets the
//           countdown start once every member has read (each message once); and when
//           the page becomes visible again it does the same for what arrived while it
//           was hidden. Nothing is sent while the page is hidden, because then nothing
//           has been read.
// =============================================================================
import { useEffect, useMemo, useRef } from 'react';
import { loadGroupReads, sendGroupRead, startGroupBurns } from '../actions/group-receipts.js';
import { useStore } from '../lib/store.js';

export default function GroupReads({ ctx }) {
  const isGroup = ctx.kind === 'group';
  const messages = useStore((s) => (isGroup ? s.groups.messages[ctx.id] : undefined));
  const online = useStore((s) => s.connection === 'online');
  const burnsSent = useRef(new Set());

  const lastIncoming = useMemo(() => {
    for (let i = (messages?.length ?? 0) - 1; i >= 0; i -= 1) {
      const m = messages[i];
      if (!m.mine && !m.id.startsWith('local:')) return m;
    }
    return null;
  }, [messages]);

  useEffect(() => {
    if (isGroup && ctx.ready && online) loadGroupReads(ctx.id).catch(() => {});
  }, [isGroup, ctx.id, ctx.ready, online]);

  useEffect(() => {
    if (isGroup && lastIncoming && document.visibilityState === 'visible') sendGroupRead(ctx.id, lastIncoming.id);
  }, [isGroup, ctx.id, lastIncoming?.id]);

  useEffect(() => {
    if (isGroup && messages && document.visibilityState === 'visible') startGroupBurns(ctx.id, messages, burnsSent.current);
  }, [isGroup, ctx.id, messages]);

  useEffect(() => {
    if (!isGroup) return undefined;
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      if (lastIncoming) sendGroupRead(ctx.id, lastIncoming.id);
      if (messages) startGroupBurns(ctx.id, messages, burnsSent.current);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [isGroup, ctx.id, lastIncoming, messages]);

  return null;
}

// File: client/src/chatPanels/50-group-reads.jsx
// End of file