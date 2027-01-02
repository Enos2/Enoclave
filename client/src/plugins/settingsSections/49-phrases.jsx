// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/settingsSections/49-phrases.jsx
// Purpose : Settings: add and remove saved phrases.
// =============================================================================
import Section from '../../components/Section.jsx';
import { useState } from 'react';
import { addPhrase, loadPhrases, MAX_PHRASES, savePhrases } from '../../lib/phrases.js';
import { useStore } from '../../lib/store.js';

export default function PhrasesSection() {
  const me = useStore((s) => s.me?.id);
  const [list, setList] = useState(() => loadPhrases(me));
  const [text, setText] = useState('');

  function keep(next) {
    savePhrases(me, next);
    setList(next);
  }

  return (
    <Section title="Saved phrases">
      <p className="muted small">Kept unencrypted on this device, so do not save secrets here.</p>
      <ul className="phrase-list">
        {list.map((phrase) => (
          <li key={phrase}>
            <span>{phrase}</span>
            <button type="button" className="link small" onClick={() => keep(list.filter((p) => p !== phrase))}>Remove</button>
          </li>
        ))}
      </ul>
      <input value={text} maxLength={200} onChange={(e) => setText(e.target.value)} aria-label="New phrase" placeholder="On my way!" />
      <button type="button" disabled={!text.trim() || list.length >= MAX_PHRASES} onClick={() => { keep(addPhrase(list, text)); setText(''); }}>
        Save phrase
      </button>
    </Section>
  );
}

// File: client/src/plugins/settingsSections/49-phrases.jsx
// End of file
