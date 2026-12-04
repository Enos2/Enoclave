// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/main.jsx
// Purpose : Entry point of the web app. Starts the installable-app machinery
//           (lib/pwa.js: service worker registration, the "install" prompt and
//           the handler that opens the right chat when a notification is
//           clicked), then mounts <App /> inside an error boundary (so a bug
//           shows a readable message with a reload button instead of a blank
//           page) and loads the global stylesheet. All feature modules (pages,
//           sidebar sections, socket event handlers, plug-ins) are discovered
//           automatically by lib/registry.js and lib/slots.js, so this file does
//           not change when features are added.
// =============================================================================
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { startPwa } from './lib/pwa.js';
import './styles.css';

startPwa();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);

// File: client/src/main.jsx
// End of file