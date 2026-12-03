// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/securitySections/10-checkup.jsx
// Purpose : The security checkup section. It asks the server for the account's
//           checkup (GET /account/security) and shows the score out of 100 with
//           its rating (strong, good, needs attention) and one line per check:
//           ✓ fine, ⚠ needs attention (for example two-factor is off, many
//           signed-in devices, repeated failed logins, a verified contact changed
//           their key, an old passphrase, a group waiting for a new key) or ℹ
//           information about what your privacy settings currently reveal. "Check
//           again" reloads it. The score is calculated by the server from real data
//           about the account.
// =============================================================================
import { useCallback, useEffect, useState } from 'react';
import Section from '../../components/Section.jsx';
import { api } from '../../lib/api.js';
import { describeError } from '../../lib/describe.js';

const ICON = { ok: '✓', warn: '⚠', info: 'ℹ' };

export default function Checkup() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      setData(await api.account.security());
    } catch (err) {
      setError(describeError(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <Section title="Security checkup">
      {error && <p className="error" role="alert">{error}</p>}
      {!data && !error && <p className="muted">Checking…</p>}
      {data && (
        <>
          <p className="score">
            <strong>{data.score}</strong> / 100 <span className={`rating ${data.rating.replace(' ', '-')}`}>{data.rating}</span>
          </p>
          <ul className="checks">
            {data.checks.map((c) => (
              <li key={c.id} className={c.status}>
                <span aria-hidden="true">{ICON[c.status] ?? '•'}</span>
                <span>
                  <strong>{c.title}</strong>
                  <span className="muted small block">{c.detail}</span>
                </span>
              </li>
            ))}
          </ul>
          <button type="button" className="ghost" onClick={load}>Check again</button>
        </>
      )}
    </Section>
  );
}

// File: client/src/plugins/securitySections/10-checkup.jsx
// End of file