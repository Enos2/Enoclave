// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/pages/Settings.jsx
// Purpose : The Settings page at "#/settings" (auto-registered by
//           lib/registry.js). It loads the user's three server-side setting
//           groups and saves each change immediately, showing the new value at
//           once and putting the old one back with an error message if the
//           server refuses. ACTIVITY: show online status, send typing
//           indicators, send read receipts and delivery ticks, and the status
//           (available / focus / away). These are RECIPROCAL: turning one off
//           also stops you from seeing it from others. REACHING YOU: who can
//           message you (everyone; message requests - strangers can send 3
//           messages that wait for your decision; contacts only), whether you
//           appear in partial username searches, and who can add you to groups
//           (everyone, contacts, nobody; an invite link still works because
//           asking to join is consent).
// =============================================================================
import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import { api } from '../lib/api.js';

export const route = { path: '/settings' };

function Toggle({ label, hint, checked, onChange, disabled }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} disabled={disabled} />
      <span>
        {label}
        {hint && <span className="muted small block">{hint}</span>}
      </span>
    </label>
  );
}

function Choice({ label, hint, value, options, onChange, disabled }) {
  return (
    <label className="choice">
      <span>
        {label}
        {hint && <span className="muted small block">{hint}</span>}
      </span>
      <select value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
        {options.map(([v, text]) => (
          <option key={v} value={v}>{text}</option>
        ))}
      </select>
    </label>
  );
}

export default function Settings() {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.settings.get(), api.privacy.get(), api.groupPrivacy.get()])
      .then(([a, b, c]) => {
        if (!cancelled) setS({ ...a.settings, ...b.privacy, ...c.groupPrivacy });
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function change(patch, call) {
    const before = s;
    setS({ ...s, ...patch });
    setError('');
    setSaving(true);
    try {
      await call();
    } catch (err) {
      setS(before);
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (!s) {
    return (
      <section className="page">
        <PageHeader title="Settings" />
        {error ? <p className="error pad">{error}</p> : <p className="muted pad">Loading…</p>}
      </section>
    );
  }

  return (
    <section className="page">
      <PageHeader title="Settings" />
      <div className="page-body">
        {error && <p className="error" role="alert">{error}</p>}

        <h3>Activity</h3>
        <p className="muted small">These work both ways: if you turn one off you also stop seeing it from other people.</p>
        <Toggle label="Show when I am online" hint="Only mutual contacts can see it." checked={s.showPresence} disabled={saving}
          onChange={(v) => change({ showPresence: v }, () => api.settings.update({ showPresence: v }))} />
        <Toggle label="Typing indicators" checked={s.showTyping} disabled={saving}
          onChange={(v) => change({ showTyping: v }, () => api.settings.update({ showTyping: v }))} />
        <Toggle label="Delivery and read receipts" hint="Turning this off deletes the read marks the server holds for you." checked={s.readReceipts} disabled={saving}
          onChange={(v) => change({ readReceipts: v }, () => api.settings.update({ readReceipts: v }))} />
        <Choice label="My status" value={s.status} disabled={saving}
          options={[['available', 'Available'], ['focus', 'Focusing'], ['away', 'Away']]}
          onChange={(v) => change({ status: v }, () => api.settings.update({ status: v }))} />

        <h3>Who can reach me</h3>
        <Choice label="Who can message me" value={s.whoCanMessage} disabled={saving}
          hint="People you know (contacts, people you wrote to, accepted senders) are never affected."
          options={[['everyone', 'Everyone'], ['requests', 'Strangers send a message request'], ['contacts', 'Only people I know']]}
          onChange={(v) => change({ whoCanMessage: v }, () => api.privacy.update({ whoCanMessage: v }))} />
        <Toggle label="Appear in username search" hint="If off, people must type your exact username to find you." checked={s.discoverable} disabled={saving}
          onChange={(v) => change({ discoverable: v }, () => api.privacy.update({ discoverable: v }))} />
        <Choice label="Who can add me to groups" value={s.whoCanAdd} disabled={saving}
          hint="An invite link always works: asking to join counts as consent."
          options={[['everyone', 'Everyone'], ['contacts', 'Only people I know'], ['nobody', 'Nobody']]}
          onChange={(v) => change({ whoCanAdd: v }, () => api.groupPrivacy.set(v))} />
      </div>
    </section>
  );
}

// File: client/src/pages/Settings.jsx
// End of file