// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/90-calls.jsx
// Purpose : Mounts the call screen. It is a sidebar module only because the
//           shell always renders those; the screen itself is drawn through a React
//           portal directly into the page body, so it stays visible on phones
//           where the sidebar is hidden while a chat is open, and covers the whole
//           window. The component draws nothing while there is no call.
// =============================================================================
import { createPortal } from 'react-dom';
import CallOverlay from '../components/CallOverlay.jsx';

export default function Calls() {
  return createPortal(<CallOverlay />, document.body);
}

// File: client/src/sidebar/90-calls.jsx
// End of file