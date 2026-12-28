// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/phrases.js
// Purpose : Saved phrases for quick insertion, at most 10 of 200 characters. They are kept in
//           the browser's storage on this device, NOT encrypted, so they are not for secrets.
// =============================================================================
const KEY = 'enoclave.phrases';
export const MAX_PHRASES = 10;

export function addPhrase(list, text) {
  const phrase = text.trim().slice(0, 200);
  if (!phrase || list.includes(phrase) || list.length >= MAX_PHRASES) return list;
  return [...list, phrase];
}

export function loadPhrases() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(list) ? list.filter((p) => typeof p === 'string').slice(0, MAX_PHRASES) : [];
  } catch {
    return [];
  }
}

export function savePhrases(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // storage is blocked: the list lasts until the page is closed
  }
}

// File: client/src/lib/phrases.js
// End of file