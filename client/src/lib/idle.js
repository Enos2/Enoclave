// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/idle.js
// Purpose : How long this device may sit untouched before chats blur (0 means never), kept
//           in the browser's storage.
// =============================================================================
const KEY = 'enoclave.idleBlur';

export function idleSeconds() {
  try {
    const value = Number(localStorage.getItem(KEY));
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

export function setIdleSeconds(seconds) {
  try {
    localStorage.setItem(KEY, String(seconds));
  } catch {
    // storage is blocked: the blur stays off
  }
}

// File: client/src/lib/idle.js
// End of file