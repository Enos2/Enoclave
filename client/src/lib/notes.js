// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/notes.js
// Purpose : A short private note about a chat, seen only on this device. It is kept in the
//           browser's storage, NOT encrypted and never sent. Notes are separate for each
//           signed-in user.
// =============================================================================
export const MAX_NOTE = 500;
export const noteKey = (user, kind, id) => `enoclave.note.${user}.${kind}.${id}`;

export function loadNote(key) {
  try {
    return localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}

// An empty note removes the entry. Returns false when the browser refuses to save.
export function saveNote(key, text) {
  try {
    if (text.trim()) localStorage.setItem(key, text.slice(0, MAX_NOTE));
    else localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

// File: client/src/lib/notes.js
// End of file