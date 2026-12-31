// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/settingsSections/48-idle.jsx
// Purpose : Settings: blur chats after a while without activity.
// =============================================================================
import Section from '../../components/Section.jsx';
import { useState } from 'react';
import { idleSeconds, setIdleSeconds } from '../../lib/idle.js';

export default function IdleSection() {
  const [seconds, setSeconds] = useState(idleSeconds);

  function change(e) {
    const value = Number(e.target.value);
    setIdleSeconds(value);
    setSeconds(value);
  }

  return (
    <Section title="When you step away">
      <label className="check-row">
        Blur chats after
        <select value={seconds} onChange={change}>
          <option value={0}>Never</option>
          <option value={30}>30 seconds</option>
          <option value={60}>1 minute</option>
          <option value={300}>5 minutes</option>
        </select>
      </label>
      <p className="muted small">Move the mouse, tap or press a key to see them again. This does not sign you out.</p>
    </Section>
  );
}

// File: client/src/plugins/settingsSections/48-idle.jsx
// End of file
