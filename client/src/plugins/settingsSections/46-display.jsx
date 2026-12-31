// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/settingsSections/46-display.jsx
// Purpose : Settings: message text size and the privacy blur.
// =============================================================================
import Section from '../../components/Section.jsx';
import { useState } from 'react';
import { blurWhenAway, setBlurWhenAway, setTextSize, textSize } from '../../lib/display.js';

export default function DisplaySection() {
  const [size, setSize] = useState(textSize);
  const [blur, setBlur] = useState(blurWhenAway);

  return (
    <Section title="Reading and privacy">
      <label className="check-row">
        Message text size
        <select value={size} onChange={(e) => { setTextSize(e.target.value); setSize(e.target.value); }}>
          <option value="small">Small</option>
          <option value="normal">Normal</option>
          <option value="large">Large</option>
        </select>
      </label>
      <label className="check-row">
        <input type="checkbox" checked={blur} onChange={(e) => { setBlurWhenAway(e.target.checked); setBlur(e.target.checked); }} />
        Blur chats when I switch away
      </label>
      <p className="muted small">The blur hides text from people looking over your shoulder. It does not stop screenshots.</p>
    </Section>
  );
}

// File: client/src/plugins/settingsSections/46-display.jsx
// End of file
