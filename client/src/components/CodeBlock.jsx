// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/CodeBlock.jsx
// Purpose : A block of code in a message, with a button that copies it.
// =============================================================================
import { useState } from 'react';

export default function CodeBlock({ text }) {
  const [label, setLabel] = useState('Copy');

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setLabel('Copied');
    } catch {
      setLabel('Could not copy');
    }
    setTimeout(() => setLabel('Copy'), 2000);
  }

  return (
    <div className="code-wrap">
      <button type="button" className="link small" onClick={copy}>{label}</button>
      <pre className="code-block">
        <code>{text}</code>
      </pre>
    </div>
  );
}

// File: client/src/components/CodeBlock.jsx
// End of file