// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/96-forward.jsx
// Purpose : Mounts the forward dialog. It is a sidebar module only because the
//           shell always renders those; the dialog itself is drawn through a React
//           portal directly into the page body, so it appears above everything on every
//           screen size and survives the message menu that opened it closing. Nothing
//           is drawn while no message is being forwarded.
// =============================================================================
import { createPortal } from 'react-dom';
import ForwardDialog from '../components/ForwardDialog.jsx';
import { useStore } from '../lib/store.js';

export default function ForwardHost() {
  const open = useStore((s) => s.forward.open);
  if (!open) return null;
  return createPortal(<ForwardDialog />, document.body);
}

// File: client/src/sidebar/96-forward.jsx
// End of file