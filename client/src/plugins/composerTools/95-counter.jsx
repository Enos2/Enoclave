// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/composerTools/95-counter.jsx
// Purpose : Shows how much of the 3000-character limit is used, once little of it is left.
// =============================================================================
const LIMIT = 3000;
const FROM = 2700;

export default function CharacterCounter({ text }) {
  if (text.length < FROM) return null;
  return (
    <span className={`char-count${text.length >= LIMIT ? ' full' : ''}`} aria-live="polite">
      {text.length} / {LIMIT}
    </span>
  );
}

// File: client/src/plugins/composerTools/95-counter.jsx
// End of file
