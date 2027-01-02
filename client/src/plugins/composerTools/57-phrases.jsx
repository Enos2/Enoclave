// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/composerTools/57-phrases.jsx
// Purpose : The 💬 button: inserts one of the saved phrases into the message box. It is hidden
//           while there are none.
// =============================================================================
import { useState } from 'react';
import { loadPhrases } from '../../lib/phrases.js';
import { useStore } from '../../lib/store.js';

export default function PhraseTool({ disabled, insert }) {
  const [open, setOpen] = useState(false);
  const me = useStore((s) => s.me?.id);
  const list = loadPhrases(me);
  if (!list.length) return null;

  return (
    <span className="phrase-tool">
      <button type="button" className="ghost tool" disabled={disabled} aria-expanded={open} aria-label="Saved phrases" title="Saved phrases" onClick={() => setOpen((v) => !v)}>
        💬
      </button>
      {open && list.map((phrase) => (
        <button key={phrase} type="button" className="link small phrase" onClick={() => { insert(phrase); setOpen(false); }}>
          {phrase}
        </button>
      ))}
    </span>
  );
}

// File: client/src/plugins/composerTools/57-phrases.jsx
// End of file
