// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/AuthPage.jsx
// Purpose : The login / create-account screen. Registration asks for a
//           username (3-24 characters: lowercase letters, digits, underscore)
//           and a passphrase of at least 10 characters typed twice - no phone
//           number or email. It explains that the encryption key is created on
//           this device and never leaves it. At login, when the server answers
//           "two-factor code required", the form asks for the 6-digit code from
//           the authenticator app (or, via a link, one of the single-use
//           recovery codes) and retries. Errors are translated into plain
//           sentences (wrong details, rate limit with minutes to wait,
//           suspended account with the date). A warning appears if the browser
//           cannot store keys permanently. The login screen can also show a
//           notice set elsewhere (for example "This account has been
//           suspended").
// =============================================================================
import { useState } from 'react';
import { login, register } from '../actions/session.js';
import { ApiError } from '../lib/api.js';
import { keystoreInfo } from '../lib/keystore.js';
import { useStore } from '../lib/store.js';

function describe(err) {
  if (!(err instanceof ApiError)) return err?.message || 'Something went wrong.';
  if (err.status === 429) {
    const minutes = err.data.retryAfter ? Math.ceil(err.data.retryAfter / 60) : null;
    return minutes ? `Too many attempts. Try again in about ${minutes} minute${minutes === 1 ? '' : 's'}.` : 'Too many attempts. Try again later.';
  }
  if (err.status === 403 && err.data.error === 'Account suspended') {
    return err.data.permanent ? 'This account has been suspended.' : `This account is suspended until ${new Date(err.data.until).toLocaleString()}.`;
  }
  if (err.status === 401) return 'Wrong username, passphrase or code.';
  if (err.status === 409) return 'That username is not available.';
  return err.message;
}

export default function AuthPage() {
  const notice = useStore((s) => s.notice);
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [needSecond, setNeedSecond] = useState(false);
  const [useRecovery, setUseRecovery] = useState(false);
  const [second, setSecond] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    const name = username.trim().toLowerCase();
    if (!/^[a-z0-9_]{3,24}$/.test(name)) return setError('Username: 3-24 characters, lowercase letters, digits and underscore.');
    if (mode === 'register') {
      if (password.length < 10) return setError('The passphrase must be at least 10 characters.');
      if (password !== confirm) return setError('The passphrases do not match.');
    }
    const code = second.trim();
    if (needSecond && !(useRecovery ? /^[A-Za-z0-9]{6}-?[A-Za-z0-9]{6}$/.test(code) : /^\d{6}$/.test(code))) {
      return setError(useRecovery ? 'A recovery code looks like abcdef-ghjkmn.' : 'The code has 6 digits.');
    }

    setBusy(true);
    try {
      if (mode === 'register') await register(name, password);
      else await login(name, password, needSecond ? (useRecovery ? { recoveryCode: code } : { code }) : {});
    } catch (err) {
      if (err instanceof ApiError && err.data?.twoFactorRequired) setNeedSecond(true);
      else setError(describe(err));
    } finally {
      setBusy(false);
    }
    return undefined;
  }

  const switchMode = () => {
    setMode(mode === 'login' ? 'register' : 'login');
    setError('');
    setNeedSecond(false);
    setSecond('');
  };

  return (
    <div className="splash">
      <form className="card auth" onSubmit={submit}>
        <h1>Enoclave</h1>
        <p className="muted">Private chat. No phone number. No email.</p>
        {notice && <p className="notice">{notice}</p>}
        {!keystoreInfo.persistent && (
          <p className="notice">This browser cannot store keys permanently. You would lose access to your messages when the tab closes.</p>
        )}

        <label className="field">
          Username
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" maxLength={24} required disabled={busy} />
        </label>
        <label className="field">
          Passphrase
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
            maxLength={72}
            required
            disabled={busy}
          />
        </label>
        {mode === 'register' && (
          <>
            <label className="field">
              Repeat the passphrase
              <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" maxLength={72} required disabled={busy} />
            </label>
            <p className="muted small">
              Your encryption key is created on this device and never leaves it. The passphrase protects your account; it cannot be recovered if you forget it.
            </p>
          </>
        )}

        {needSecond && (
          <label className="field">
            {useRecovery ? 'Recovery code' : 'Code from your authenticator app'}
            <input
              value={second}
              onChange={(e) => setSecond(e.target.value)}
              inputMode={useRecovery ? 'text' : 'numeric'}
              autoComplete="one-time-code"
              maxLength={13}
              autoFocus
              required
              disabled={busy}
            />
            <button type="button" className="link" onClick={() => { setUseRecovery(!useRecovery); setSecond(''); }}>
              {useRecovery ? 'Use the authenticator code instead' : 'Use a recovery code instead'}
            </button>
          </label>
        )}

        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'register' ? 'Create account' : 'Log in'}
        </button>
        <button type="button" className="ghost" onClick={switchMode} disabled={busy}>
          {mode === 'login' ? 'Need an account? Create one' : 'Have an account? Log in'}
        </button>
      </form>
    </div>
  );
}

// File: client/src/components/AuthPage.jsx
// End of file