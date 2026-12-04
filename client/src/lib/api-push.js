// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/api-push.js
// Purpose : The client for the push-notification endpoints of the API
//         (/api/push), kept in its own file so lib/api.js did not have to be
//         rewritten. It follows the same rules as lib/api.js: cookies are sent
//         (credentials: 'include'), JSON in and out, and every failure becomes an
//         ApiError with the status, the server's message and the parsed body.
//         config() asks whether the server has push on and for its public key;
//         subscribe(subscriptionJson) registers this browser (the object
//         PushSubscription.toJSON() produces); unsubscribe(endpoint) removes it;
//         test() asks the server to send a test notification to the user's
//         devices; list() shows the user's registered devices (push-service host
//         only).
// =============================================================================
import { ApiError } from './api.js';
import { API_BASE } from './config.js';

async function call(method, path, body) {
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

export const pushApi = {
  config: () => call('GET', '/push/config'),
  subscribe: (subscriptionJson) => call('PUT', '/push/subscription', subscriptionJson),
  unsubscribe: (endpoint) => call('DELETE', '/push/subscription', { endpoint }),
  test: () => call('POST', '/push/test', {}),
  list: () => call('GET', '/push/subscriptions'),
};

// File: client/src/lib/api-push.js
// End of file