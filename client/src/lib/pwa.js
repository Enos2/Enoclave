// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/pwa.js
// Purpose : Everything that makes the web app behave like an installed app,
//           started once from main.jsx by startPwa(). SERVICE WORKER: registers
//           /sw.js when the page has loaded - as "/sw.js?cache=1" in production
//           builds (which also keeps the app shell for offline start) and as plain
//           "/sw.js" in the dev server (push only, nothing cached). When a
//           notification is clicked the worker sends { type: 'open', url }; the
//           address is checked (lib/pushutil.js safeOpenPath) and only plain in-app
//           paths are followed. INSTALLING: the browser's "beforeinstallprompt"
//           event is captured early (before any screen exists), the default
//           mini-bar is suppressed, and promptInstall() shows the browser's install
//           dialog when the user clicks the Install button in Settings;
//           "appinstalled" and the standalone display mode are noticed too.
//           usePwa() gives components { canInstall, installed }. This state lives
//           in its own tiny store, NOT the app store, because logging out resets
//           the app store and must not make the install button disappear.
// =============================================================================
import { useSyncExternalStore } from 'react';
import { safeOpenPath } from './pushutil.js';
import { navigate } from './router.js';

let state = { canInstall: false, installed: false };
let deferred = null;
const subscribers = new Set();

const subscribe = (callback) => {
  subscribers.add(callback);
  return () => subscribers.delete(callback);
};
const update = (patch) => {
  state = { ...state, ...patch };
  for (const callback of subscribers) callback();
};

export const usePwa = () => useSyncExternalStore(subscribe, () => state);

const isStandalone = () => window.matchMedia?.('(display-mode: standalone)').matches === true || window.navigator.standalone === true;

export async function promptInstall() {
  if (!deferred) return false;
  const prompt = deferred;
  deferred = null;
  update({ canInstall: false });
  prompt.prompt();
  const choice = await prompt.userChoice;
  return choice.outcome === 'accepted';
}

export function startPwa() {
  if (typeof window === 'undefined') return;
  update({ installed: isStandalone() });

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferred = event;
    update({ canInstall: true });
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    update({ canInstall: false, installed: true });
  });

  if ('serviceWorker' in navigator) {
    const script = import.meta.env.PROD ? '/sw.js?cache=1' : '/sw.js';
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(script, { scope: '/' }).catch((err) => {
        console.warn('[pwa] the service worker could not be registered:', err.message);
      });
    });
    navigator.serviceWorker.addEventListener('message', (event) => {
      const path = event.data?.type === 'open' ? safeOpenPath(event.data.url) : null;
      if (path) navigate(path);
    });
  }
}

// File: client/src/lib/pwa.js
// End of file