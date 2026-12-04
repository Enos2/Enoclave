<!-- =========================================================================
Project : Enoclave - private, end-to-end encrypted web chat
File    : docs/API-day15.md
Purpose : API reference and behaviour of Day 15: web push notifications.
          Complements docs/API.md and API-day6..14.md; their conventions (cookie
          auth, Origin header, strict bodies, status codes) apply unchanged.
========================================================================== -->
# Day 15 API additions: push notifications

## Configuration (server/.env, all optional)
`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (`mailto:` or `https://`): create with `npm run vapid -- mailto:you@example.com`. Without them push is off and `GET /api/push/config` says `enabled:false`. `PUSH_ALLOWED_HOSTS`: extra push-service hosts (comma-separated; exact or `*.suffix`).

## Routes `/api/push` (session required)
| GET `/config` | | `{enabled, publicKey}`; `publicKey` is the VAPID key for `pushManager.subscribe({applicationServerKey})` |
|---|---|---|
| PUT `/subscription` | `PushSubscription.toJSON()`: `{endpoint, expirationTime?, keys:{p256dh, auth}}` | `{ok}`; 400 for malformed data or an address that is not a known push service; 503 when push is off; idempotent; a browser registered by someone else moves to you; max 10 per user |
| DELETE `/subscription` | `{endpoint}` | `{ok}` always |
| GET `/subscriptions` | | `{subscriptions:[{id, host, createdAt}]}` |
| POST `/test` | | `{ok, sent}`; 404 when you have no registered device |

## When a push is sent
Only when the person has **no live connection** at that moment, for: a direct message (`type:'message'`, `chat` = sender id), a group message (`type:'group'`, `chat` = group id; never to the author), an incoming call (`type:'call'`, `chat` = caller id). Never for muted chats (calls ignore mute), never for logged-out, revoked or suspended sessions, never for messages the server dropped (blocked). Limits: one per person per chat per 15 s, ten per person per minute; calls are not limited.

## Payload
`{ "v": 1, "type": "message" | "group" | "call" | "test", "chat": "<uuid>" }` - nothing else, encrypted for the browser (RFC 8291). Message and group pushes expire after 1 day and replace an older undelivered one of the same chat (topic); calls expire after 30 s and are urgent.

## Security
The server only ever sends to known browser push services (fcm.googleapis.com, updates.push.services.mozilla.com, web.push.apple.com, *.push.apple.com, *.notify.windows.com): a client cannot aim the server at an internal address. Redirects are not followed; requests time out after 10 s.

## Limits
Needs ONE API process (online detection uses the in-memory realtime adapter). The push services learn that a notification was sent to a browser, when, and its size - not what it says.

<!-- File: docs/API-day15.md -->
<!-- End of file -->