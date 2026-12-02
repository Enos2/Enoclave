// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/registry.js
// Purpose : Discovers feature modules automatically (Vite's import.meta.glob),
//           so a new feature is ONE new file in the right folder and no shared
//           file is edited: src/pages/*.jsx export "route" ({ path }) and a
//           default component; src/sidebar/*.jsx export a default component and
//           are shown in file-name order (name them 00-, 10-, 20- ...);
//           src/events/*.js export a default register({ on }) function that
//           attaches socket event handlers. This module only collects them:
//           pages, sidebarSections and eventRegistrars.
// =============================================================================
const pageModules = import.meta.glob('../pages/*.jsx', { eager: true });
const sidebarModules = import.meta.glob('../sidebar/*.jsx', { eager: true });
const eventModules = import.meta.glob('../events/*.js', { eager: true });

export const pages = Object.values(pageModules)
  .filter((m) => m.route && m.default)
  .map((m) => ({ ...m.route, Component: m.default }));

export const sidebarSections = Object.entries(sidebarModules)
  .sort(([a], [b]) => a.localeCompare(b))
  .filter(([, m]) => m.default)
  .map(([id, m]) => ({ id, Component: m.default }));

export const eventRegistrars = Object.values(eventModules)
  .map((m) => m.default)
  .filter((f) => typeof f === 'function');

// File: client/src/lib/registry.js
// End of file