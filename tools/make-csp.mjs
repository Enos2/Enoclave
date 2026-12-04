// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : tools/make-csp.mjs
// Purpose : Builds the Content-Security-Policy header for the production web app
//           so nobody has to type it by hand:
//             node tools/make-csp.mjs https://api.example.com
//           The policy starts from "nothing allowed" (default-src 'none') and
//           opens only what the app needs: scripts and styles from the app itself
//           (no inline script, no eval; React's inline style attributes are the
//           one narrow exception, style-src-attr), images from the app plus data:
//           (the 2FA QR code) and blob: (decrypted pictures), audio and video from
//           the app plus blob: (voice notes), fonts, the manifest and the service
//           worker from the app, connections ONLY to the app and the given API
//           address with its WebSocket (https -> wss, http -> ws), and it forbids
//           framing, plug-ins, other base addresses and other form targets.
//           buildCsp(apiOrigin) refuses anything that is not a plain origin
//           (no path, query or credentials) and refuses plain http except for
//           localhost, so a typo cannot silently weaken the policy.
// =============================================================================
import { pathToFileURL } from 'node:url';

export function buildCsp(apiOrigin) {
  let url;
  try {
    url = new URL(apiOrigin);
  } catch {
    throw new Error(`"${apiOrigin}" is not a valid address. Example: https://api.example.com`);
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('The API address must start with https:// (or http:// for localhost).');
  if (url.pathname !== '/' || url.search || url.hash || url.username || url.password) {
    throw new Error('Give only the address, without a path, query or credentials. Example: https://api.example.com');
  }
  if (url.protocol === 'http:' && !['localhost', '127.0.0.1'].includes(url.hostname)) {
    throw new Error('Plain http is only allowed for localhost. Use https:// for a real server.');
  }
  const socket = `${url.protocol === 'https:' ? 'wss:' : 'ws:'}//${url.host}`;
  return [
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self'",
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "media-src 'self' blob:",
    "font-src 'self'",
    `connect-src 'self' ${url.origin} ${socket}`,
    "manifest-src 'self'",
    "worker-src 'self'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
  ].join('; ');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const target = process.argv[2];
  if (!target) {
    console.error('Usage: node tools/make-csp.mjs https://api.example.com');
    process.exit(1);
  }
  try {
    console.log(buildCsp(target));
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}

// File: tools/make-csp.mjs
// End of file