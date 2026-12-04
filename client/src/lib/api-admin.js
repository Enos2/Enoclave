// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/api-admin.js
// Purpose : The client for the administrator endpoints (/api/admin and
//           /api/admin-stats). Every one of them answers 404 to people who are not
//           administrators, so the API cannot be discovered; the Admin console only
//           shows itself to admins, and the server is the real gate. stats() and
//           health() are the dashboard numbers (aggregates only, never names or
//           messages). reports({status, flagged, before, limit}) lists reports,
//           report(id) gives one with its evidence, resolve(id, status, note) closes
//           it for good as 'actioned' or 'dismissed'. users(q) searches accounts with
//           their open-report counts; suspend(userId, durationSeconds, reason,
//           reportId?) suspends for 60 seconds up to one year (null = permanent: the
//           field is required so a permanent ban is never accidental) and also
//           closes the linked report; unsuspend(userId) lifts it. actions(limit) is
//           the audit trail of every moderation decision.
// =============================================================================
import { callApi as call } from './http.js';

const e = encodeURIComponent;
const qs = (o = {}) => {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== null) s.set(k, String(v));
  const t = s.toString();
  return t ? `?${t}` : '';
};

export const adminApi = {
  stats: () => call('GET', '/admin-stats'),
  health: () => call('GET', '/admin-stats/health'),
  reports: (params) => call('GET', `/admin/reports${qs(params)}`),
  report: (id) => call('GET', `/admin/reports/${e(id)}`),
  resolve: (id, status, note) => call('POST', `/admin/reports/${e(id)}/resolve`, { status, ...(note ? { note } : {}) }),
  users: (q) => call('GET', `/admin/users${qs({ q })}`),
  suspend: (userId, durationSeconds, reason, reportId) =>
    call('POST', `/admin/users/${e(userId)}/suspend`, { durationSeconds, reason, ...(reportId ? { reportId } : {}) }),
  unsuspend: (userId) => call('DELETE', `/admin/users/${e(userId)}/suspension`),
  actions: (limit = 100) => call('GET', `/admin/actions${qs({ limit })}`),
};

// File: client/src/lib/api-admin.js
// End of file