// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/messageActions/20-edit.jsx
// Purpose : "Edit" in a message's ⋯ menu. Shown only when it can work: the
//           message is the user's own, readable on this device, PLAIN TEXT (files
//           and voice notes cannot be edited), not a burn-after-read message,
//           younger than 15 minutes (the server judges this with ITS clock and
//           also limits a message to 10 edits, so this check only hides a button
//           that would fail) and the chat supports editing (ctx.edit). Clicking it
//           turns the bubble into an inline editor (see components/Message.jsx);
//           the new text is encrypted on this device and replaces the old
//           ciphertext for everyone.
// =============================================================================
import { editableText } from '../lib/editable.js';

const WINDOW_MS = 15 * 60 * 1000;

export default function EditAction({ m, ctx, tools }) {
  if (!ctx.edit || !m.mine || m.undecryptable || m.burn || editableText(m.text) === null || Date.now() - m.createdAt > WINDOW_MS) return null;
  return (
    <button type="button" className="menu-item" onClick={tools.beginEdit}>
      ✎ Edit
    </button>
  );
}

// File: client/src/messageActions/20-edit.jsx
// End of file