// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/App.jsx
// Purpose : The root component. It starts the session check once on load
//           (actions/session.js boot: asks the server who is logged in and
//           whether this device holds the matching encryption key) and then
//           shows exactly one screen for the current phase: 'loading' (a splash
//           screen), 'signedOut' (login / register), 'keyConflict' (this
//           device's key is missing or was replaced by another device) or
//           'ready' (the chat shell). The phase lives in the shared store
//           (lib/store.js), so any module can move the app between screens.
// =============================================================================
import { useEffect } from 'react';
import { boot } from './actions/session.js';
import AuthPage from './components/AuthPage.jsx';
import KeyConflictPage from './components/KeyConflictPage.jsx';
import Shell from './components/Shell.jsx';
import { useStore } from './lib/store.js';

export default function App() {
  const phase = useStore((s) => s.phase);

  useEffect(() => {
    boot();
  }, []);

  if (phase === 'loading') return <div className="splash">Loading…</div>;
  if (phase === 'signedOut') return <AuthPage />;
  if (phase === 'keyConflict') return <KeyConflictPage />;
  return <Shell />;
}

// File: client/src/App.jsx
// End of file