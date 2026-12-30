// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/moretools/ChanceTool.jsx
// Purpose : Buttons that put a coin flip or a dice roll into the message box.
// =============================================================================
import { coin, die } from '../../lib/chance.js';

export default function ChanceTool({ disabled, insert }) {
  return (
    <>
      <button type="button" className="ghost tool" disabled={disabled} aria-label="Flip a coin" title="Flip a coin" onClick={() => insert(coin())}>🪙</button>
      <button type="button" className="ghost tool" disabled={disabled} aria-label="Roll a die" title="Roll a die" onClick={() => insert(die())}>🎲</button>
    </>
  );
}

// File: client/src/components/moretools/ChanceTool.jsx
// End of file
