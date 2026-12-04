<!-- =========================================================================
Project : Enoclave - private, end-to-end encrypted web chat
File    : docs/HOSTING.md
Purpose : How to put the web app on the internet: building the client, the
          same-site rule, the Content-Security-Policy, a ready Caddy setup for the
          app and the API, caching rules for the service worker, the installable
          app and push notifications (VAPID keys), calls (TURN) and a final
          checklist. Complements docs/DEPLOY.md (the API server and database).
========================================================================== -->
# Hosting the web app

## 1. Build
```powershell
cd client
$env:VITE_API_URL = "https://api.example.com"
npm run build        # output: client/dist
```
`VITE_API_URL` is baked in at build time. Preview the production build locally (the dev server must be stopped, the API running) with `npm run preview` and open http://localhost:5173.

## 2. Same site, HTTPS
The login cookie is `SameSite=Strict`: the app and API must share a registrable domain (`app.example.com` + `api.example.com`) and both use HTTPS. In `server/.env`: `CLIENT_ORIGIN=https://app.example.com` (exactly, no trailing slash) and `NODE_ENV=production`. Host the app at the root of its domain (the manifest and service worker use `/`).

## 3. Content-Security-Policy
```powershell
node tools/make-csp.mjs https://api.example.com
```
prints the header value for your API address: scripts and styles only from the app itself (no inline script), `connect-src` for the API and its WebSocket, `blob:` and `data:` images and `blob:` media (decrypted pictures, voice notes, the 2FA QR code), no framing, no plugins.

## 4. Caddy example (app + API on one machine)

app.example.com {
root * /srv/enoclave/client/dist
encode zstd gzip
file_server
header {
Content-Security-Policy "<paste the output of tools/make-csp.mjs>"
Strict-Transport-Security "max-age=31536000; includeSubDomains"
X-Content-Type-Options nosniff
Referrer-Policy no-referrer
Permissions-Policy "camera=(self), microphone=(self), geolocation=()"
}
@fresh path / /index.html /sw.js /sw-push.js /manifest.webmanifest
header @fresh Cache-Control "no-cache"
@hashed path /assets/*
header @hashed Cache-Control "public, max-age=31536000, immutable"
}
api.example.com {
reverse_proxy 127.0.0.1:5000
}

The service worker and the files it imports must NOT be cached long (`no-cache`), or updates never reach users. Everything under `/assets/` has a hash in its name and can be cached forever. Routing uses the URL fragment, so no "rewrite to index.html" rule is needed.

## 5. Installable app and offline start
`npm run icons` (once) creates the icons in `client/public/icons`. In production builds the service worker caches the app shell, so an installed or previously visited app opens offline and shows "cannot reach the server". It never caches API traffic (a different origin) or any message data.

## 6. Push notifications
```powershell
cd server
npm run vapid -- mailto:you@example.com    # once; adds three VAPID_ lines to .env
```
Restart the API: its log says "push notifications are on". Users turn notifications on in Settings. Notifications contain no message text. Changing the VAPID keys later makes every existing subscription stop working (users turn notifications on again). iPhone and iPad only support push for apps added to the Home Screen.

## 7. Calls across networks
Set `STUN_URLS`, `TURN_URLS`, `TURN_SECRET` in `server/.env` (see docs/FRONTEND-CALLS-SECURITY.md). Your own coturn server is the privacy-preserving choice.

## 8. Checklist
- [ ] `npm test` is green (server) and `npm test` + `npm run build` are green (client)
- [ ] HTTPS everywhere, `CLIENT_ORIGIN` exact, same site
- [ ] CSP header from `tools/make-csp.mjs` is sent; `sw.js` is `no-cache`
- [ ] one API process (presence, calls and push assume it)
- [ ] `JWT_SECRET` is new and strong; `TEST_MODE` is unset
- [ ] VAPID keys created and backed up; TURN configured if calls matter
- [ ] database backups tested (docs/DEPLOY.md)

<!-- File: docs/HOSTING.md -->
<!-- End of file -->