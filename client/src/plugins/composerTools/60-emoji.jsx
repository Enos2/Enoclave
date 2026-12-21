// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/composerTools/60-emoji.jsx
// Purpose : The 😊 button of the message box (a composerTools plug-in): a small
//           panel of 80 common emoji (lib/emoji.js); clicking one adds it to the text
//           being written (the message box passes an insert function), so several can
//           be added in a row; "Close" or the 😊 button hides the panel. The emoji are
//           plain characters inserted into the message text - nothing is loaded from
//           anywhere. The panel is a plain group of buttons, not a form, because it
//           lives inside the message box's own form (a form inside a form is invalid
//           HTML and makes browsers submit the outer one). The inserted emoji respects
//           the 3000-character limit.
// =============================================================================
import { useState } from 'react';
import { EMOJI } from '../../lib/emoji.js';

export default function EmojiTool({ disabled, insert }) {
  const [open, setOpen] = useState(false);
  if (!insert) return null;
  return (
    <span className="tool-wrap">
      <button type="button" className="ghost tool" disabled={disabled} onClick={() => setOpen((v) => !v)} title="Emoji" aria-label="Insert emoji" aria-expanded={open}>
        😊
      </button>
      {open && (
        <div className="tool-pop emoji-pop" role="group" aria-label="Emoji">
          <div className="emoji-grid">
            {EMOJI.map((e) => (
              <button key={e} type="button" className="emoji-btn" aria-label={e} onClick={() => insert(e)}>
                {e}
              </button>
            ))}
          </div>
          <button type="button" className="ghost" onClick={() => setOpen(false)}>Close</button>
        </div>
      )}
    </span>
  );
}

// File: client/src/plugins/composerTools/60-emoji.jsx
// End of file