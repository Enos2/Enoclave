// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/drafts.js
// Purpose : Unsent message text that survives moving between chats and pages. It
//           owns the 'drafts' slice: byChat ("direct:<id>" / "group:<id>" -> text).
//           setDraft stores the text, or removes the entry when it is empty (so a
//           sent message leaves no draft behind). Drafts live ONLY IN MEMORY: they are
//           never written to the disk or the server, and they are wiped when the page
//           is reloaded or the user logs out - an unsent message can be sensitive.
// =============================================================================
import { defineSlice, setState } from '../lib/store.js';

defineSlice('drafts', { byChat: {} });

export function setDraft(chatKey, text) {
  setState((s) => {
    if ((s.drafts.byChat[chatKey] ?? '') === text) return {};
    const byChat = { ...s.drafts.byChat };
    if (text) byChat[chatKey] = text;
    else delete byChat[chatKey];
    return { drafts: { byChat } };
  });
}

// File: client/src/actions/drafts.js
// End of file