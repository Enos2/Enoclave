<!-- =========================================================================
Project : Enoclave - private, end-to-end encrypted web chat
File    : docs/API-day10.md
Purpose : API reference for the Day 10 features: voice/video call signaling and
          starred messages. Complements docs/API.md and API-day6..9.md; their
          conventions (cookie auth, Origin header, strict bodies, status codes)
          apply unchanged. Includes the exact call flow a frontend must
          implement and the security rule about encrypting the SDP.
========================================================================== -->
# Day 10 API additions

## Calls
Media goes directly between devices (WebRTC, DTLS-SRTP); the server only relays setup messages over the socket and stores nothing (no call history).

### HTTP `/api/calls`
| GET `/ice-servers` | | `{iceServers:[{urls, username?, credential?}], ttlSeconds}`; pass `iceServers` to `new RTCPeerConnection({iceServers})`; fetch fresh before every call; `no-store` |
|---|---|---|
Optional server environment variables (nothing is configured by default, so no third party sees users' addresses): `STUN_URLS` (comma-separated `stun:host:port`), `TURN_URLS` (comma-separated `turn:host:port?transport=udp`), `TURN_SECRET` (coturn `use-auth-secret` shared secret). TURN credentials expire after 1 hour.

### Socket events, client -> server (ack: `{ok}` or `{ok:false,error}`)
| `call:invite` `{to, kind:'audio'\|'video', offer:{type:'offer', sdp}}` | ack `{ok, callId}` |
|---|---|
| `call:answer` `{callId, answer:{type:'answer', sdp}}` | callee only |
| `call:reject` `{callId}` | callee, while ringing |
| `call:end` `{callId}` | hang up, or cancel while ringing |
| `call:ice` `{callId, candidate:{candidate, sdpMid?, sdpMLineIndex?, usernameFragment?}}` | max 100 per side |

### Socket events, server -> client
`call:incoming {callId, from, kind, offer}` | `call:answered {callId, answer}` | `call:ice {callId, candidate}` | `call:ended {callId, reason}` with reason `rejected | cancelled | ended | timeout | disconnected | answered_elsewhere`

### Client flow
1. Caller: `GET /ice-servers`, create the `RTCPeerConnection`, `createOffer`, `setLocalDescription`, emit `call:invite`. Send candidates with `call:ice` as they appear.
2. Callee devices all receive `call:incoming` (and candidates, possibly BEFORE the user answers: buffer them until `setRemoteDescription` is done). The answering device emits `call:answer`; the other devices get `call:ended` with `answered_elsewhere`.
3. Caller receives `call:answered`, sets the remote description, then applies buffered candidates. Candidates flow both ways until the call connects.
4. Either side emits `call:end` to hang up. Show "no answer" on `timeout` (45 s). Treat `disconnected` as a dropped call.

### SECURITY: encrypt the SDP
The SDP contains the DTLS fingerprints that protect the call. Encrypt the SDP (and each `candidate` string) with the pairwise message key (the same AES key used for 1-to-1 chat) and send the base64 ciphertext in the `sdp` / `candidate` fields; the server never parses them. Otherwise a malicious server could swap fingerprints and sit in the middle of the call.

### Rules
Only people you have chatted with or added as a contact can be called. One call per user. A callee who blocked the caller, is offline or is busy produces a normal-looking ring for the caller followed by `timeout`; the callee is not rung when blocked or busy. 5 invitations per minute. Errors you see: `You are already in a call`, `You blocked this user`, `You can only call people you have chatted with or added as a contact`. State is in memory: a server restart ends all calls, and one server instance is assumed.

## Starred messages `/api/starred` (private to you)
| GET `/?limit=` (1-200, default 100) | | `{starred:[{kind:'direct'\|'group', starredAt, message}]}`; message includes ciphertext; newest star first |
|---|---|---|
| PUT / DELETE `/direct/:messageId` | | star / unstar a direct message you took part in |
| PUT / DELETE `/group/:messageId` | | star / unstar a group message you could see |
Limit 500 per user (409). Starring twice is harmless. Messages you cannot see give 404. Stars vanish with their message and are hidden while you are not in the group. The server sees which message ids you starred (plaintext metadata).

## New realtime event (server -> your own devices)
`starred:updated {kind, messageId, starred}`

<!-- File: docs/API-day10.md -->
<!-- End of file -->