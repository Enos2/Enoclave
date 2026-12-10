// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/securitySections/50-username.jsx
// Purpose : Change the username. The page shows the current username and whether
//           a change is allowed now (the server allows one change every 30 days
//           and says when the next one is possible). The user types the new name
//           (3-24 characters: lowercase letters, digits, underscore) and confirms
//           with the passphrase. Chats, contacts, groups and verifications follow
//           the account, so nothing breaks; other people see the new name when
//           they next load it. A name someone else has gives "not available". The
//           page warns that the OLD name becomes free for anyone straight away,
//           so people should trust safety numbers and verified contacts, not
//           names. On success the name in the app is updated at once and the
//           confirmation STAYS visible: it is drawn outside the form, because right
//           after a change the form is replaced by the "you can change it again on"
//           note (the 30-day wait has just started) and would take the message
//           with it. Errors are also drawn outside the form.
// =============================================================================
import { useEffect, useState } from 'react';
import Section from '../../components/Section.jsx';
import { api } from '../../lib/api.js';
import { describeError } from '../../lib/describe.js';
import { setState } from '../../lib/store.js';

export default function Username() {
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () =>
    api.profile
      .get()
      .then((r) => setProfile(r.profile))
      .catch((err) => setError(describeError(err)));

  useEffect(() => {
    load();
  }, []);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setDone('');
    const wanted = name.trim().toLowerCase();
    if (!/^[a-z0-9_]{3,24}$/.test(wanted)) return setError('Username: 3-24 characters, lowercase letters, digits and underscore.');
    setBusy(true);
    try {
      const r = await api.profile.changeUsername(password, wanted);
      setState((s) => ({ me: s.me ? { ...s.me, username: r.username } : s.me }));
      setDone(`Your username is now @${r.username}.`);
      setName('');
      await load();
    } catch (err) {
      setError(
        err.status === 409 && err.data?.nextChangeAt
          ? `You can change it again on ${new Date(err.data.nextChangeAt).toLocaleDateString()}.`
          : err.status === 409
            ? 'That username is not available.'
            : describeError(err)
      );
    } finally {
      setPassword('');
      setBusy(false);
    }
    return undefined;
  }

  if (!profile) return <Section title="Username">{error ? <p className="error">{error}</p> : <p className="muted">Loading…</p>}</Section>;

  return (
    <Section title="Username">
      <p>Current username: <strong>@{profile.username}</strong></p>
      {done && <p className="ok-note" role="status">{done}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {!profile.canChangeUsername ? (
        <p className="muted">You can change it again on {new Date(profile.nextChangeAt).toLocaleDateString()} (once every 30 days).</p>
      ) : (
        <form className="stack" onSubmit={submit}>
          <label className="field">
            New username
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={24} autoComplete="off" required disabled={busy} />
          </label>
          <label className="field">
            Passphrase
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" maxLength={72} required disabled={busy} />
          </label>
          <p className="muted small">Your old username becomes available to anyone immediately. Rely on safety numbers and verified contacts, not on names.</p>
          <button type="submit" disabled={busy || !name.trim() || !password}>Change username</button>
        </form>
      )}
    </Section>
  );
}

// File: client/src/plugins/securitySections/50-username.jsx
// End of file