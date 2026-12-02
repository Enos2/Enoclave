<!-- =========================================================================
Project : Enoclave - private, end-to-end encrypted web chat
File    : docs/FRONTEND-GROUPS.md
Purpose : How group encryption works in the web app, for security review: who
          creates keys, how they reach members, when a new key epoch is created,
          what each person can read afterwards, and what the server can and
          cannot see. Complements docs/FRONTEND.md.
========================================================================== -->
# Group encryption in the web app

## Keys
- Each group has one AES-256-GCM key per **epoch**. Messages record the epoch they were encrypted with; clients keep every epoch's key they received, so history stays readable.
- The key is created **in the browser** (32 random bytes). The server stores only *envelopes*: the key wrapped for one member with a key derived (ECDH + HKDF, separate label from message keys) from the wrapper's private key and the member's public key. The envelope also stores the wrapper's public key at that moment, so it can be opened even if the wrapper later changes key.

## Who creates a new epoch
Any change that could leak the old key to someone who should no longer have it sets `needs_rekey` on the server: a member removed or leaving, or a member replacing their device key. While it is set, **nobody can send**. An **admin's browser** notices (live event or on opening the group), creates a new key, wraps it for exactly the current members and posts it (`POST /groups/:id/rekey`). If two admins race, the second gets a conflict, reloads and uses the first one's key. If no admin is online, the group waits.

## What people can read
- A **new member** receives the current key when an admin adds or approves them: messages sent from then on (the server also hides older messages from them).
- A **removed member** keeps what they already received and the old keys, but gets no envelope for the new epoch.
- After **someone's device key changes**, they cannot open old envelopes (those were wrapped to their old key); they read again from the next epoch onward.

## What the server can see
Group name, membership, roles, epochs, message sizes and times, reactions, pins and who starred which message id. It cannot read message text, group keys or poll/announcement content.

## Not covered yet
Polls, typing, read receipts and burn-after-read in groups; admin deletion of others' messages; forward secrecy within an epoch.

<!-- File: docs/FRONTEND-GROUPS.md -->
<!-- End of file -->