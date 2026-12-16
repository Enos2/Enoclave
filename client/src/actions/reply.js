// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/reply.js
// Purpose : The "replying to ..." state of the message box. It owns the 'reply'
//           slice: byChat ("direct:<id>" / "group:<id>" -> { id, who, preview }),
//           where id is the message being answered, who its author's username and
//           preview a short one-line text of it. startReply sets it (from a message's
//           menu), clearReply removes it (after sending, or with the ✕ button). The
//           state is per chat, so starting a reply in one chat never leaks into
//           another, and it only lives in memory: it disappears on reload.
// =============================================================================
import { defineSlice, setState } from '../lib/store.js';

defineSlice('reply', { byChat: {} });

export function startReply(chatKey, target) {
  setState((s) => ({ reply: { byChat: { ...s.reply.byChat, [chatKey]: target } } }));
}

export function clearReply(chatKey) {
  setState((s) => {
    const { [chatKey]: _removed, ...rest } = s.reply.byChat;
    return { reply: { byChat: rest } };
  });
}

// File: client/src/actions/reply.js
// End of file