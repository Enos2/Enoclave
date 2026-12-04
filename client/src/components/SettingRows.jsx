// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/SettingRows.jsx
// Purpose : The building blocks shared by the sections of the Settings page.
//           Toggle draws a checkbox row with a label and an optional hint;
//           Choice draws a row with a label and a drop-down. useSettings(load)
//           loads a group of settings once (load is a function that returns a
//           promise of the values) and returns { s, error, saving, change }:
//           change(patch, call) shows the new value AT ONCE, performs the server
//           call, and puts the old value back with a plain-language error if the
//           server refuses - so a toggle never lies about what is saved.
// =============================================================================
import { useEffect, useState } from 'react';
import { describeError } from '../lib/describe.js';

export function Toggle({ label, hint, checked, onChange, disabled }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} disabled={disabled} />
      <span>
        {label}
        {hint && <span className="muted small block">{hint}</span>}
      </span>
    </label>
  );
}

export function Choice({ label, hint, value, options, onChange, disabled }) {
  return (
    <label className="choice">
      <span>
        {label}
        {hint && <span className="muted small block">{hint}</span>}
      </span>
      <select value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
        {options.map(([v, text]) => (
          <option key={v} value={v}>{text}</option>
        ))}
      </select>
    </label>
  );
}

export function useSettings(load) {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    load()
      .then((values) => {
        if (!cancelled) setS(values);
      })
      .catch((err) => {
        if (!cancelled) setError(describeError(err));
      });
    return () => {
      cancelled = true;
    };
    // load is a module-level function in every section, so it is loaded once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function change(patch, call) {
    const before = s;
    setS({ ...s, ...patch });
    setError('');
    setSaving(true);
    try {
      await call();
    } catch (err) {
      setS(before);
      setError(describeError(err));
    } finally {
      setSaving(false);
    }
  }

  return { s, error, saving, change };
}

// File: client/src/components/SettingRows.jsx
// End of file