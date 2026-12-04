// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/http.js
// Purpose : A generic JSON call to the API for modules that add their own
//           endpoint groups without editing lib/api.js: callApi(method, path,
//           body) sends the request with the login cookie (credentials:
//           'include'), JSON in and out, under "/api". Every failure becomes an
//           ApiError carrying the HTTP status, the server's message and the parsed
//           body plus retryAfter (seconds, from the Retry-After header of a 429); a
//           network failure becomes ApiError status 0. (lib/api-push.js predates
//           this file and has its own copy of the same logic.)
// =============================================================================
import { ApiError } from './api.js';
import { API_BASE } from './config.js';

export async function callApi(method, path, body) {
  let res;
  try {
    res = await fetch(`${API_BASE}/api${path}`, {
      method,
      credentials: 'include',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check your connection and try again.');
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty or non-JSON body */
  }
  if (!res.ok) {
    throw new ApiError(res.status, data?.error || `Request failed (${res.status})`, { ...(data ?? {}), retryAfter: Number(res.headers.get('retry-after')) || null });
  }
  return data;
}

// File: client/src/lib/http.js
// End of file