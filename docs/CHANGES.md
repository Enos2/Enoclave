<!-- =========================================================================
Project : Enoclave - private, end-to-end encrypted web chat
File    : docs/CHANGES.md
Purpose : What changed after commit 261bf08, what to watch when deploying it,
          and how it was checked.
========================================================================== -->
# Changes

## New
- Load older messages, and day dividers between messages
- Try again or discard a message that was not sent
- A "New messages" button that keeps your place while reading back
- Copy text and Details in the message menu
- A "Draft" marker on chats and groups
- Alt + Up / Down to switch chats
- A warning before closing a tab with a draft or unsent message
- Paste or drag files into a chat (always asks before sending)
- Search can load older messages
- A setting for whether Enter sends
- Location and camera details are removed from JPEG photos before sending
  (not from PNG, HEIC, WebP or video files)

## Fixed
- The server test runner reported failure when every suite passed
- Unsent messages vanished after reconnecting or reopening a chat
- Receiving a busy chat could block your own replies
- Messages arriving while a chat loaded could be lost from the screen
- Retrying could store a message twice
- A failed send erased newer typing, or lost the text after leaving the chat
- Older messages you had loaded disappeared after a reconnect
- Files and voice notes sent with "burn after reading" chosen were permanent
- The microphone could stay on after a double click or leaving the chat

## Deploying
Deploy the server before the web app: a retry now sends a `retry` flag that the
old server refuses.

## How it was checked (2026-12-26, one local machine, not CI)
All 15 server suites, 95 unit tests and all 25 browser scenarios passed
(the first 21 also against the production build). The browser was a substitute Chromium build with a fake
microphone. Not checked: a real phone or a real microphone.

<!-- File: docs/CHANGES.md -->
<!-- End of file -->
