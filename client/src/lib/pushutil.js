// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/pushutil.js
// Purpose : Small pure helpers for push notifications, free of browser-only
//           APIs so they are tested in Node. urlBase64ToUint8Array converts the
//           server's VAPID public key (URL-safe base64 without padding) into the
//           bytes that pushManager.subscribe wants. bytesEqual compares two byte
//           arrays (used to notice that the server's key changed, which makes an
//           old subscription useless). safeOpenPath takes the address sent by the
//           service worker when a notification is clicked ("/#/chat/<id>") and
//           returns the in-app path ("/chat/<id>"), or null for anything that is
//           not a plain in-app address, so a message from outside can never
//           navigate the app anywhere unexpected.
// =============================================================================
export function urlBase64ToUint8Array(b64url) {
  const padded = `${b64url}${'='.repeat((4 - (b64url.length % 4)) % 4)}`.replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(padded);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) out[i] = raw.charCodeAt(i);
  return out;
}

export function bytesEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return false;
  return true;
}

export function safeOpenPath(url) {
  const m = /^\/#(\/[A-Za-z0-9/_-]{0,80})$/.exec(typeof url === 'string' ? url : '');
  return m ? m[1] : null;
}

// File: client/src/lib/pushutil.js
// End of file