// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/pasted.js
// Purpose : Files pasted or dropped into a chat and not sent yet, kept per chat in memory so
//           that visiting another chat or page does not throw them away.
// =============================================================================
import { defineSlice, setState } from './store.js';

defineSlice('pasted', { byChat: {} });

// fn receives the chat's current list and returns the new one.
export function editPasted(chatKey, fn) {
  setState((s) => ({ pasted: { byChat: { ...s.pasted.byChat, [chatKey]: fn(s.pasted.byChat[chatKey] ?? []) } } }));
}

// File: client/src/lib/pasted.js
// End of file
