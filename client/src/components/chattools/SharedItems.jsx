// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/chattools/SharedItems.jsx
// Purpose : "Files and links": a list of what was shared among the messages on screen.
//           Choosing one jumps to its message. Everything is worked out on this device.
// =============================================================================
import { useState } from 'react';
import { sharedItems } from '../../lib/shared.js';
import { useStore } from '../../lib/store.js';

export default function SharedItems({ ctx }) {
  const [open, setOpen] = useState(false);
  const messages = useStore((s) => s[ctx.kind === 'group' ? 'groups' : 'direct'].messages[ctx.id]);
  const items = open ? sharedItems(messages ?? []) : [];

  function jump(id) {
    const el = document.getElementById(`m-${id}`);
    el?.scrollIntoView({ block: 'center' });
    el?.classList.add('flash');
    setTimeout(() => el?.classList.remove('flash'), 1600);
  }

  return (
    <div className="shared-items">
      <button type="button" className="link small" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        🔗 Files and links
      </button>
      {open && items.length === 0 && <p className="muted small">Nothing shared in the messages on screen.</p>}
      <ul>
        {items.map((item, i) => (
          <li key={`${item.id}-${i}`}>
            <button type="button" className="link small shared-item" onClick={() => jump(item.id)}>
              {item.type === 'file' ? '📄' : '🔗'} {item.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// File: client/src/components/chattools/SharedItems.jsx
// End of file
