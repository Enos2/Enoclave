// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/securitySections/70-delete.jsx
// Purpose : Delete the account permanently. It cannot be undone: the server
//           deletes the account and every message it sent or received, its
//           sessions, contacts, blocks, files and settings, and removes the user
//           from every group (admin rights pass on; an emptied group disappears).
//           To prevent accidents the user must type their own username AND the
//           passphrase. After the server confirms, this browser's private key for
//           the account is deleted and the app returns to the login screen with a
//           confirmation. (Group keys and conversation keys of that account stay in
//           this browser's storage until "Log out and erase keys" is used; they are
//           useless without the account.) Wrong passphrases are limited by the
//           server.
// =============================================================================
import { useState } from 'react';
import { signOutLocal } from '../../actions/signout.js';
import Section from '../../components/Section.jsx';
import { api } from '../../lib/api.js';
import { describeError } from '../../lib/describe.js';
import { kvDelete } from '../../lib/keystore.js';
import { clearUser } from '../../lib/localdata.js';
import { useStore } from '../../lib/store.js';

export default function Delete() {
  const me = useStore((s) => s.me);
  const [typed, setTyped] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (!me) return null;

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api.users.remove(password);
      await kvDelete(`identity:${me.id}`).catch(() => {});
      try {
        clearUser(me.id);
      } catch {
        // storage is blocked: nothing was saved there
      }
      signOutLocal('Your account was deleted.');
    } catch (err) {
      setError(describeError(err));
      setBusy(false);
      setPassword('');
    }
  }

  return (
    <Section title="Delete my account" danger>
      <p>This permanently deletes your account and every message you sent or received. It cannot be undone.</p>
      <form className="stack" onSubmit={submit}>
        <label className="field">
          Type your username (<strong>{me.username}</strong>) to confirm
          <input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" disabled={busy} />
        </label>
        <label className="field">
          Passphrase
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" maxLength={72} required disabled={busy} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="danger" disabled={busy || typed.trim() !== me.username || !password}>
          {busy ? 'Deleting…' : 'Delete my account'}
        </button>
      </form>
    </Section>
  );
}

// File: client/src/plugins/securitySections/70-delete.jsx
// End of file