// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/chatfilter.js
// Purpose : The text typed in "Filter your chats" (kept in memory only) and the rule for which
//           names it matches: any part of the name, ignoring case, with or without a leading @.
// =============================================================================
import { defineSlice, setState } from './store.js';

defineSlice('chatfilter', { q: '' });

export const setChatFilter = (q) => setState(() => ({ chatfilter: { q } }));

export function nameMatches(name, q) {
  const wanted = q.trim().replace(/^@/, '').toLocaleLowerCase();
  return String(name).toLocaleLowerCase().includes(wanted);
}

// File: client/src/lib/chatfilter.js
// End of file
