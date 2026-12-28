// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/Spoiler.jsx
// Purpose : Hidden text in a message, shown after a tap.
// =============================================================================
import { useState } from 'react';

export default function Spoiler({ children }) {
  const [shown, setShown] = useState(false);
  if (shown) return <span className="spoiler shown">{children}</span>;
  return (
    <button type="button" className="spoiler" onClick={() => setShown(true)} aria-label="Show hidden text">
      ▒▒▒▒
    </button>
  );
}

// File: client/src/components/Spoiler.jsx
// End of file