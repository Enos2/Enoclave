// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/display.js
// Purpose : Two display choices of this device, kept in the browser's storage: the message
//           text size, and whether chats blur while the window is not in front. The size is
//           applied to the page as soon as this module loads.
// =============================================================================
const read = (key, fallback) => {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // storage is blocked: the choice lasts until the page is closed
  }
};

export const textSize = () => read('enoclave.textSize', 'normal');
export const blurWhenAway = () => read('enoclave.blur', 'no') === 'yes';

export function setTextSize(size) {
  write('enoclave.textSize', size);
  document.documentElement.dataset.textsize = size;
}

export const setBlurWhenAway = (on) => write('enoclave.blur', on ? 'yes' : 'no');

if (typeof document !== 'undefined') document.documentElement.dataset.textsize = textSize();

// File: client/src/lib/display.js
// End of file
