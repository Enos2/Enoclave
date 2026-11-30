<!-- =========================================================================
Project : Enoclave - private, end-to-end encrypted web chat
File    : docs/API-day13.md
Purpose : API reference for the Day 13 features: the "who can add me to groups"
          control, and the additions to the data export and security checkup.
          Complements docs/API.md and API-day6..12.md; their conventions
          (cookie auth, Origin header, strict bodies, status codes) apply
          unchanged.
========================================================================== -->
# Day 13 API additions

## Group-add privacy `/api/group-privacy`
| GET `/` | | `{groupPrivacy:{whoCanAdd}}` |
|---|---|---|
| PUT `/` | `{whoCanAdd: everyone\|contacts\|nobody}` | `{groupPrivacy}` |
- `everyone` (default): any group admin can add you.
- `contacts`: only people you know can add you (your contacts, people you have messaged, people whose message request you accepted).
- `nobody`: nobody can add you. You can still join by opening an invite link and waiting for an admin to approve: asking to join is consent.
The rule applies when creating a group with you in it, adding you to a group, and approving join requests that you did not make.
A refused add always returns the generic **409 "One or more users cannot be added"**, identical for a restricted, blocked, unknown or full-up user: the setting is never revealed to the person trying.

## Account changes
`POST /api/account/export` now also contains: `privacy {who_can_message, discoverable}`, `groupPrivacy {who_can_add}`, `verifiedContacts [{username, verified_at, still_current}]`, `messageRequestsReceived [{sender_username, state, attempts, created_at}]`, `starredCount`, `polls {created, voted}` and `profile.username_changed_at`.
`GET /api/account/security` has a new check `verified_keys`: `warn` (-15 points) when someone you verified changed their key, `ok` when all verified contacts are unchanged, `info` when you verified nobody. It also shows informational notes `strangers` (anyone can message you) and `discoverable` (you appear in username search) when those are on.

## New realtime event (to your own devices)
`group-privacy:updated {whoCanAdd}`

<!-- File: docs/API-day13.md -->
<!-- End of file -->