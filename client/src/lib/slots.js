// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/slots.js
// Purpose : Discovers the plug-in components of the chat view automatically
//           (Vite's import.meta.glob), so a message feature is ONE new file:
//           src/messageActions/*.jsx (entries of a message's ⋯ menu),
//           src/messageExtras/*.jsx (things drawn under a bubble) and
//           src/chatPanels/*.jsx (banners and loaders under the chat header),
//           each in file-name order (00-, 10-, 20- ...). It also loads every
//           stylesheet in src/styles. It is separate from lib/registry.js on
//           purpose: these components must not import pages, which keeps the
//           import graph free of cycles.
// =============================================================================
const actionModules = import.meta.glob('../messageActions/*.jsx', { eager: true });
const extraModules = import.meta.glob('../messageExtras/*.jsx', { eager: true });
const panelModules = import.meta.glob('../chatPanels/*.jsx', { eager: true });
import.meta.glob('../styles/*.css', { eager: true });

const collect = (modules) =>
  Object.entries(modules)
    .sort(([a], [b]) => a.localeCompare(b))
    .filter(([, m]) => m.default)
    .map(([id, m]) => ({ id, Component: m.default }));

export const messageActions = collect(actionModules);
export const messageExtras = collect(extraModules);
export const chatPanels = collect(panelModules);

// File: client/src/lib/slots.js
// End of file