// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/settingsSections/47-shortcuts.jsx
// Purpose : Settings: the list of keyboard shortcuts.
// =============================================================================
import Section from '../../components/Section.jsx';
const SHORTCUTS = [
  ['Ctrl or Cmd + K', 'Filter your chats; Enter opens the first one'],
  ['Ctrl or Cmd + F', 'Search the open chat'],
  ['Alt + ↓ / ↑', 'Next or previous chat'],
  ['Shift + Enter', 'New line in a message'],
  ['Escape', 'Cancel a reply or clear the filter'],
];

export default function ShortcutsSection() {
  return (
    <Section title="Keyboard shortcuts">
      <dl className="shortcut-list">
        {SHORTCUTS.map(([keys, what]) => (
          <div key={keys}>
            <dt>{keys}</dt>
            <dd>{what}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

// File: client/src/plugins/settingsSections/47-shortcuts.jsx
// End of file
