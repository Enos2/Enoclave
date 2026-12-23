// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/chatPanels/03-trust.jsx
// Purpose : The trust row of a ONE-TO-ONE chat (a chatPanels plug-in; nothing is
//           drawn in groups). KEY CHANGE: when the person's encryption key differs from
//           the one this device remembered (actions/trust.js) a red banner says so,
//           explains the harmless reasons (a new device or a reinstall) and the
//           serious one (somebody intercepting the messages), shows the NEW safety
//           number to compare in person or over a call, and offers "I trust this
//           change" (remember the new key) or "Mark as verified" (the safety numbers
//           were compared: the server stores that, and the new key is remembered).
//           The banner stays until the user decides, also after a reload. STATUS BAR:
//           always shows "✓ Verified" (the safety number was compared and the key is
//           still the verified one), "⚠ Verification no longer valid" (verified before,
//           the key has changed since) or "🔒 Not verified", with a button that opens the
//           safety number and the Mark as verified / Remove verification buttons. The
//           safety number is computed on this device from both public keys and is the
//           same on both screens. Server errors are shown in plain words.
// =============================================================================
import { useCallback, useEffect, useState } from 'react';
import { acknowledgeKey, checkPeerKey } from '../actions/trust.js';
import { api } from '../lib/api.js';
import { fingerprintOf, safetyNumber } from '../lib/crypto.js';
import { describeError } from '../lib/describe.js';
import { identity } from '../lib/keys.js';
import { useStore } from '../lib/store.js';

export default function Trust({ ctx }) {
  const direct = ctx.kind === 'direct';
  const peer = useStore((s) => (direct ? s.direct.peers[ctx.id] : undefined));
  const meId = useStore((s) => s.me?.id);
  const changed = useStore((s) => (direct ? s.trust.byPeer[ctx.id] : undefined));
  const [info, setInfo] = useState(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const keyId = peer ? `${peer.publicKey.x}.${peer.publicKey.y}` : '';

  const load = useCallback(async () => {
    if (!peer) return;
    try {
      const [number, fingerprint, status] = await Promise.all([
        safetyNumber(identity().publicJwk, peer.publicKey),
        fingerprintOf(peer.publicKey),
        api.verifications.get(ctx.id),
      ]);
      setInfo({ number, fingerprint, status });
      setError('');
    } catch (err) {
      setError(describeError(err));
    }
  }, [peer, ctx.id]);

  useEffect(() => {
    if (direct && peer && meId) checkPeerKey(meId, peer).catch(() => {});
    // the key (not the peer object, which is replaced on every refresh) decides
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [direct, keyId, meId]);

  useEffect(() => {
    if (direct && peer) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [direct, keyId]);

  if (!direct || !peer) return null;

  async function run(fn) {
    setBusy(true);
    setError('');
    try {
      await fn();
      await load();
    } catch (err) {
      setError(describeError(err));
    } finally {
      setBusy(false);
    }
  }
  const verify = () => run(() => api.verifications.set(ctx.id, info.fingerprint));
  const unverify = () => run(() => api.verifications.remove(ctx.id));
  const trust = () => run(() => acknowledgeKey(meId, peer));
  const verifyAndTrust = () =>
    run(async () => {
      await api.verifications.set(ctx.id, info.fingerprint);
      await acknowledgeKey(meId, peer);
    });

  const verified = Boolean(info?.status?.verified && info.status.current);
  const broken = Boolean(info?.status?.verified && !info.status.current);

  return (
    <div className="trust">
      {changed && (
        <div className="trust-alert" role="alert">
          <p>
            <strong>@{peer.username}'s safety number changed.</strong> This usually means they use a new device or reinstalled the app. It can also mean somebody is intercepting your messages. Compare the new number with @{peer.username} in person or on a call before you share anything sensitive.
          </p>
          {info && <p className="trust-number">{info.number}</p>}
          <div className="row">
            <button type="button" onClick={trust} disabled={busy}>I trust this change</button>
            <button type="button" className="ghost" onClick={verifyAndTrust} disabled={busy || !info}>We compared it: mark as verified</button>
          </div>
        </div>
      )}
      <div className="trust-bar">
        <span>{verified ? '✓ Verified' : broken ? '⚠ Verification no longer valid' : '🔒 Not verified'}</span>
        <button type="button" className="link small" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? 'Hide' : 'Safety number'}
        </button>
      </div>
      {open && (
        <div className="trust-body">
          {info ? (
            <>
              <p className="muted small">Compare this number with @{peer.username} in person or on a call. If it matches on both screens, nobody is intercepting your messages.</p>
              <p className="trust-number">{info.number}</p>
              <div className="row">
                {!verified && <button type="button" onClick={verify} disabled={busy}>Mark as verified</button>}
                {info.status.verified && <button type="button" className="ghost" onClick={unverify} disabled={busy}>Remove verification</button>}
              </div>
            </>
          ) : (
            <p className="muted">Calculating…</p>
          )}
        </div>
      )}
      {error && <p className="error small trust-error">{error}</p>}
    </div>
  );
}

// File: client/src/chatPanels/03-trust.jsx
// End of file