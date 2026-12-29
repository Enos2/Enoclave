// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/messageActions/37-select.jsx
// Purpose : "Select" in a message's menu: adds it to (or removes it from) the messages to copy.
// =============================================================================
import { toggleSelected } from '../lib/selection.js';
import { useStore } from '../lib/store.js';

export default function SelectAction({ m, ctx, tools }) {
  const chat = `${ctx.kind}:${ctx.id}`;
  const chosen = useStore((s) => s.selection.chat === chat && s.selection.ids.includes(m.id));
  if (m.undecryptable || m.burn) return null;
  return (
    <button type="button" className="menu-item" onClick={() => { tools.close(); toggleSelected(chat, m.id); }}>
      {chosen ? '☑ Unselect' : '☐ Select'}
    </button>
  );
}

// File: client/src/messageActions/37-select.jsx
// End of file
