// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/appearance.js
// Purpose : Accent colour and message spacing for this device, applied to the page when this
//           module loads.
// =============================================================================
export const ACCENTS = { default: '', blue: '#2f7de1', violet: '#8b5cf6', rose: '#e0527a', amber: '#c98a0c' };

const read = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // storage is blocked: the choice lasts until the page is closed
  }
};

export const accent = () => (Object.hasOwn(ACCENTS, read('enoclave.accent') ?? '') ? read('enoclave.accent') : 'default');
export const compact = () => read('enoclave.compact') === 'yes';

function apply(name, tight) {
  const root = document.documentElement;
  if (ACCENTS[name]) root.style.setProperty('--accent', ACCENTS[name]);
  else root.style.removeProperty('--accent');
  root.classList.toggle('compact', tight);
}

export function setAccent(name) {
  write('enoclave.accent', name);
  apply(name, compact());
}

export function setCompact(on) {
  write('enoclave.compact', on ? 'yes' : 'no');
  apply(accent(), on);
}

if (typeof document !== 'undefined') apply(accent(), compact());

// File: client/src/lib/appearance.js
// End of file
