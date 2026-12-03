// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/securitySections/60-export.jsx
// Purpose : Download everything the server holds about the account as one JSON
//           file (your right to your data). The user confirms the passphrase; the
//           server returns the profile, settings, privacy choices, contacts,
//           blocks, verified contacts, devices, security events, groups, the most
//           recent 2000 direct and 2000 group messages, reactions, counts and more.
//           Message CONTENTS are still encrypted in that file (the server cannot
//           read them) and passphrase hashes and two-factor secrets are never
//           included. The file is saved by the browser as "enoclave-export.json".
//           The server allows 3 exports per hour and locks after repeated wrong
//           passphrases; both are explained in plain words.
// =============================================================================
import { useState } from 'react';
import Section from '../../components/Section.jsx';
import { api } from '../../lib/api.js';
import { describeError } from '../../lib/describe.js';
import { saveBlob } from '../../lib/download.js';

export default function Export() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setDone('');
    setBusy(true);
    try {
      saveBlob('enoclave-export.json', await api.account.exportData(password));
      setDone('The file was saved. Keep it private: it contains your account data.');
    } catch (err) {
      setError(describeError(err));
    } finally {
      setPassword('');
      setBusy(false);
    }
  }

  return (
    <Section title="Export my data">
      <p className="muted small">Download everything the server holds about you. Message contents stay encrypted in the file, and passphrase hashes and two-factor secrets are never included.</p>
      <form className="stack" onSubmit={submit}>
        <label className="field">
          Passphrase
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" maxLength={72} required disabled={busy} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        {done && <p className="ok-note" role="status">{done}</p>}
        <button type="submit" disabled={busy || !password}>{busy ? 'Preparing…' : 'Download my data'}</button>
      </form>
    </Section>
  );
}

// File: client/src/plugins/securitySections/60-export.jsx
// End of file