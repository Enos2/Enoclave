// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/allsearch.js
// Purpose : Searches every chat whose messages are already on this device's screen memory,
//           newest first. Spoiler parts are masked before searching, so they are never shown.
// =============================================================================
import { searchMessages } from './search.js';
import { hideSpoilers } from './spoiler.js';

export function searchChats(chats, query, limit = 30) {
  if (query.trim().length < 2) return [];
  return chats
    .flatMap((chat) => {
      const safe = chat.messages.map((m) => ({ ...m, text: hideSpoilers(m.text) }));
      const hits = searchMessages(safe, query, { nameOf: (m) => (m.mine ? 'You' : m.fromName ?? chat.name) });
      return hits.map((hit) => ({ ...hit, kind: chat.kind, chatId: chat.id, chatName: chat.name }));
    })
    .sort((a, b) => b.at - a.at)
    .slice(0, limit);
}

// File: client/src/lib/allsearch.js
// End of file
