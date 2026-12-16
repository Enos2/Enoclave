// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/settingsSections/15-profile-link.jsx
// Purpose : The "Share your profile link" group of the Settings page: the
//           user's link ("<this site>/#/u/<username>"), a Copy button and a QR code
//           for adding each other in person. The QR code is drawn in the browser (the
//           link is never sent to a QR service). Opening the link on another
//           device starts a chat with this person (pages/AddUser.jsx). It states
//           what the link reveals - only the username - and warns that after a
//           username change the old link stops working and the old name may later
//           belong to somebody else, so people should rely on safety numbers.
// =============================================================================
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import Section from '../../components/Section.jsx';
import { useStore } from '../../lib/store.js';

export default function ProfileLink() {
  const name = useStore((s) => s.me?.username);
  const [qr, setQr] = useState(null);
  const [copied, setCopied] = useState(false);
  const link = name ? `${window.location.origin}${window.location.pathname}#/u/${name}` : '';

  useEffect(() => {
    if (!link) return;
    QRCode.toDataURL(link, { margin: 1, width: 180 })
      .then(setQr)
      .catch(() => setQr(null));
  }, [link]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      /* the user can still select and copy the text */
    }
  }

  if (!name) return null;
  return (
    <Section title="Share your profile link">
      <p className="muted small">Anyone who opens this link can start a chat with you. It contains only your username.</p>
      <div className="copybox">
        <input readOnly value={link} aria-label="Your profile link" onFocus={(e) => e.target.select()} />
        <button type="button" className="ghost" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
      </div>
      {qr && <img className="qr" src={qr} alt="QR code of your profile link" width="180" height="180" />}
      <p className="muted small">If you change your username this link stops working, and the old name may later belong to somebody else. Compare safety numbers with people you trust.</p>
    </Section>
  );
}

// File: client/src/plugins/settingsSections/15-profile-link.jsx
// End of file