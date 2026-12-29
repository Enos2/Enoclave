// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/chatPanels/48-selection.jsx
// Purpose : The bar shown while messages are selected: copy them as text, or cancel.
// =============================================================================
import { useEffect } from 'react';
import { clearSelected, transcript } from '../lib/selection.js';
import { useStore } from '../lib/store.js';

const NONE = [];

export default function SelectionBar({ ctx }) {
  const chat = `${ctx.kind}:${ctx.id}`;
  const ids = useStore((s) => (s.selection.chat === chat ? s.selection.ids : NONE));
  const messages = useStore((s) => s[ctx.kind === 'group' ? 'groups' : 'direct'].messages[ctx.id]) ?? NONE;
  const me = useStore((s) => s.me?.username);
  const peer = useStore((s) => s.direct.peers[ctx.id]?.username);

  useEffect(() => {
    const marked = ids.map((id) => document.getElementById(`m-${id}`)).filter(Boolean);
    marked.forEach((el) => el.classList.add('selected'));
    return () => marked.forEach((el) => el.classList.remove('selected'));
  }, [ids, messages]);

  if (!ids.length) return null;

  async function copy() {
    const nameOf = (m) => (m.mine ? me : ctx.kind === 'group' ? m.fromName ?? 'Former member' : peer ?? 'Them');
    try {
      await navigator.clipboard.writeText(transcript(messages, ids, nameOf));
      clearSelected();
    } catch {
      ctx.setError('Could not copy. Your browser may have blocked access to the clipboard.');
    }
  }

  return (
    <div className="selection-bar">
      <span>{ids.length} selected</span>
      <button type="button" className="link small" onClick={copy}>Copy selected</button>
      <button type="button" className="link small" onClick={clearSelected}>Cancel</button>
    </div>
  );
}

// File: client/src/chatPanels/48-selection.jsx
// End of file
