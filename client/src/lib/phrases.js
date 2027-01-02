// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/phrases.js
// Purpose : Saved phrases for quick insertion, at most 10 of 200 characters. Each account has its own
//           list, kept in the browser's storage on this device, NOT encrypted, so they are not for secrets.
// =============================================================================
const keyOf = (user) => `enoclave.phrases.${user}`;
export const MAX_PHRASES = 10;

export function addPhrase(list, text) {
  const phrase = text.trim().slice(0, 200);
  if (!phrase || list.includes(phrase) || list.length >= MAX_PHRASES) return list;
  return [...list, phrase];
}

export function loadPhrases(user) {
  try {
    localStorage.removeItem('enoclave.phrases'); // the old list was shared by every account
    const list = JSON.parse(localStorage.getItem(keyOf(user)) ?? '[]');
    return Array.isArray(list) ? list.filter((p) => typeof p === 'string').slice(0, MAX_PHRASES) : [];
  } catch {
    return [];
  }
}

export function savePhrases(user, list) {
  try {
    localStorage.setItem(keyOf(user), JSON.stringify(list));
  } catch {
    // storage is blocked: the list lasts until the page is closed
  }
}

// File: client/src/lib/phrases.js
// End of file
