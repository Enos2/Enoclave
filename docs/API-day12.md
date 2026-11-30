<!-- =========================================================================
Project : Enoclave - private, end-to-end encrypted web chat
File    : docs/API-day12.md
Purpose : API reference for the Day 12 features: privacy controls (who can
          message me, discoverability) and message requests. Complements
          docs/API.md and API-day6..11.md; their conventions (cookie auth,
          Origin header, strict bodies, status codes) apply unchanged. Includes
          the rules the frontend must follow to show requests correctly.
========================================================================== -->
# Day 12 API additions

## Privacy `/api/privacy`
| GET `/` | | `{privacy:{whoCanMessage, discoverable}}` |
|---|---|---|
| PUT `/` | `{whoCanMessage?: everyone\|requests\|contacts, discoverable?: boolean}` | `{privacy}`; at least one field |
- `everyone` (default): anyone can message you, as before.
- `requests`: a stranger can send up to **3** messages. They are delivered but wait as a request until you accept or decline.
- `contacts`: strangers cannot message you and get the error "This person only accepts messages from people they know." (identical whether or not they are blocked).
- A **stranger** is anyone you have not added as a contact, never messaged, and never accepted. People you know are never affected.
- `discoverable: false`: you do not appear in partial username searches; typing your exact username still finds you.
- Calls follow the same rule: if your policy is not `everyone`, only people you know can ring you.

## Message requests `/api/requests`
| GET `/` | | `{requests:[{senderId, username, messageCount, firstAt, lastAt}]}` (pending, from strangers, with messages waiting) |
|---|---|---|
| POST `/:senderId/accept` | | the sender can message and call freely; idempotent; 404 if unknown |
| POST `/:senderId/decline` | | `{ok, deletedMessages}`: their waiting messages are deleted; later messages are silently dropped; they are not told |
To stop someone for good use `/api/blocks`. Unanswered requests expire after 30 days (their waiting messages are deleted).

## Sending (socket `message:send`) now also answers
- success `{ok:true}` even when the message was silently dropped (recipient blocked you / declined you);
- `{ok:false, error}` for: you blocked them; "only accepts messages from people they know"; "has not accepted your message request yet" (after 3 unanswered messages, the same for pending, declined and blocked senders).

## Frontend guidance
- A conversation whose peer is in `GET /requests` is a **request**: show it in a Requests folder, do not notify like a normal message, offer Accept / Decline / Block. Refresh the list when `request:new` arrives (it is sent once, with the first message) and on `request:updated`.
- A `message:new` from an unknown peer may also be a request (scheduled messages do not send `request:new`): re-fetch `/requests`.
- When the user sends a reply or adds the sender as a contact, the conversation stops being a request automatically.
- Scheduled messages are judged at delivery time: `scheduled:failed {reason}` can now be `blocked`, `not_accepting` or `request_limit`.

## New realtime events
`request:new {from, at}` (to the recipient) | `request:updated {from, state: accepted|declined}` (to your own devices) | `privacy:updated {whoCanMessage, discoverable}` (to your own devices)

## Known limits
Group adds are not covered yet (an admin can still add you to a group); a stranger with a pending request can still send typing indicators.

<!-- File: docs/API-day12.md -->
<!-- End of file -->