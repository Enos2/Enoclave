// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/98-unsaved.jsx
// Purpose : Asks the browser to confirm before the tab is closed or reloaded while a draft or
//           an unsent message would be lost. It draws nothing.
// =============================================================================
import { useEffect } from 'react';
import { getState } from '../lib/store.js';
import { hasUnsaved } from '../lib/unsaved.js';

export default function UnsavedWarning() {
  useEffect(() => {
    function onLeave(e) {
      if (!hasUnsaved(getState())) return;
      e.preventDefault();
      e.returnValue = ''; // older browsers need this as well
    }
    window.addEventListener('beforeunload', onLeave);
    return () => window.removeEventListener('beforeunload', onLeave);
  }, []);

  return null;
}

// File: client/src/sidebar/98-unsaved.jsx
// End of file
