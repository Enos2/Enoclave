// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/router.js
// Purpose : A minimal router based on the URL fragment (#/chat/<id>), so the
//           browser back button, bookmarks and links work without any server
//           configuration or library. usePath() returns the current path
//           ("/" when empty) and re-renders when it changes; navigate(path)
//           changes it; match(pattern, path) compares a path with a pattern such
//           as "/chat/:peerId" and returns the parameters (decoded) or null.
//           Fragments never reach the server, so nothing about which chat is
//           open leaks into access logs.
// =============================================================================
import { useSyncExternalStore } from 'react';

const subscribe = (callback) => {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
};
const snapshot = () => window.location.hash.replace(/^#/, '') || '/';

export const usePath = () => useSyncExternalStore(subscribe, snapshot);

export function navigate(path) {
  window.location.hash = path;
}

export function match(pattern, path) {
  const want = pattern.split('/').filter(Boolean);
  const have = path.split('?')[0].split('/').filter(Boolean);
  if (want.length !== have.length) return null;
  const params = {};
  for (let i = 0; i < want.length; i += 1) {
    if (want[i].startsWith(':')) params[want[i].slice(1)] = decodeURIComponent(have[i]);
    else if (want[i] !== have[i]) return null;
  }
  return params;
}

// File: client/src/lib/router.js
// End of file