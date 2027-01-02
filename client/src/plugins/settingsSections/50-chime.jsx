// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/settingsSections/50-chime.jsx
// Purpose : Settings: turn the new-message sound on or off, and try it.
// =============================================================================
import Section from '../../components/Section.jsx';
import { useState } from 'react';
import { chimeOn, playChime, setChime } from '../../lib/chime.js';

export default function ChimeSection() {
  const [on, setOn] = useState(chimeOn);

  function change(e) {
    setChime(e.target.checked);
    setOn(e.target.checked);
    if (e.target.checked) playChime();
  }

  return (
    <Section title="Sound">
      <label className="check-row">
        <input type="checkbox" checked={on} onChange={change} /> Play a sound for new messages
      </label>
      <p className="muted small">For messages in other chats, or in the open chat while you are in another window. Muted chats stay silent.</p>
    </Section>
  );
}

// File: client/src/plugins/settingsSections/50-chime.jsx
// End of file
