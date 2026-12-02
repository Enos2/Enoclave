// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/main.jsx
// Purpose : Entry point of the web app. Mounts <App /> inside an error boundary
//           (so a bug shows a readable message with a reload button instead of a
//           blank page) and loads the global stylesheet. All feature modules
//           (pages, sidebar sections, socket event handlers) are discovered
//           automatically by lib/registry.js, so this file never changes when
//           features are added.
// =============================================================================
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);

// File: client/src/main.jsx
// End of file