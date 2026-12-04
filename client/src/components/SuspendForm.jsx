// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/SuspendForm.jsx
// Purpose : The form that suspends an account, used by the report review and by
//           the user search of the Admin console. The administrator chooses how
//           long (1 hour, 1 day, 7 days, 30 days, 1 year or Permanent) and MUST give
//           a reason (up to 300 characters; it is written to the audit trail); a
//           permanent suspension asks for an extra confirmation. When a report id is
//           passed, the server closes that report as "actioned" in the same step.
//           Suspending ends all of the person's sessions at once and cuts their live
//           connection; the server refuses to suspend administrators or yourself and
//           its message is shown through onError. onDone is called after success.
// =============================================================================
import { useState } from 'react';
import { adminApi } from '../lib/api-admin.js';
import { DURATIONS, secondsFor } from '../lib/adminutil.js';
import { describeError } from '../lib/describe.js';
import { cleanText } from '../lib/reportutil.js';

export default function SuspendForm({ userId, username, reportId, onDone, onError }) {
  const [duration, setDuration] = useState('86400');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    onError('');
    const why = cleanText(reason, 300);
    if (!why) {
      onError('Give a reason. It is kept in the audit trail.');
      return;
    }
    const seconds = secondsFor(duration);
    if (seconds === null && !window.confirm(`Suspend @${username} PERMANENTLY?`)) return;
    setBusy(true);
    try {
      await adminApi.suspend(userId, seconds, why, reportId);
      setReason('');
      onDone();
    } catch (err) {
      onError(describeError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="stack suspend-form" onSubmit={submit}>
      <strong>Suspend @{username}</strong>
      <div className="row">
        <select value={duration} onChange={(e) => setDuration(e.target.value)} aria-label="How long" disabled={busy}>
          {DURATIONS.map((d) => (
            <option key={d.value} value={d.value}>{d.label}</option>
          ))}
        </select>
        <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} placeholder="Reason (required)" aria-label="Reason" disabled={busy} />
        <button type="submit" className="danger" disabled={busy || !reason.trim()}>{busy ? 'Suspending…' : 'Suspend'}</button>
      </div>
      <p className="muted small">All of their sessions end immediately. {reportId ? 'The report is closed as actioned.' : ''}</p>
    </form>
  );
}

// File: client/src/components/SuspendForm.jsx
// End of file