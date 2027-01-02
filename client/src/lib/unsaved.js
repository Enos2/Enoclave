// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/unsaved.js
// Purpose : Pure helper: is there anything that would be lost if the tab closed now? That is a
//           half-written draft, a pasted file, or a message that is still sending or was not sent.
// =============================================================================
export function hasUnsaved(state) {
  if (Object.values(state.pasted?.byChat ?? {}).some((files) => files.length)) return true;
  if (Object.values(state.drafts?.byChat ?? {}).some((text) => text.trim())) return true;
  const chats = [state.direct, state.groups].flatMap((slice) => Object.values(slice?.messages ?? {}));
  return chats.some((list) => list.some((m) => m.id.startsWith('local:') && m.status !== 'sent'));
}

// File: client/src/lib/unsaved.js
// End of file
