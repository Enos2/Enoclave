// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/spoiler.js
// Purpose : Masks ||spoiler|| parts wherever a message is shown outside its bubble (reply
//           quotes, pinned and starred messages, search results, screen-reader announcements).
// =============================================================================
export const hideSpoilers = (text) => text.replace(/\|\|(?=\S)[^\n]*?\S\|\|/g, '▒▒▒');

// File: client/src/lib/spoiler.js
// End of file
