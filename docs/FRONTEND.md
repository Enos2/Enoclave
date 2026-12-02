<!-- =========================================================================
Project : Enoclave - private, end-to-end encrypted web chat
File    : docs/FRONTEND.md
Purpose : How the web app is organised and how to add a feature without editing
          shared files: the folder conventions that are auto-loaded, the shared
          store, the crypto and key rules, how to run and test it, and the
          limitations of the key model the user must be told about.
========================================================================== -->
# Enoclave web app (client/)

React + Vite, no UI or state library. Run: start the API (`cd server; npm run dev`), then `cd client; npm run dev` and open **http://localhost:5173** (not 127.0.0.1: the API only accepts that exact origin).

## Adding a feature = adding files
| Folder | Convention |
|---|---|
| `src/pages/*.jsx` | `export const route = { path: '/something/:id' }` + default component; route params arrive as props |
| `src/sidebar/*.jsx` | default component; shown in file-name order (`00-`, `10-`, ...) |
| `src/events/*.js` | `export default function register({ on })`; attach socket handlers with `on('event', fn)` |
| `src/actions/*.js` | feature logic; add state with `defineSlice('name', initial)` |
All backend endpoints are already in `src/lib/api.js`; all crypto (including group keys) is in `src/lib/crypto.js`.

## State rules
State is replaced, never mutated. Selectors must return values that already exist in state (no new arrays/objects), otherwise components re-render forever.

## Crypto and keys
- Private key: ECDH P-256, non-extractable, stored in IndexedDB under the user id.
- Message key: ECDH + HKDF-SHA-256 -> AES-256-GCM; each chat keeps a ring of derived keys so history stays readable after key changes.
- Group keys are wrapped per member with a different HKDF label; the server only stores envelopes.
- Tests: `cd client; npm test`.

## Limitations to tell users
- One active device per account (the server stores one public key). A new device takes over; messages received before can only be read on the device that held the key.
- Unread counts last only for the current page session.
- A message silently dropped by the server (the recipient blocked or declined you) still shows as sent: by design.
- Production hosting must send a strict Content-Security-Policy header and serve the app and API on the same site over HTTPS.

<!-- File: docs/FRONTEND.md -->
<!-- End of file -->