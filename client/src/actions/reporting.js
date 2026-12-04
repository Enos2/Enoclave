// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/reporting.js
// Purpose : Reporting abuse to the moderators. It owns the 'report' slice: open
//           (is the report dialog showing), target (what is being reported: { scope:
//           'message' | 'user', chatKind: 'direct' | 'group', messageId, userId,
//           username, text } - text is a SAFE preview of the message, never raw
//           plaintext), busy, error and done. openReport(target) shows the dialog;
//           closeReport hides it; submitReport({ reason, note, includeText }) builds
//           the request (lib/reportutil.js), sends it and shows either the
//           confirmation or a plain-language reason it failed: already reported
//           (409), the message is gone (404), reporting is paused for this account
//           (403), too many reports (429). The reported person is never told.
// =============================================================================
import { api } from '../lib/api.js';
import { describeError } from '../lib/describe.js';
import { buildReport } from '../lib/reportutil.js';
import { defineSlice, getState, setState } from '../lib/store.js';

defineSlice('report', { open: false, target: null, busy: false, error: null, done: false });

const patch = (changes) => setState((s) => ({ report: { ...s.report, ...changes } }));

export function openReport(target) {
  setState({ report: { open: true, target, busy: false, error: null, done: false } });
}

export function closeReport() {
  patch({ open: false });
}

function failure(err) {
  if (err.status === 409) return 'You already reported this.';
  if (err.status === 404) return 'This message is no longer available to report.';
  if (err.status === 403) return 'Reporting is not available for your account right now.';
  if (err.status === 429) return 'Too many reports. Try again later.';
  return describeError(err);
}

export async function submitReport({ reason, note, includeText }) {
  const { target } = getState().report;
  patch({ busy: true, error: null });
  try {
    await api.reports.create(buildReport({ target, reason, note, includeText }));
    patch({ busy: false, done: true });
  } catch (err) {
    patch({ busy: false, error: failure(err) });
  }
}

// File: client/src/actions/reporting.js
// End of file