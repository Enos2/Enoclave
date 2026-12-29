// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/composerTools/59-stamp.jsx
// Purpose : Puts the date, time and time zone into the message box.
// =============================================================================
import { timeStamp } from '../../lib/stamp.js';

export default function StampTool({ disabled, insert }) {
  return (
    <button type="button" className="ghost tool" disabled={disabled} aria-label="Insert the time now" title="Insert the time now" onClick={() => insert(timeStamp())}>
      🗓
    </button>
  );
}

// File: client/src/plugins/composerTools/59-stamp.jsx
// End of file
