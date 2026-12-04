// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/theme.js
// Purpose : Applies and remembers the colour theme. The choice (system, light or
//           dark) is stored in this browser's localStorage under "enoclave-theme" -
//           a harmless preference, not a secret - and applied by setting the
//           data-theme attribute on the page's root element (removing it for
//           "system"); styles/50-theme.css turns the attribute into colours. The
//           stored theme is applied as soon as this module is loaded, which happens
//           at start-up because the Appearance settings section imports it; storage
//           errors (private mode, blocked storage) are ignored and the theme then
//           lasts until the page is closed. getTheme returns the current choice and
//           setTheme changes and saves it.
// =============================================================================
import { normalizeTheme, themeAttribute } from './themeutil.js';

const KEY = 'enoclave-theme';
let current = 'system';

function apply(theme) {
  const attribute = themeAttribute(theme);
  if (attribute) document.documentElement.setAttribute('data-theme', attribute);
  else document.documentElement.removeAttribute('data-theme');
}

export const getTheme = () => current;

export function setTheme(theme) {
  current = normalizeTheme(theme);
  apply(current);
  try {
    localStorage.setItem(KEY, current);
  } catch {
    /* storage is blocked: the choice lasts for this page only */
  }
}

if (typeof document !== 'undefined') {
  try {
    current = normalizeTheme(localStorage.getItem(KEY));
  } catch {
    current = 'system';
  }
  apply(current);
}

// File: client/src/lib/theme.js
// End of file