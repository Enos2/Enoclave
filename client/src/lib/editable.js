// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/editable.js
// Purpose : What can be edited and how: a plain message as it is; a reply by its own text
//           only, keeping the quote it answers. Attachments cannot be edited.
// =============================================================================
import { asPlainText, decodePayload, encodeReply } from './payload.js';

// The text to put in the edit box, or null when this message cannot be edited.
export function editableText(payload) {
  const p = decodePayload(payload);
  return p.kind === 'text' || p.kind === 'reply' ? p.text : null;
}

// The new message body after the person changed that text.
export function withEditedText(payload, text) {
  const p = decodePayload(payload);
  const clean = asPlainText(text.trim());
  return p.kind === 'reply' ? encodeReply({ text: clean, re: p.re }) : clean;
}

// File: client/src/lib/editable.js
// End of file
