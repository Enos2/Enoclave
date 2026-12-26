// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/messageActions/85-details.jsx
// Purpose : "Details" in a message's menu: opens, inside the menu, the exact time it was
//           sent and, where they apply, when it was edited and when it disappears.
// =============================================================================
import { useState } from 'react';
import { detailRows } from '../lib/details.js';

export default function DetailsAction({ m }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className="menu-item" aria-expanded={open} onClick={() => setOpen(!open)}>
        ℹ️ Details
      </button>
      {open && (
        <dl className="message-details">
          {detailRows(m).map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </>
  );
}

// File: client/src/messageActions/85-details.jsx
// End of file
