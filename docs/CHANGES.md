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
- Tap the quoted part of a reply to jump to the original
- A "Draft" marker on chats and groups
- A box to filter the chat and group lists by name
- Replies can be edited
- Code blocks, emoji shortcodes and a "Files and links" list per chat
- Settings for message text size and a privacy blur
- ||Spoilers||, a Copy button on code blocks, and Ctrl+K to jump to a chat
- *bold*, _italic_ and `code` in messages; Escape cancels a reply
- A character counter near the limit, picture previews before sending, and a
  "Latest" button after scrolling up
- Alt + Up / Down to switch chats
- A warning before closing a tab with a draft or unsent message
- Paste or drag files into a chat (always asks before sending)
- Search can load older messages
- A setting for whether Enter sends
- Location and camera details are removed from JPEG, PNG and WebP pictures
  before sending 
  and from HEIC photos and MP4/MOV videos (not GPS recorded as its own track)
- Go to date, a shortcuts list, link-tracking removal and a card-number warning
- Password button, blur after inactivity, saved phrases, private notes
- Read aloud, chat summary, reminders, a new-message sound, Ctrl+F search
- A button that deletes notes and preferences from the device
- Search across opened chats, a quick calculator, accent colour and compact spacing
- Select several messages and copy them; coin, dice and date-and-time buttons

## Fixed
- Code blocks in burn messages still had a Copy button
- Saved phrases were shared by every account in a browser (the old shared list
  is removed); notes, reminders and phrases outlived a deleted account
- Reminders were lost on reload; Ctrl+F was missing from the shortcuts list
- Pasted files were thrown away when switching chats; the message sound only
  worked for the open chat
- Text that was hard to read: accent-coloured links and the time under your own
  messages in the dark theme
- The privacy blur missed the Starred page; pasted files that were not sent
  were lost on reload without a warning
- Spoilers showed in chat search and on the Starred page; burn messages could
  be copied, forwarded or quoted into permanent ones; the privacy blur missed pins, search results, notes and drafts
- Three search boxes in the sidebar: filtering and message search share one
- Settings: labels sit beside their checkboxes; no second "Appearance" heading
- Too many buttons above the message box: the less used ones are behind ➕
- The tool buttons squeezed the message box to a few characters wide
- The server test runner reported failure when every suite passed
- Unsent messages vanished after reconnecting or reopening a chat
- Receiving a busy chat could block your own replies
- Messages arriving while a chat loaded could be lost from the screen
- Retrying could store a message twice
- A failed send erased newer typing, or lost the text after leaving the chat
- Older messages you had loaded disappeared after a reconnect
- Scheduling a reply sent it as an ordinary message and left the reply open
- Files and voice notes sent with "burn after reading" chosen were permanent
- The microphone could stay on after a double click or leaving the chat

## Deploying
Deploy the server before the web app: a retry now sends a `retry` flag that the
old server refuses.

## How it was checked (one local machine, not CI)
135 unit tests and all 49 browser scenarios passed on the development server.
The browser was a substitute Chromium build with a fake microphone. Server code
is unchanged since the server suites last passed. Not checked: a real phone, a
real microphone or real sound output.

<!-- File: docs/CHANGES.md -->
<!-- End of file -->
