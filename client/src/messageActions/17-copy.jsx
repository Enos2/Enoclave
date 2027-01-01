// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/messageActions/17-copy.jsx
// Purpose : "Copy text" in the menu of a text message or reply. It copies only what the
//           person can read on screen, never the raw payload of a file or voice message.
// =============================================================================
import { decodePayload } from '../lib/payload.js';

export default function CopyAction({ m, ctx, tools }) {
  if (m.undecryptable || m.burn) return null; // a burning message must not outlive itself
  const p = decodePayload(m.text);
  if (p.kind !== 'text' && p.kind !== 'reply') return null;

  async function copy() {
    tools.close();
    try {
      await navigator.clipboard.writeText(p.text);
    } catch {
      ctx.setError('Could not copy. Your browser may have blocked access to the clipboard.');
    }
  }

  return (
    <button type="button" className="menu-item" onClick={copy}>
      📋 Copy text
    </button>
  );
}

// File: client/src/messageActions/17-copy.jsx
// End of file
