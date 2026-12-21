// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/98-toasts.jsx
// Purpose : Draws the in-app notices (actions/toasts.js) in the corner of the
//           window through a React portal, above everything and on every screen size.
//           Each is a link that opens the chat it is about, with a ✕ to dismiss it. The
//           area is a polite live region, so screen readers announce new notices
//           without interrupting. Nothing is drawn when there are none.
// =============================================================================
import { createPortal } from 'react-dom';
import { dismissToast } from '../actions/toasts.js';
import { useStore } from '../lib/store.js';

export default function Toasts() {
  const list = useStore((s) => s.toasts.list);
  if (!list.length) return null;
  return createPortal(
    <div className="toasts" role="status" aria-live="polite">
      {list.map((t) => (
        <div key={t.id} className="toast">
          <a href={t.href} onClick={() => dismissToast(t.id)}>{t.text}</a>
          <button type="button" className="ghost tiny" onClick={() => dismissToast(t.id)} aria-label="Dismiss">✕</button>
        </div>
      ))}
    </div>,
    document.body
  );
}

// File: client/src/sidebar/98-toasts.jsx
// End of file