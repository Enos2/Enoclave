// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/securitySections/20-two-factor.jsx
// Purpose : Two-factor authentication. TURN ON: the user confirms their
//           passphrase, the server creates a secret, and the page shows a QR code
//           (made in the browser from the otpauth link - the secret is never sent
//           to a QR service) plus the secret in groups of four for typing by hand;
//           after the authenticator app shows its 6-digit code and the user types
//           it, the server switches 2FA on and returns TEN single-use recovery
//           codes, shown ONCE with Copy and Download buttons; the user must tick
//           "I saved them" before the screen closes. WHEN ON: shows how many
//           recovery codes remain; "New recovery codes" (passphrase + a current
//           authenticator code) replaces all old ones; "Turn off" needs the
//           passphrase AND a code (or a recovery code). The server limits failed
//           attempts (5 per 15 minutes); its answer is translated into plain words.
//           After a successful sign-in the codes are never shown again.
// =============================================================================
import QRCode from 'qrcode';
import { useCallback, useEffect, useState } from 'react';
import Section from '../../components/Section.jsx';
import { api } from '../../lib/api.js';
import { describeError } from '../../lib/describe.js';
import { saveText } from '../../lib/download.js';

export default function TwoFactor() {
  const [status, setStatus] = useState(null);
  const [step, setStep] = useState('idle'); // idle | setup | scan | codes | disable | regen
  const [password, setPassword] = useState('');
  const [setup, setSetup] = useState(null);
  const [qr, setQr] = useState(null);
  const [code, setCode] = useState('');
  const [useRecovery, setUseRecovery] = useState(false);
  const [codes, setCodes] = useState(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setStatus(await api.twoFactor.status());
    } catch (err) {
      setError(describeError(err));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const reset = () => {
    setStep('idle');
    setPassword('');
    setCode('');
    setUseRecovery(false);
    setError('');
    setSetup(null);
    setQr(null);
  };

  async function run(fn) {
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch (err) {
      setError(describeError(err));
    } finally {
      setBusy(false);
    }
  }

  const startSetup = (e) => {
    e.preventDefault();
    run(async () => {
      const r = await api.twoFactor.setup(password);
      setSetup(r);
      setPassword('');
      try {
        setQr(await QRCode.toDataURL(r.otpauthUrl, { margin: 1, width: 220 }));
      } catch {
        setQr(null);
      }
      setStep('scan');
    });
  };

  const enable = (e) => {
    e.preventDefault();
    run(async () => {
      const r = await api.twoFactor.enable(code.trim());
      setCodes(r.recoveryCodes);
      setSaved(false);
      setSetup(null);
      setQr(null);
      setCode('');
      setStep('codes');
    });
  };

  const disable = (e) => {
    e.preventDefault();
    run(async () => {
      await api.twoFactor.disable({ password, ...(useRecovery ? { recoveryCode: code.trim() } : { code: code.trim() }) });
      reset();
      await refresh();
    });
  };

  const regenerate = (e) => {
    e.preventDefault();
    run(async () => {
      const r = await api.twoFactor.recoveryCodes({ password, code: code.trim() });
      setCodes(r.recoveryCodes);
      setSaved(false);
      setPassword('');
      setCode('');
      setStep('codes');
    });
  };

  const done = () => {
    setCodes(null);
    reset();
    refresh();
  };

  if (!status) {
    return <Section title="Two-factor authentication">{error ? <p className="error">{error}</p> : <p className="muted">Loading…</p>}</Section>;
  }

  return (
    <Section title="Two-factor authentication">
      {step === 'idle' && (
        <>
          <p>
            {status.enabled ? '✓ On' : 'Off'}
            {status.enabled && <span className="muted"> · {status.recoveryCodesRemaining} recovery code{status.recoveryCodesRemaining === 1 ? '' : 's'} left</span>}
          </p>
          <p className="muted small">With two-factor on, a stolen passphrase is not enough to sign in: a code from your authenticator app is needed as well.</p>
          <div className="row">
            {!status.enabled && <button type="button" onClick={() => setStep('setup')}>Turn on</button>}
            {status.enabled && <button type="button" className="ghost" onClick={() => setStep('regen')}>New recovery codes</button>}
            {status.enabled && <button type="button" className="ghost danger-text" onClick={() => setStep('disable')}>Turn off</button>}
          </div>
        </>
      )}

      {step === 'setup' && (
        <form className="stack" onSubmit={startSetup}>
          <label className="field">
            Confirm your passphrase
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" maxLength={72} required autoFocus disabled={busy} />
          </label>
          <div className="row">
            <button type="submit" disabled={busy || !password}>Continue</button>
            <button type="button" className="ghost" onClick={reset} disabled={busy}>Cancel</button>
          </div>
        </form>
      )}

      {step === 'scan' && setup && (
        <form className="stack" onSubmit={enable}>
          <p>Scan this code with your authenticator app (Google Authenticator, Authy, 1Password …):</p>
          {qr && <img className="qr" src={qr} alt="QR code for your authenticator app" width="220" height="220" />}
          <p className="muted small">Or type this key into the app:</p>
          <code className="secret">{setup.secret.match(/.{1,4}/g).join(' ')}</code>
          <label className="field">
            Then enter the 6-digit code it shows
            <input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" autoComplete="one-time-code" maxLength={6} required disabled={busy} />
          </label>
          <div className="row">
            <button type="submit" disabled={busy || code.trim().length !== 6}>Turn on</button>
            <button type="button" className="ghost" onClick={reset} disabled={busy}>Cancel</button>
          </div>
        </form>
      )}

      {step === 'codes' && codes && (
        <div className="stack">
          <p><strong>Save your recovery codes.</strong> Each works once if you lose your authenticator app. They are shown only now.</p>
          <ul className="codes">
            {codes.map((c) => <li key={c}><code>{c}</code></li>)}
          </ul>
          <div className="row">
            <button type="button" className="ghost" onClick={() => navigator.clipboard?.writeText(codes.join('\n'))}>Copy</button>
            <button type="button" className="ghost" onClick={() => saveText('enoclave-recovery-codes.txt', `${codes.join('\n')}\n`)}>Download</button>
          </div>
          <label className="toggle">
            <input type="checkbox" checked={saved} onChange={(e) => setSaved(e.target.checked)} />
            <span>I saved my recovery codes somewhere safe</span>
          </label>
          <button type="button" disabled={!saved} onClick={done}>Done</button>
        </div>
      )}

      {step === 'disable' && (
        <form className="stack" onSubmit={disable}>
          <label className="field">
            Passphrase
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" maxLength={72} required autoFocus disabled={busy} />
          </label>
          <label className="field">
            {useRecovery ? 'A recovery code' : 'Code from your authenticator app'}
            <input value={code} onChange={(e) => setCode(e.target.value)} autoComplete="one-time-code" maxLength={13} required disabled={busy} />
            <button type="button" className="link" onClick={() => { setUseRecovery(!useRecovery); setCode(''); }}>
              {useRecovery ? 'Use the authenticator code instead' : 'Use a recovery code instead'}
            </button>
          </label>
          <div className="row">
            <button type="submit" className="danger" disabled={busy || !password || !code.trim()}>Turn off two-factor</button>
            <button type="button" className="ghost" onClick={reset} disabled={busy}>Cancel</button>
          </div>
        </form>
      )}

      {step === 'regen' && (
        <form className="stack" onSubmit={regenerate}>
          <p className="muted small">This replaces ALL your old recovery codes.</p>
          <label className="field">
            Passphrase
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" maxLength={72} required autoFocus disabled={busy} />
          </label>
          <label className="field">
            Current code from your authenticator app
            <input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" autoComplete="one-time-code" maxLength={6} required disabled={busy} />
          </label>
          <div className="row">
            <button type="submit" disabled={busy || !password || code.trim().length !== 6}>Create new codes</button>
            <button type="button" className="ghost" onClick={reset} disabled={busy}>Cancel</button>
          </div>
        </form>
      )}

      {error && <p className="error" role="alert">{error}</p>}
    </Section>
  );
}

// File: client/src/plugins/securitySections/20-two-factor.jsx
// End of file