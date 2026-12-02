// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/Security.jsx
// Purpose : The trust panel of a conversation. It shows the SAFETY NUMBER - six
//           groups of five digits computed on this device from both people's
//           public keys - which is identical on both screens. If the two
//           numbers match when compared in person (or over a channel you trust),
//           nobody, including the server, swapped a key, and the user can mark
//           the person as verified. The verification is stored for the user on
//           the server together with the key fingerprint that was verified: if
//           the person's key changes later, the panel shows a red warning and the
//           verification must be redone; the server refuses to verify a key that
//           is no longer the person's current one. A verification can be removed
//           at any time. The other person is never told.
// =============================================================================
import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { fingerprintOf, safetyNumber } from '../lib/crypto.js';
import { identity } from '../lib/keys.js';
import { useStore } from '../lib/store.js';

export default function Security({ peerId }) {
  const peer = useStore((s) => s.direct.peers[peerId]);
  const [info, setInfo] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [number, fingerprint, status] = await Promise.all([
        safetyNumber(identity().publicJwk, peer.publicKey),
        fingerprintOf(peer.publicKey),
        api.verifications.get(peerId),
      ]);
      setInfo({ number, fingerprint, status });
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, [peer, peerId]);

  useEffect(() => {
    if (peer) load();
  }, [peer, load]);

  async function act(fn) {
    setBusy(true);
    try {
      await fn();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (error) return <div className="security"><p className="error">{error}</p></div>;
  if (!info) return <div className="security"><p className="muted">Calculating…</p></div>;

  const { status } = info;
  return (
    <div className="security">
      <p className="muted small">Safety number with @{peer.username}. Compare it in person or over a channel you trust; if it matches on both screens, nobody is intercepting your messages.</p>
      <p className="safety-number">{info.number}</p>
      {status.verified && status.keyChanged && (
        <p className="notice danger-note">Warning: @{peer.username} changed their encryption key since you verified them. Compare the safety number again before trusting new messages.</p>
      )}
      {status.verified && status.current && <p className="ok-note">✓ You verified this person.</p>}
      <div className="row">
        <button type="button" disabled={busy || (status.verified && status.current)} onClick={() => act(() => api.verifications.set(peerId, info.fingerprint))}>
          {status.verified && status.keyChanged ? 'Verify the new key' : 'Mark as verified'}
        </button>
        {status.verified && (
          <button type="button" className="ghost" disabled={busy} onClick={() => act(() => api.verifications.remove(peerId))}>
            Remove verification
          </button>
        )}
      </div>
    </div>
  );
}

// File: client/src/components/Security.jsx
// End of file