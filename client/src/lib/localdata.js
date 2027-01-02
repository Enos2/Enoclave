// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/localdata.js
// Purpose : Removes what the extra features keep unencrypted in this browser (notes, saved
//           phrases, display and sound choices). Keys and the signed-in session are not touched.
// =============================================================================
const KEYS = /^enoclave\.(note\.|reminders\.|phrases$|phrases\.|textSize$|blur$|idleBlur$|chime$|accent$|compact$|enterSends$)/;

// Everything one account saved (notes, reminders, phrases); used when it is deleted.
export function clearUser(user, storage = localStorage) {
  const own = [`enoclave.note.${user}.`, `enoclave.reminders.${user}`, `enoclave.phrases.${user}`];
  const keys = Array.from({ length: storage.length }, (_, i) => storage.key(i)).filter((key) => own.some((start) => key.startsWith(start)));
  keys.forEach((key) => storage.removeItem(key));
}

export const isExtraKey = (key) => KEYS.test(key);

export function clearExtras(storage = localStorage) {
  const keys = Array.from({ length: storage.length }, (_, i) => storage.key(i)).filter(isExtraKey);
  keys.forEach((key) => storage.removeItem(key));
  return keys.length;
}

// File: client/src/lib/localdata.js
// End of file
