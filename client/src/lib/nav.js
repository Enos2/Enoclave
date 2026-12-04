// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/nav.js
// Purpose : Collects the navigation entries that pages declare for themselves:
//           a page file that exports route = { path, nav: { label, order,
//           adminOnly? } } appears in the sidebar menu automatically, sorted by
//           order (lower first). navLinks is a list of [path, label, order,
//           adminOnly]; adminOnly entries are shown only to administrators (the
//           menu filters them - the server enforces the real rule). It scans the
//           pages itself instead of importing lib/registry.js, because the menu
//           component is itself loaded by the registry and importing it back
//           would create a circular import.
// =============================================================================
const pageModules = import.meta.glob('../pages/*.jsx', { eager: true });

export const navLinks = Object.values(pageModules)
  .filter((m) => m.route?.nav)
  .map((m) => [m.route.path, m.route.nav.label, m.route.nav.order ?? 50, Boolean(m.route.nav.adminOnly)]);

// File: client/src/lib/nav.js
// End of file