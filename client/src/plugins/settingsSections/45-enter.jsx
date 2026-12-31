// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/settingsSections/45-enter.jsx
// Purpose : Settings: choose whether Enter sends a message or starts a new line.
// =============================================================================
import Section from '../../components/Section.jsx';
import { useState } from 'react';
import { enterSends, setEnterSends } from '../../lib/sendkey.js';

export default function EnterKeySection() {
  const [on, setOn] = useState(enterSends);

  function change(e) {
    setEnterSends(e.target.checked);
    setOn(e.target.checked);
  }

  return (
    <Section title="Keyboard">
      <label className="check-row">
        <input type="checkbox" checked={on} onChange={change} /> Enter sends the message
      </label>
      <p className="muted small">When off, Enter starts a new line and Ctrl+Enter (or Cmd+Enter) sends.</p>
    </Section>
  );
}

// File: client/src/plugins/settingsSections/45-enter.jsx
// End of file
