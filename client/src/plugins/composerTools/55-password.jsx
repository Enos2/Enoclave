// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/composerTools/55-password.jsx
// Purpose : The 🔑 button: puts a strong random password into the message box, to share
//           securely (best as a burn-after-reading message).
// =============================================================================
import { makePassword } from '../../lib/password.js';

export default function PasswordTool({ disabled, insert }) {
  return (
    <button type="button" className="ghost tool" disabled={disabled} title="Insert a strong password" aria-label="Insert a strong password" onClick={() => insert(makePassword())}>
      🔑
    </button>
  );
}

// File: client/src/plugins/composerTools/55-password.jsx
// End of file