// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/themeutil.js
// Purpose : The pure rules of the colour theme, tested in Node. THEMES are
//           'system' (follow the device), 'light' and 'dark'. normalizeTheme turns
//           anything else - including a damaged stored value - into 'system'.
//           themeAttribute gives the value of the data-theme attribute on the page:
//           'light' or 'dark' for an explicit choice, and null for 'system', which
//           means "no attribute", so the stylesheet follows prefers-color-scheme.
// =============================================================================
export const THEMES = ['system', 'light', 'dark'];

export const normalizeTheme = (value) => (THEMES.includes(value) ? value : 'system');

export const themeAttribute = (theme) => (theme === 'light' || theme === 'dark' ? theme : null);

// File: client/src/lib/themeutil.js
// End of file