// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/settingsSections/90-localdata.jsx
// Purpose : Settings: delete notes, saved phrases and display choices from this device.
// =============================================================================
import Section from '../../components/Section.jsx';
import { useState } from 'react';
import { clearExtras } from '../../lib/localdata.js';

export default function LocalDataSection() {
  const [armed, setArmed] = useState(false);
  const [result, setResult] = useState('');

  function clear() {
    setArmed(false);
    try {
      clearExtras();
      window.location.reload();
    } catch {
      setResult('This browser did not allow it.');
    }
  }

  return (
    <Section title="On this device">
      <p className="muted small">Private notes, saved phrases, reminders and reading choices are kept unencrypted in this browser.</p>
      <button type="button" onClick={armed ? clear : () => setArmed(true)}>
        {armed ? 'Yes, delete them' : 'Delete notes and preferences'}
      </button>
      {result && <p className="small" role="status">{result}</p>}
    </Section>
  );
}

// File: client/src/plugins/settingsSections/90-localdata.jsx
// End of file
