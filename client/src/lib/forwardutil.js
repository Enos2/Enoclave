// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/forwardutil.js
// Purpose : Decides what of a message can be forwarded to another chat, pure and
//           tested in Node. forwardableText(plaintext) returns the text of a plain
//           message or of a reply (the quote is not forwarded, only the words), and
//           null for everything else: files and voice messages cannot be forwarded
//           because the file belongs to the chat it was uploaded to (the server
//           would refuse the new recipients) and its decryption key must not be
//           copied around; an unreadable, unsupported or empty message is not
//           forwardable either.
// =============================================================================
import { decodePayload } from './payload.js';

export function forwardableText(plaintext) {
  const p = decodePayload(plaintext);
  const text = p.kind === 'text' || p.kind === 'reply' ? p.text : null;
  return typeof text === 'string' && text.trim() ? text : null;
}

// File: client/src/lib/forwardutil.js
// End of file