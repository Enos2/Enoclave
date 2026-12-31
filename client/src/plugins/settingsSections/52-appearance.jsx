// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/settingsSections/52-appearance.jsx
// Purpose : Settings: accent colour and compact message spacing (the light or dark theme has
//           its own section, "Appearance").
// =============================================================================
import Section from '../../components/Section.jsx';
import { useState } from 'react';
import { ACCENTS, accent, compact, setAccent, setCompact } from '../../lib/appearance.js';

export default function AppearanceSection() {
  const [name, setName] = useState(accent);
  const [tight, setTight] = useState(compact);

  return (
    <Section title="Colour and spacing">
      <label className="check-row">
        Accent colour
        <select value={name} onChange={(e) => { setAccent(e.target.value); setName(e.target.value); }}>
          {Object.keys(ACCENTS).map((key) => (
            <option key={key} value={key}>{key[0].toUpperCase() + key.slice(1)}</option>
          ))}
        </select>
      </label>
      <label className="check-row">
        <input type="checkbox" checked={tight} onChange={(e) => { setCompact(e.target.checked); setTight(e.target.checked); }} />
        Compact messages
      </label>
    </Section>
  );
}

// File: client/src/plugins/settingsSections/52-appearance.jsx
// End of file
