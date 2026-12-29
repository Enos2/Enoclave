// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/settingsSections/52-appearance.jsx
// Purpose : Settings: accent colour and compact message spacing.
// =============================================================================
import { useState } from 'react';
import { ACCENTS, accent, compact, setAccent, setCompact } from '../../lib/appearance.js';

export default function AppearanceSection() {
  const [name, setName] = useState(accent);
  const [tight, setTight] = useState(compact);

  return (
    <section className="card-section">
      <h2>Appearance</h2>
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
    </section>
  );
}

// File: client/src/plugins/settingsSections/52-appearance.jsx
// End of file
