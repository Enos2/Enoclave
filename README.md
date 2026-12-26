<!-- =========================================================================
Project : Enoclave - private, end-to-end encrypted web chat
File    : README.md
Purpose : The front page of the repository. Explains what Enoclave is, what it
          can do, how the code is organised, how to run it locally, how it is
          tested (and where the results appear), where the documentation lives,
          what the security design is, and - just as important - what it does NOT
          protect against, so nobody markets it as "unbreakable".
========================================================================== -->
# Enoclave

[![Server tests](https://github.com/Enos2/Enoclave/actions/workflows/server-tests.yml/badge.svg)](https://github.com/Enos2/Enoclave/actions/workflows/server-tests.yml)
[![Client and browser tests](https://github.com/Enos2/Enoclave/actions/workflows/client-tests.yml/badge.svg)](https://github.com/Enos2/Enoclave/actions/workflows/client-tests.yml)

A private, end-to-end encrypted web chat. No phone number, no email: just a username and a passphrase.

## What it does
- **Chat**: 1-to-1 and groups, encrypted in the browser (ECDH P-256, HKDF, AES-256-GCM); the server stores ciphertext only. Disappearing messages, burn-after-read, self-destruct groups, edits, reactions, pinned and starred messages, polls (optionally anonymous), older history on demand, retry for unsent messages, scheduled messages, announcement-only groups, invite links with admin approval.
- **Files and calls**: encrypted files and voice notes (ciphertext only on disk), voice and video calls (WebRTC, with the call setup itself end-to-end encrypted).
- **Privacy controls**: who can message you (everyone, message requests, contacts only), who can add you to groups, hide from search, reciprocal presence, typing and receipt switches, blocking that cannot be detected, verified contacts with safety numbers.
- **Account security**: two-factor authentication (TOTP and recovery codes), signed-in devices, a security checkup, data export, account deletion.
- **Operations**: moderation (reports, an admin console, audit trail, anti-brigading), an installable app (PWA), content-free push notifications.

## How it is built
- `server/` Node 20+, Express, Socket.IO, PostgreSQL. Routes, socket handlers, jobs and migrations are auto-loaded from their folders: a new feature is a new file.
- `client/` React and Vite with no UI or state library. Pages, sidebar sections, socket event handlers and chat plug-ins are auto-loaded the same way (see `docs/FRONTEND.md`).
- `tools/` the completeness and import checker, the icon generator and the Content-Security-Policy generator.
- `docs/` API references per build day, frontend and hosting guides.

## Run it locally
1. Install Node 22 or newer and PostgreSQL (`docs/LOCAL-DB.md` has a one-command Windows setup).
2. Create `server/.env` (see `server/.env.example`).
3. `cd server`, `npm install`, `npm run dev` (API on http://localhost:5000).
4. `cd client`, `npm install`, `npm run icons`, `npm run dev`, then open **http://localhost:5173** (use `localhost`, not `127.0.0.1`: the API accepts exactly that origin).
5. First administrator: `cd server` then `npm run admin -- <username>`.

## Tests
| What | Command | Notes |
|---|---|---|
| API (about 15 suites) | `cd server`, `npm test` | starts its own API in test mode, prints a RECAP at the end |
| Files and imports | `cd client`, `npm run check` | finds empty, cut-off or misplaced files and missing exports |
| Web app unit tests | `cd client`, `npm test` | crypto, key rings, payloads, calls setup, push, admin, tools |
| Production build | `cd client`, `npm run build` | |
| Browser tests | `cd client`, `npm run e2e` | real browsers as different people; `docs/E2E.md` |
GitHub runs all of them on every push (see the badges above); the RECAP is at the top of each run's summary page. The browser tests create throw-away accounts: use a development database only.

## Documentation
`docs/API.md` and `docs/API-day6.md` to `docs/API-day15.md` (HTTP and realtime reference), `docs/DEPLOY.md` (API and database), `docs/HOSTING.md` (web app, CSP, push, calls), `docs/FRONTEND*.md` (architecture, groups, media, calls, admin), `docs/E2E.md`, `docs/STATUS.md` (what is verified and the sign-off checklist). Security reports: see `SECURITY.md`.

## Security design
- Passphrases are hashed with bcrypt (cost 12); generic login errors; brute-force lockout; session-bound JWT in an httpOnly, SameSite=Strict cookie; optional TOTP two-factor.
- Strict input validation (zod, unknown fields rejected), Helmet and a strict Content-Security-Policy, CORS locked to one origin, Origin check on writes, layered rate limits.
- Private keys are non-extractable and stay on the device; the server never sees keys or plaintext. Group keys are wrapped per member and re-created whenever membership could leak them.
- Call setup (SDP and network candidates) is encrypted with the chat key, so the server can neither alter nor read it.
- Push notifications are content-free and the server only ever contacts the known browser push services.
- Audit logs store only a keyed hash of the network address; request logs contain no IPs or query strings.
- Moderation: administrators are made only by a script with database access; every action is audited; moderators see only what the server recorded plus what a reporter chooses to add.

## Known limitations (do not market as "unbreakable")
- **Web-delivered code**: whoever controls the web server could ship modified JavaScript to users. The strict CSP limits what the page can do, but this is a fundamental limit of browser-based end-to-end encryption.
- **No independent security audit** has been done yet.
- No forward secrecy yet (static keys); a Double Ratchet is the next cryptographic milestone.
- The server could swap public keys: users should compare the safety number out of band and mark contacts verified.
- The server still sees metadata: who talks to whom, group membership, reactions, pins, poll votes (not anonymous ones), call attempts, and when.
- One active device per account: the server stores one public key per user, so a new device takes over and cannot read messages received before on another one.
- Calls across different networks need your own STUN and TURN servers; push services learn that a notification was sent to a browser, and when.
- Presence, calls and push assume a single API process; file storage is local disk (or a mounted volume).
- Unsend, clear-chat and disappearing messages cannot remove screenshots or copies the other person already made.
- The web app is English only.

<!-- File: README.md -->
<!-- End of file -->