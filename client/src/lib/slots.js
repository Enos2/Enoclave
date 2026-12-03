// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/slots.js
// Purpose : Discovers the plug-in components of the chat view automatically
//           (Vite's import.meta.glob), so a chat feature is ONE new file:
//           src/messageActions/*.jsx (entries of a message's ⋯ menu),
//           src/messageExtras/*.jsx (things drawn under a bubble) and
//           src/chatPanels/*.jsx (banners, panels and data loaders under the chat
//           header), each in file-name order (00-, 10-, 20- ...). GENERIC SLOTS:
//           any folder src/plugins/<name>/*.jsx is a slot called <name>, read with
//           plugins('<name>') - so a future slot is a new folder, with no edit
//           here. Every entry is { id, Component, meta } where meta is the whole
//           module, which lets a slot read extra exports (for example the "kind"
//           a message-body plug-in handles). It also loads every stylesheet in
//           src/styles. It is separate from lib/registry.js on purpose: these
//           components must not import pages, which keeps the import graph free of
//           cycles. Slots in use: composerTools (buttons in the message box) and
//           messageBodies (renderers for typed messages such as files).
// =============================================================================
const actionModules = import.meta.glob('../messageActions/*.jsx', { eager: true });
const extraModules = import.meta.glob('../messageExtras/*.jsx', { eager: true });
const panelModules = import.meta.glob('../chatPanels/*.jsx', { eager: true });
const pluginModules = import.meta.glob('../plugins/*/*.jsx', { eager: true });
import.meta.glob('../styles/*.css', { eager: true });

const collect = (modules) =>
  Object.entries(modules)
    .sort(([a], [b]) => a.localeCompare(b))
    .filter(([, m]) => m.default)
    .map(([id, m]) => ({ id, Component: m.default, meta: m }));

export const messageActions = collect(actionModules);
export const messageExtras = collect(extraModules);
export const chatPanels = collect(panelModules);

export const plugins = (name) =>
  collect(Object.fromEntries(Object.entries(pluginModules).filter(([path]) => path.includes(`/plugins/${name}/`))));

// File: client/src/lib/slots.js
// End of file