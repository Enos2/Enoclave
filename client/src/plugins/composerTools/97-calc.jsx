// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/composerTools/97-calc.jsx
// Purpose : When the message is a sum starting with "=", offers to replace it with the answer.
// =============================================================================
import { calculate } from '../../lib/calc.js';

export default function CalcTool({ text, clear, insert }) {
  const result = calculate(text.trim());
  if (result === null) return null;
  return (
    <button type="button" className="link small" onClick={() => { clear(); insert(String(result)); }}>
      🧮 Use {result}
    </button>
  );
}

// File: client/src/plugins/composerTools/97-calc.jsx
// End of file
