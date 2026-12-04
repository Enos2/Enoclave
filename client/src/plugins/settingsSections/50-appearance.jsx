// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/settingsSections/50-appearance.jsx
// Purpose : The "Appearance" group of the Settings page: choose Light, Dark or
//           "Same as my device". The choice is applied at once and remembered in
//           this browser only (lib/theme.js); it is not sent to the server. Importing
//           lib/theme.js here is also what applies the stored theme at start-up.
// =============================================================================
import { useState } from 'react';
import Section from '../../components/Section.jsx';
import { getTheme, setTheme } from '../../lib/theme.js';

const OPTIONS = [
  ['system', 'Same as my device'],
  ['light', 'Light'],
  ['dark', 'Dark'],
];

export default function Appearance() {
  const [theme, setLocal] = useState(getTheme());
  return (
    <Section title="Appearance">
      <fieldset className="radios">
        <legend className="sr-only">Colour theme</legend>
        {OPTIONS.map(([value, label]) => (
          <label key={value} className="toggle">
            <input
              type="radio"
              name="theme"
              value={value}
              checked={theme === value}
              onChange={() => {
                setTheme(value);
                setLocal(value);
              }}
            />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <p className="muted small">Saved in this browser only.</p>
    </Section>
  );
}

// File: client/src/plugins/settingsSections/50-appearance.jsx
// End of file