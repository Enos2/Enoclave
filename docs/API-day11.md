<!-- =========================================================================
Project : Enoclave - private, end-to-end encrypted web chat
File    : docs/API-day11.md
Purpose : API reference for the Day 11 features: username change, the admin
          statistics dashboard and delivery receipts. Complements docs/API.md
          and API-day6..10.md; their conventions (cookie auth, Origin header,
          strict bodies, status codes) apply unchanged.
========================================================================== -->
# Day 11 API additions

## Profile `/api/profile`
| GET `/` | | `{profile:{username, usernameChangedAt, nextChangeAt, canChangeUsername}}` |
|---|---|---|
| PUT `/username` | `{password, username}` | `{ok, username, nextChangeAt}` |
Rules: the passphrase is re-checked (5 failures per 15 minutes lock it: 429 + `Retry-After`); the name must be 3-24 characters `[a-z0-9_]`; 400 if it is your current name; 409 `Username unavailable` if taken; 409 with `nextChangeAt` if you changed it in the last 30 days.
Sessions, contacts, groups, messages and verifications follow the account id and are unaffected. Other people see the new name when they next load it. The old name is free for anyone immediately: rely on verified contacts and safety numbers, not names.

## Admin statistics `/api/admin-stats` (admins only, 404 for everyone else)
| GET `/` | | `{stats:{generatedAt, users:{total,last24h,last7d,suspended,withTwoFactor}, activity:{activeSessions,activeUsers24h,messages24h,groupMessages24h}, content:{groups,filesBytes,scheduledPending}, moderation:{openReports,flaggedReports}}}` |
|---|---|---|
| GET `/health` | | `{health:{ok, uptimeSeconds, node, environment, memoryMb, database:{ok, latencyMs, pool:{total,idle,waiting}}}}` |
Aggregates only: no user names, ids, messages or keys. `no-store`.

## Delivery receipts (realtime)
Client -> server: `message:delivered {ids: [1-50 message ids]}` -> ack `{ok}`. Emit it for direct messages your device has received (batch a backlog after reconnecting; deduplicate by id on the sender side).
Server -> sender: `message:delivered {id, by, at}`.
Sent only if the message was addressed to the caller, both people have read receipts ON (delivery follows that switch) and neither blocked the other. Nothing is stored. The ack is always `{ok:true}` for a valid request, so ids and settings cannot be probed.

## New realtime events
`profile:updated {username}` (to your own devices) | `message:delivered {id, by, at}`

<!-- File: docs/API-day11.md -->
<!-- End of file -->