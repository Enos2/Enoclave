// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/messageBodies/10-file.jsx
// Purpose : How a FILE message is drawn (a messageBodies plug-in for kind
//           'file'): a card with the file name and size and a Download button.
//           Nothing is fetched until the user clicks. Download gets a 60-second
//           signed link, downloads the ciphertext, decrypts it here and saves it
//           with the cleaned file name as a plain binary (never opened inline). For
//           PNG, JPEG, GIF and WebP images there is also "Show image", which
//           decrypts and shows the picture in the bubble (as an <img>, which cannot
//           run scripts). Object URLs are released when the bubble goes away. If
//           the server no longer has the file (it expired after 30 days, or with
//           its disappearing message) the card says so; other problems show their
//           reason.
// =============================================================================
import { useEffect, useRef, useState } from 'react';
import { fetchAttachment } from '../../actions/attachments.js';
import { formatBytes } from '../../lib/payload.js';

export const kind = 'file';

const SAFE_IMAGE = /^image\/(png|jpeg|gif|webp)$/;

export default function FileBody({ p }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [image, setImage] = useState(null);
  const urlRef = useRef(null);

  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    []
  );

  async function load() {
    setBusy(true);
    setError('');
    try {
      return await fetchAttachment(p);
    } catch (err) {
      setError(err.status === 404 ? 'This file is no longer available.' : err.message);
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    const bytes = await load();
    if (!bytes) return;
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/octet-stream' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = p.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  async function show() {
    const bytes = await load();
    if (!bytes) return;
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = URL.createObjectURL(new Blob([bytes], { type: p.mime }));
    setImage(urlRef.current);
  }

  return (
    <div className="file-card">
      <div className="file-line">
        <span aria-hidden="true">📎</span>
        <span className="file-name">{p.name}</span>
        <span className="muted small">{formatBytes(p.size)}</span>
      </div>
      {image && <img className="file-image" src={image} alt={p.name} />}
      <div className="row">
        <button type="button" className="ghost tiny-btn" onClick={save} disabled={busy}>{busy ? 'Working…' : 'Download'}</button>
        {SAFE_IMAGE.test(p.mime) && !image && (
          <button type="button" className="ghost tiny-btn" onClick={show} disabled={busy}>Show image</button>
        )}
      </div>
      {error && <p className="error small">{error}</p>}
    </div>
  );
}

// File: client/src/plugins/messageBodies/10-file.jsx
// End of file