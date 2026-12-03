// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/send.js
// Purpose : One function to send a message to whichever chat is open:
//           sendTo(target, text, opts) with target = { kind: 'direct' | 'group',
//           id }. It dispatches to the direct-message or group-message sender
//           (actions/direct.js, actions/groups.js), which encrypt, show the
//           message at once and handle the server's acknowledgement. The text may
//           be plain text or a typed payload (lib/payload.js). Returns true when
//           the server accepted the message; false when it was refused (the
//           message then shows as "Not sent" in the chat).
// =============================================================================
import { sendMessage } from './direct.js';
import { sendGroupMessage } from './groups.js';

export function sendTo(target, text, opts = {}) {
  return target.kind === 'group' ? sendGroupMessage(target.id, text, opts) : sendMessage(target.id, text, opts);
}

// File: client/src/actions/send.js
// End of file