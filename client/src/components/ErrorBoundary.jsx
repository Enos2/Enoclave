// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/ErrorBoundary.jsx
// Purpose : Catches an unexpected error anywhere below it and shows a short,
//           readable message with a "Reload" button instead of a blank page. The
//           technical details go to the browser console only. It never shows the
//           error text to the user, because it could contain internal details.
//           (React requires a class component for this.)
// =============================================================================
import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error('[ui] unexpected error:', error, info?.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="splash">
        <div className="card">
          <h2>Something went wrong</h2>
          <p className="muted">The app hit an unexpected problem. Your messages are safe. Reloading usually fixes it.</p>
          <button type="button" onClick={() => window.location.reload()}>
            Reload
          </button>
        </div>
      </div>
    );
  }
}

// File: client/src/components/ErrorBoundary.jsx
// End of file