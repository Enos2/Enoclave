<!-- =========================================================================
Project : Enoclave - private, end-to-end encrypted web chat
File    : docs/FRONTEND-CALLS-SECURITY.md
Purpose : How calls and the Security page work in the web app, for review and
          operation: what protects call setup, what the server can and cannot see,
          what must be configured for calls across networks (STUN/TURN), the
          browser requirements and the content-security-policy needs, and how to
          add a Security page section.
========================================================================== -->
# Calls and the Security page

## Calls
- Media (audio/video) goes directly between the two browsers, encrypted by WebRTC (DTLS-SRTP). It never passes through the API server.
- Call SETUP goes through the server's socket, but the SDP (which carries the DTLS fingerprints) and every network candidate (which contains IP addresses) are encrypted in the browser with the pairwise chat key (`src/lib/callcrypto.js`). The server only checks sizes. A malicious server therefore cannot swap fingerprints to intercept a call, and does not learn IP addresses.
- The server sees: who called whom, when, for how long the call rang or lasted. No call history is stored.
- Rules enforced by the server: you can only call people you have chatted with or added as a contact; one call per person; blocked, offline or busy people produce a normal-looking "Calling…" then "No answer" for the caller.
- A video call without an available camera continues as an audio call.

### Calls across networks
Two browsers on the same machine or network connect directly. Across the internet most connections need STUN and often TURN. The API server hands them out from environment variables in `server/.env` (nothing is configured by default, so no third party sees users' addresses):

STUN_URLS=stun:stun.example.org:3478
TURN_URLS=turn:turn.example.org:3478?transport=udp
TURN_SECRET=<the use-auth-secret of your coturn server>

TURN credentials are generated per user and expire after one hour. Running your own coturn is the privacy-preserving choice; a public STUN server learns the callers' public addresses.

### Browser requirements
HTTPS (or localhost) for camera/microphone, `RTCPeerConnection`, `MediaRecorder` for voice notes. The Content-Security-Policy must allow `blob:` for `media-src`/`img-src`, `data:` for `img-src` (QR code) and `connect-src` for the API origin and its WebSocket.

## Security page
`src/pages/Security.jsx` only draws the modules in `src/plugins/securitySections/*.jsx` in file-name order: checkup, two-factor (QR made in the browser), devices and activity, passphrase, username, data export, account deletion. To add a section, add a file there that exports a default component.

<!-- File: docs/FRONTEND-CALLS-SECURITY.md -->
<!-- End of file -->