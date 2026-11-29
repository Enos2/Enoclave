<!-- =========================================================================
Project : Enoclave - private, end-to-end encrypted web chat
File    : docs/API-day9.md
Purpose : API reference for the Day 9 features: group polls and verified
          contacts. Complements docs/API.md and API-day6/7/8.md; their
          conventions (cookie auth, Origin header, strict bodies, status codes)
          apply unchanged.
========================================================================== -->
# Day 9 API additions

## Polls `/api/polls`
The client encrypts `{question, options[]}` with the group key and sends only ciphertext.
| POST `/groups/:groupId` | `{epoch, ciphertext, iv, optionCount 2-10, anonymous?, closesInSeconds? 60..2592000}` | 201 `{poll}`; any member; epoch must be the group's current one |
|---|---|---|
| GET `/groups/:groupId?status=open\|closed\|all&limit=` | | `{polls:[...]}` with `tallies`, `totalVotes`, `closed`, `hasVoted`, `myChoice` |
| GET `/:id` | | `{poll, voters?}`; `voters:[{userId,choice}]` only for NON-anonymous polls |
| PUT `/:id/vote` | `{option}` | `{ok, tallies}`; normal polls allow changing your vote, anonymous polls do not (409) |
| POST `/:id/close` | | creator or group admin; 409 if already closed |
| DELETE `/:id` | | creator or group admin |
Limits: 20 open polls per group, 10 created per user per hour. Polls close automatically at `closesAt`. Anonymous polls store that you voted but never what you chose. Errors: 404 not a member / not visible to you, 403 not creator or admin, 409 closed / wrong epoch / group needs a rekey.

## Verified contacts `/api/verifications`
Fingerprint = lowercase hex SHA-256 of the UTF-8 text `"<x>.<y>"` from the person's public key JWK.
| GET `/` | | `{verifications:[{userId,username,verifiedAt,verifiedFingerprint,currentFingerprint,current,keyChanged}]}` |
|---|---|---|
| GET `/:peerId` | | the same for one person, or `{verified:false}` |
| PUT `/:peerId` | `{fingerprint}` | 409 if it is not their current key (it changed); 400 if yourself |
| DELETE `/:peerId` | | remove |
`keyChanged: true` means the person's key changed after you verified them: show a prominent warning and ask to compare safety numbers again. Private to you; the other person is never told.

## New realtime events (server -> client)
`poll:new {groupId, poll}` | `poll:updated {groupId, pollId, tallies, totalVotes}` | `poll:closed {groupId, pollId, tallies, totalVotes}` (the final result, also sent when the deadline passes) | `poll:deleted {groupId, pollId}`

<!-- File: docs/API-day9.md -->
<!-- End of file -->