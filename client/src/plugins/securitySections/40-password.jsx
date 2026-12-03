// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/securitySections/40-password.jsx
// Purpose : Change the account passphrase. The user types the current passphrase
//           and the new one twice (at least 10 characters, different from the
//           current one). On success the server signs out ALL OTHER devices (this
//           one stays signed in) and the page says how many were signed out. The
//           encryption key is not affected: it belongs to the device, not to the
//           passphrase. Five wrong attempts lock the form for 15 minutes on the
//           server, even for the right passphrase. The passphrase fields are
//           cleared after every attempt.
// =============================================================================
import { useState } from 'react';
import Section from '../../components/Section.jsx';
import { api } from '../../lib/api.js';
import { describeError } from '../../lib/describe.js';

export default function Password() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setDone('');
    if (next.length < 10) return setError('The new passphrase must be at least 10 characters.');
    if (next !== again) return setError('The new passphrases do not match.');
    if (next === current) return setError('Choose a passphrase different from the current one.');
    setBusy(true);
    try {
      const r = await api.account.changePassword({ currentPassword: current, newPassword: next });
      setDone(`Passphrase changed. ${r.otherSessionsRevoked} other device${r.otherSessionsRevoked === 1 ? ' was' : 's were'} signed out.`);
    } catch (err) {
      setError(describeError(err));
    } finally {
      setCurrent('');
      setNext('');
      setAgain('');
      setBusy(false);
    }
    return undefined;
  }

  return (
    <Section title="Change passphrase">
      <form className="stack" onSubmit={submit}>
        <label className="field">
          Current passphrase
          <input type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" maxLength={72} required disabled={busy} />
        </label>
        <label className="field">
          New passphrase
          <input type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" maxLength={72} required disabled={busy} />
        </label>
        <label className="field">
          Repeat the new passphrase
          <input type="password" value={again} onChange={(e) => setAgain(e.target.value)} autoComplete="new-password" maxLength={72} required disabled={busy} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        {done && <p className="ok-note" role="status">{done}</p>}
        <button type="submit" disabled={busy || !current || !next || !again}>Change passphrase</button>
      </form>
    </Section>
  );
}

// File: client/src/plugins/securitySections/40-password.jsx
// End of file