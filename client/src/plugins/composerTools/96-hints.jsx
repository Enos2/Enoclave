// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/composerTools/96-hints.jsx
// Purpose : Gentle help while typing: a button that removes tracking from links, and a note
//           when the text holds what looks like a card number. Nothing is changed or blocked
//           unless the writer asks.
// =============================================================================
import { cleanLinks } from '../../lib/cleanlinks.js';
import { hasCardNumber } from '../../lib/sensitive.js';

export default function ComposeHints({ text, clear, insert }) {
  const cleaned = cleanLinks(text);
  const card = hasCardNumber(text);
  if (cleaned === text && !card) return null;

  return (
    <span className="compose-hints">
      {cleaned !== text && (
        <button type="button" className="link small" onClick={() => { clear(); insert(cleaned); }}>
          🧹 Remove link tracking
        </button>
      )}
      {card && (
        <span className="small" role="status">
          ⚠ This looks like a card number. Consider a burn-after-reading message.
        </span>
      )}
    </span>
  );
}

// File: client/src/plugins/composerTools/96-hints.jsx
// End of file