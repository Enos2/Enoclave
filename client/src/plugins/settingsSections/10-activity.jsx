// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/settingsSections/10-activity.jsx
// Purpose : The "Activity" group of the Settings page: show when I am online,
//           typing indicators, delivery and read receipts, and my status
//           (available / focusing / away). Each change is saved immediately. These
//           settings are RECIPROCAL: turning one off also stops you from seeing it
//           from other people, and turning receipts off deletes the read marks the
//           server holds for you.
// =============================================================================
import { Choice, Toggle, useSettings } from '../../components/SettingRows.jsx';
import Section from '../../components/Section.jsx';
import { api } from '../../lib/api.js';

const load = () => api.settings.get().then((r) => r.settings);

export default function Activity() {
  const { s, error, saving, change } = useSettings(load);
  if (!s) return <Section title="Activity">{error ? <p className="error">{error}</p> : <p className="muted">Loading…</p>}</Section>;

  return (
    <Section title="Activity">
      <p className="muted small">These work both ways: if you turn one off you also stop seeing it from other people.</p>
      {error && <p className="error" role="alert">{error}</p>}
      <Toggle label="Show when I am online" hint="Only mutual contacts can see it." checked={s.showPresence} disabled={saving}
        onChange={(v) => change({ showPresence: v }, () => api.settings.update({ showPresence: v }))} />
      <Toggle label="Typing indicators" checked={s.showTyping} disabled={saving}
        onChange={(v) => change({ showTyping: v }, () => api.settings.update({ showTyping: v }))} />
      <Toggle label="Delivery and read receipts" hint="Turning this off deletes the read marks the server holds for you." checked={s.readReceipts} disabled={saving}
        onChange={(v) => change({ readReceipts: v }, () => api.settings.update({ readReceipts: v }))} />
      <Choice label="My status" value={s.status} disabled={saving}
        options={[['available', 'Available'], ['focus', 'Focusing'], ['away', 'Away']]}
        onChange={(v) => change({ status: v }, () => api.settings.update({ status: v }))} />
    </Section>
  );
}

// File: client/src/plugins/settingsSections/10-activity.jsx
// End of file