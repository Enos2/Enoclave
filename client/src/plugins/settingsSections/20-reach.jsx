// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/settingsSections/20-reach.jsx
// Purpose : The "Who can reach me" group of the Settings page: who can message me
//           (everyone; strangers send a message request - up to 3 messages that
//           wait for my decision; only people I know), whether I appear in partial
//           username searches (if off, people must type my exact username), and who
//           can add me to groups (everyone, only people I know, nobody - an invite
//           link always works because asking to join is consent). People I know -
//           contacts, people I wrote to, accepted senders - are never affected.
//           Each change is saved immediately.
// =============================================================================
import { Choice, Toggle, useSettings } from '../../components/SettingRows.jsx';
import Section from '../../components/Section.jsx';
import { api } from '../../lib/api.js';

const load = async () => {
  const [a, b] = await Promise.all([api.privacy.get(), api.groupPrivacy.get()]);
  return { ...a.privacy, ...b.groupPrivacy };
};

export default function Reach() {
  const { s, error, saving, change } = useSettings(load);
  if (!s) return <Section title="Who can reach me">{error ? <p className="error">{error}</p> : <p className="muted">Loading…</p>}</Section>;

  return (
    <Section title="Who can reach me">
      {error && <p className="error" role="alert">{error}</p>}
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
    </Section>
  );
}

// File: client/src/plugins/settingsSections/20-reach.jsx
// End of file