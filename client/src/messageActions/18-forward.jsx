// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/messageActions/18-forward.jsx
// Purpose : "↪ Forward" in the ⋯ menu of a message. Offered only for messages whose
//           text can be forwarded (lib/forwardutil.js: plain text and the words of a
//           reply; never files or voice messages, whose files belong to the chat they
//           were sent in). It opens the forward dialog (actions/forward.js), where the
//           user picks the chats; the text is encrypted again for each recipient.
// =============================================================================
import { openForward } from '../actions/forward.js';
import { forwardableText } from '../lib/forwardutil.js';

export default function ForwardAction({ m, tools }) {
  const text = m.undecryptable ? null : forwardableText(m.text);
  if (!text || m.burn) return null; // forwarding would make a permanent copy
  return (
    <button
      type="button"
      className="menu-item"
      onClick={() => {
        tools.close();
        openForward(text);
      }}
    >
      ↪ Forward
    </button>
  );
}

// File: client/src/messageActions/18-forward.jsx
// End of file