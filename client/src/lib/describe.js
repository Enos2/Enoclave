// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/describe.js
// Purpose : Turns an error into a short sentence a person can act on, shared by
//           every screen that talks to the server. A session that ended (401
//           "Unauthorized") says so; any other 401 on an action that asks for the
//           passphrase or a code means that was wrong; a 429 says how many
//           minutes to wait when the server told us (Retry-After); other API
//           errors keep the server's message; anything else becomes its own
//           message or a generic sentence. The technical details are never shown.
// =============================================================================
import { ApiError } from './api.js';

export function describeError(err) {
  if (!(err instanceof ApiError)) return err?.message || 'Something went wrong.';
  if (err.status === 401 && err.message === 'Unauthorized') return 'Your session ended. Please log in again.';
  if (err.status === 401) return 'Wrong passphrase or code.';
  if (err.status === 429) {
    const minutes = err.data.retryAfter ? Math.ceil(err.data.retryAfter / 60) : null;
    return minutes ? `Too many attempts. Try again in about ${minutes} minute${minutes === 1 ? '' : 's'}.` : 'Too many attempts. Try again later.';
  }
  return err.message;
}

// File: client/src/lib/describe.js
// End of file