// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/messageBodies/20-voice.jsx
// Purpose : How a VOICE NOTE is drawn (a messageBodies plug-in for kind 'voice'):
//           "🎤 Voice message · m:ss" with a Play button. Nothing is downloaded
//           until the user clicks; then the encrypted audio is fetched, decrypted
//           on this device and played in a standard audio player with its own
//           controls (the audio type was validated to be audio/...). The object URL
//           is released when the bubble goes away. If the file expired the note says
//           so; other problems show their reason.
// =============================================================================
import { useEffect, useRef, useState } from 'react';
import { fetchAttachment } from '../../actions/attachments.js';

export const kind = 'voice';

const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function VoiceBody({ p }) {
  const [url, setUrl] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const urlRef = useRef(null);

  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    []
  );

  async function play() {
    setBusy(true);
    setError('');
    try {
      const bytes = await fetchAttachment(p);
      urlRef.current = URL.createObjectURL(new Blob([bytes], { type: p.mime }));
      setUrl(urlRef.current);
    } catch (err) {
      setError(err.status === 404 ? 'This voice note is no longer available.' : err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="voice-card">
      <span>🎤 Voice message · {mmss(p.dur)}</span>
      {url ? (
        <audio controls autoPlay src={url} />
      ) : (
        <button type="button" className="ghost tiny-btn" onClick={play} disabled={busy}>{busy ? 'Loading…' : '▶ Play'}</button>
      )}
      {error && <p className="error small">{error}</p>}
    </div>
  );
}

// File: client/src/plugins/messageBodies/20-voice.jsx
// End of file