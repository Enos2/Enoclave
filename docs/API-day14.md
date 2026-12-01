<!-- =========================================================================
Project : Enoclave - private, end-to-end encrypted web chat
File    : docs/API-day14.md
Purpose : API reference for the Day 14 changes: announcement-only groups, and
          the tightened rules for delivery ticks, read receipts and typing
          toward strangers. Complements docs/API.md and API-day6..13.md; their
          conventions (cookie auth, Origin header, strict bodies, status codes)
          apply unchanged.
========================================================================== -->
# Day 14 API additions

## Group settings `/api/group-settings`
| GET `/:groupId` | | `{settings:{announcementOnly}}` for any member; 404 for non-members |
|---|---|---|
| PUT `/:groupId` | `{announcementOnly: boolean}` | group admins only (403 members, 404 non-members) |
In an **announcement-only** group only admins can post messages and create polls; members can still read, react, vote and star.
- A non-admin `group:send` is answered `{ok:false, error:"Only admins can post in this group."}`.
- A non-admin `POST /api/polls/groups/:id` gets `403 "Only group admins can post in an announcement-only group"`.
- Changes are pushed to all members as `group:updated {groupId, type:'settings_changed', announcementOnly}`; hide the composer for non-admins when it is on.
Up to 50 members (the normal group limit).

## Stricter signals toward strangers (behaviour change, no new endpoint)
If the recipient's `whoCanMessage` is `requests` or `contacts`, a STRANGER (not a contact, never messaged by the recipient, request not accepted) receives **no** delivery ticks (`message:delivered`), **no** read receipts (`receipt:read`, and `GET /receipts/direct/:peerId` returns `theirs: null`) and **no** typing (`typing:update`). Everything starts working as soon as the recipient accepts, replies or adds them as a contact; earlier reads become visible then. Recipients with the default setting are unaffected.
Remaining ambiguity (by design): at the default `everyone` policy a blocked sender still never gets ticks, which looks the same as a recipient who is offline or has receipts off.

<!-- File: docs/API-day14.md -->
<!-- End of file -->