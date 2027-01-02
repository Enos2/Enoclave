// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/appearance.js
// Purpose : Accent colour and message spacing for this device, applied to the page when this
//           module loads.
// =============================================================================
// [light theme, dark theme]: every pair is readable as small text (4.5 : 1 or better)
export const ACCENTS = {
  default: ['#146e66', '#3fb6a8'],
  blue: ['#1d5fbf', '#6aa9ff'],
  violet: ['#6d3fd4', '#b39dfa'],
  rose: ['#b8285a', '#f27d9d'],
  amber: ['#835800', '#e3ad3c'],
};

// "html:root" outranks the theme's own ":root" rules; the data-theme choice outranks both.
export function accentCss(name) {
  const [light, dark] = ACCENTS[name] ?? ACCENTS.default;
  return [
    `html:root{--accent:${light}}`,
    `@media (prefers-color-scheme:dark){html:root{--accent:${dark}}}`,
    `html:root[data-theme="light"]{--accent:${light}}`,
    `html:root[data-theme="dark"]{--accent:${dark}}`,
  ].join('');
}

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
  let sheet = document.getElementById('accent-colours');
  if (!sheet) sheet = document.head.appendChild(Object.assign(document.createElement('style'), { id: 'accent-colours' }));
  sheet.textContent = accentCss(name);
  root.dataset.accent = name;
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
