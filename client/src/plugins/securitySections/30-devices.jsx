// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/securitySections/30-devices.jsx
// Purpose : Signed-in devices and the account's security history. Lists every
//           active session with a short device label ("Chrome on Windows"), when
//           it was last used and when it expires, marking THIS device. "Sign out"
//           ends one session (the device is disconnected at once; signing out
//           this one returns to the login screen); "Sign out all other devices"
//           and "Sign out everywhere" end the rest or all of them. Below, the
//           latest 15 security events in plain words (sign-ins, failed attempts,
//           key replacements, passphrase and username changes, two-factor changes,
//           exports ...) so unfamiliar activity stands out. The server stores only
//           a keyed hash of the network address, never the address, so locations
//           cannot be shown.
// =============================================================================
import { useCallback, useEffect, useState } from 'react';
import { signOutLocal } from '../../actions/signout.js';
import Section from '../../components/Section.jsx';
import { api } from '../../lib/api.js';
import { describeError } from '../../lib/describe.js';

const EVENTS = {
  register: 'Account created',
  login_success: 'Signed in',
  login_failed: 'Failed sign-in attempt',
  login_blocked_suspended: 'Sign-in blocked (account suspended)',
  logout: 'Signed out',
  logout_all: 'Signed out of all devices',
  key_rotated: 'Encryption key replaced',
  password_changed: 'Passphrase changed',
  password_change_failed: 'Wrong passphrase when changing it',
  username_changed: 'Username changed',
  username_change_failed: 'Wrong passphrase when changing the username',
  two_factor_enabled: 'Two-factor turned on',
  two_factor_disabled: 'Two-factor turned off',
  two_factor_failed: 'Wrong passphrase or code in two-factor settings',
  recovery_codes_regenerated: 'New recovery codes created',
  data_exported: 'Data exported',
  export_auth_failed: 'Wrong passphrase when exporting data',
  session_revoked: 'A device was signed out',
};

const when = (iso) => new Date(iso).toLocaleString();

export default function Devices() {
  const [sessions, setSessions] = useState(null);
  const [events, setEvents] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const [s, e] = await Promise.all([api.sessions.list(), api.sessions.events()]);
      setSessions(s.sessions);
      setEvents(e.events.slice(0, 15));
    } catch (err) {
      setError(describeError(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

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

  const revoke = (s) =>
    run(async () => {
      await api.sessions.revoke(s.id);
      if (s.current) signOutLocal('You signed out this device.');
      else await load();
    });

  const revokeOthers = () =>
    run(async () => {
      await api.sessions.revokeOthers();
      await load();
    });

  const everywhere = () =>
    window.confirm('Sign out of ALL devices, including this one?') &&
    run(async () => {
      await api.auth.logoutAll();
      signOutLocal('You were signed out of all devices.');
    });

  return (
    <Section title="Signed-in devices">
      {error && <p className="error" role="alert">{error}</p>}
      {!sessions && !error && <p className="muted">Loading…</p>}
      {sessions && (
        <ul className="devices">
          {sessions.map((s) => (
            <li key={s.id}>
              <span className="grow">
                <strong>{s.device}</strong>{s.current && <span className="role">this device</span>}
                <span className="muted small block">Last used {when(s.lastSeenAt)} · expires {when(s.expiresAt)}</span>
              </span>
              <button type="button" className="ghost" disabled={busy} onClick={() => revoke(s)}>Sign out</button>
            </li>
          ))}
        </ul>
      )}
      <div className="row">
        <button type="button" className="ghost" disabled={busy || !sessions || sessions.length < 2} onClick={revokeOthers}>Sign out all other devices</button>
        <button type="button" className="ghost danger-text" disabled={busy} onClick={everywhere}>Sign out everywhere</button>
      </div>

      <h4>Recent security activity</h4>
      {events.length === 0 && <p className="muted small">Nothing yet.</p>}
      <ul className="events">
        {events.map((e, i) => (
          <li key={`${e.at}-${i}`}>
            <span>{EVENTS[e.event] ?? e.event.replaceAll('_', ' ')}</span>
            <span className="muted small">{e.device} · {when(e.at)}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

// File: client/src/plugins/securitySections/30-devices.jsx
// End of file