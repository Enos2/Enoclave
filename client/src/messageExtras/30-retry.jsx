// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/messageExtras/30-retry.jsx
// Purpose : "Try again" and "Discard" under a message that was not sent.
// =============================================================================
import { discard, retry } from '../actions/retry.js';

export default function RetryFailed({ m, ctx }) {
  if (m.status !== 'failed') return null;
  return (
    <div className="retry-row">
      <button type="button" className="link small" onClick={() => retry(ctx.kind, ctx.id, m).catch((err) => ctx.setError(err.message))}>
        Try again
      </button>
      <button type="button" className="link small" onClick={() => discard(ctx.kind, ctx.id, m.id)}>
        Discard
      </button>
    </div>
  );
}

// File: client/src/messageExtras/30-retry.jsx
// End of file
