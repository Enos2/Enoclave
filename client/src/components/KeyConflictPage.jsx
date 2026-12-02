// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/KeyConflictPage.jsx
// Purpose : Shown when this browser cannot decrypt for the logged-in account.
//           Because the server keeps ONE public key per account, there are two
//           cases. 'missing': this browser has no key for the account (a new
//           device or erased data) - it can create one, which becomes the
//           account's active key. 'replaced': another device took over the
//           account - this browser still has its old key and can make itself the
//           active device again. Either way the passphrase is required (the
//           server asks for it when a key changes), and the screen explains the
//           consequence plainly: messages sent while another device was active
//           can only be read there, and people with whom the user compared safety
//           numbers will see the number change. A "Log out" button is always
//           offered.
// =============================================================================
import { useState } from 'react';
import { resolveKeyConflict, logout } from '../actions/session.js';
import { ApiError } from '../lib/api.js';
import { useStore } from '../lib/store.js';

export default function KeyConflictPage() {
  const conflict = useStore((s) => s.conflict);
  const me = useStore((s) => s.me);
  const notice = useStore((s) => s.notice);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await resolveKeyConflict(password);
    } catch (err) {
      setError(err instanceof ApiError && err.status === 401 ? 'Wrong passphrase.' : err.message);
      setBusy(false);
    }
  }

  const replaced = conflict === 'replaced';
  return (
    <div className="splash">
      <form className="card auth" onSubmit={submit}>
        <h2>{replaced ? 'Another device is active' : 'This device has no key yet'}</h2>
        <p>
          {replaced
            ? `The encryption key of @${me?.username} was replaced by another device. Messages sent since can only be read there.`
            : `This browser has no encryption key for @${me?.username}. Create one to use the account here.`}
        </p>
        <p className="muted small">
          {replaced ? 'Making this device active will move new messages here.' : 'This device becomes the one that reads new messages.'} Messages
          you received while another device was active stay readable only on that device, and people you verified will see your safety number change.
        </p>
        {notice && <p className="notice">{notice}</p>}
        <label className="field">
          Your passphrase
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" maxLength={72} required autoFocus disabled={busy} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" disabled={busy || !password}>
          {busy ? 'Please wait…' : replaced ? 'Use this device' : 'Create a key for this device'}
        </button>
        <button type="button" className="ghost" onClick={() => logout()} disabled={busy}>
          Log out
        </button>
      </form>
    </div>
  );
}

// File: client/src/components/KeyConflictPage.jsx
// End of file