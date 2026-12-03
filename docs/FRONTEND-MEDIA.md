<!-- =========================================================================
Project : Enoclave - private, end-to-end encrypted web chat
File    : docs/FRONTEND-MEDIA.md
Purpose : How attachments, voice notes, scheduled messages and polls work in the
          web app, for security review and for anyone extending it: the typed
          message format, how files are encrypted and fetched, the limits, the
          new plug-in slots, and what the server can and cannot see.
========================================================================== -->
# Attachments, voice notes, scheduled messages and polls

## Typed messages
A message's plaintext is either plain text, or the marker U+0001 followed by JSON `{ v:1, t:'file'|'voice', id, key, iv, mime, size, name|dur }`. The decoder (`src/lib/payload.js`) validates every field strictly; anything invalid shows as "Unsupported message". Typed text has the marker removed so nobody can type a fake attachment.

## Files and voice notes
1. A random AES-256-GCM key and IV are made per file; the data (with a 4-byte length header, padded to at least 12 bytes) is encrypted in the browser.
2. `POST /files/init` (permission, blocks, 500 MB quota), then `PUT /files/:id/content` uploads the ciphertext.
3. A normal encrypted chat message carries `id`, `key`, `iv`, name/size/type.
4. To open: signed 60-second link, download, decrypt, save as a plain binary. Only PNG/JPEG/GIF/WebP images can be shown inline, as `<img>`, after a click.
Limits: files 25 MB, voice notes 10 MB (2 minutes recorded), 20 uploads a minute, 500 MB stored per user. Files live 30 days or as long as the message's disappearing timer.
The server sees: who uploaded for whom, the size, the time. It cannot see names, types or contents.

## Scheduled messages (direct chats only)
Encrypted now with the recipient's current key, stored as ciphertext, delivered by the server at the time. Settings are checked at delivery (blocked, "only people I know", request limit): failures reach the sender as `scheduled:failed`. If the recipient replaces their key before delivery the message cannot be read.

## Polls (groups)
Question and options are ONE ciphertext encrypted with the group key of the current epoch (max 2800 bytes). The server knows the option count, tallies and who voted; for anonymous polls it stores no link between voter and choice.

## Plug-in slots
`src/plugins/<name>/*.jsx` is a slot named `<name>`, read with `plugins('<name>')` from `src/lib/slots.js`. In use: `composerTools` (buttons in the message box; props `{ ctx, disabled, onError, text, clear, opts }`) and `messageBodies` (a module exports `kind` and a component `({ p, m, ctx })`).

## Production notes
The Content-Security-Policy must allow `blob:` for `img-src` and `media-src` (decrypted images and audio are played from blob URLs) and `connect-src` for the API.

<!-- File: docs/FRONTEND-MEDIA.md -->
<!-- End of file -->