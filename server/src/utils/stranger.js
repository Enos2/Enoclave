// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/utils/stranger.js
// Purpose : One SQL building block shared by the signal queries (delivery
//           ticks, read receipts, typing). signalsAllowed(recipient, sender)
//           returns a SQL condition that is true when the RECIPIENT is willing
//           to send signals (delivered / read / typing) to the SENDER: either
//           the recipient accepts messages from everyone (the default), or the
//           sender is KNOWN to the recipient - added as a contact, messaged by
//           the recipient, or an accepted message request. For a recipient who
//           only accepts requests or contacts, a STRANGER therefore gets no
//           signals at all, so a pending request cannot be told apart from a
//           blocked or declined one by watching for ticks or typing.
//           SECURITY NOTE: the two arguments are pasted into SQL text, so they
//           must be column references or parameter placeholders written in code
//           (for example "m.to_id" or "$2::uuid"), NEVER user input; the
//           function throws on anything else.
// =============================================================================
const EXPRESSION = /^(\$\d{1,2}::uuid|[a-z_]{1,20}\.[a-z_]{1,20})$/;

export function signalsAllowed(recipient, sender) {
  if (!EXPRESSION.test(recipient) || !EXPRESSION.test(sender)) {
    throw new Error('signalsAllowed: arguments must be SQL column or parameter expressions');
  }
  return `(
    COALESCE((SELECT who_can_message FROM privacy_settings WHERE user_id = ${recipient}), 'everyone') = 'everyone'
    OR EXISTS (SELECT 1 FROM contacts WHERE owner_id = ${recipient} AND contact_id = ${sender})
    OR EXISTS (SELECT 1 FROM messages WHERE from_id = ${recipient} AND to_id = ${sender})
    OR EXISTS (SELECT 1 FROM message_requests
               WHERE recipient_id = ${recipient} AND sender_id = ${sender} AND state = 'accepted')
  )`;
}

// File: server/src/utils/stranger.js
// End of file