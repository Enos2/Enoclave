// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/chattools/ChatSummary.jsx
// Purpose : "Chat summary": counts for the messages on screen, worked out on this device.
// =============================================================================
import { useState } from 'react';
import { useStore } from '../../lib/store.js';
import { summarize } from '../../lib/summary.js';

export default function ChatSummary({ ctx }) {
  const [open, setOpen] = useState(false);
  const messages = useStore((s) => s[ctx.kind === 'group' ? 'groups' : 'direct'].messages[ctx.id]);
  const t = open ? summarize(messages ?? []) : null;

  return (
    <div className="chat-summary">
      <button type="button" className="link small" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        📊 Chat summary
      </button>
      {t && (
        <p className="muted small summary-line">
          On screen: {t.messages} messages ({t.mine} from you, {t.theirs} from others), {t.files} files, {t.voice} voice notes.
        </p>
      )}
    </div>
  );
}

// File: client/src/components/chattools/ChatSummary.jsx
// End of file
