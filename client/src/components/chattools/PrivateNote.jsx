// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/chattools/PrivateNote.jsx
// Purpose : "Private note" under the chat header: write something to remember about this
//           person or group. Only this device sees it.
// =============================================================================
import { useState } from 'react';
import { loadNote, MAX_NOTE, noteKey, saveNote } from '../../lib/notes.js';
import { useStore } from '../../lib/store.js';

export default function PrivateNote({ ctx }) {
  const me = useStore((s) => s.me?.id);
  const key = noteKey(me, ctx.kind, ctx.id);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(() => loadNote(key));

  function change(e) {
    setText(e.target.value);
    if (!saveNote(key, e.target.value)) ctx.setError('The note could not be saved in this browser.');
  }

  return (
    <div className="private-note">
      <button type="button" className="link small" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        📝 Private note{text.trim() && !open ? ' •' : ''}
      </button>
      {open && (
        <>
          <textarea value={text} maxLength={MAX_NOTE} rows={3} onChange={change} aria-label="Private note" />
          <span className="muted small">Saved unencrypted on this device only. Never sent.</span>
        </>
      )}
    </div>
  );
}

// File: client/src/components/chattools/PrivateNote.jsx
// End of file
