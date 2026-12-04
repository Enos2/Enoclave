// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/95-report.jsx
// Purpose : Mounts the report dialog. It is a sidebar module only because the
//           shell always renders those; the dialog itself is drawn through a React
//           portal directly into the page body, so it appears above everything on
//           every screen size and survives the message menu closing (the menu that
//           opened it disappears at once). Nothing is drawn while no report is being
//           written.
// =============================================================================
import { createPortal } from 'react-dom';
import ReportDialog from '../components/ReportDialog.jsx';
import { useStore } from '../lib/store.js';

export default function ReportHost() {
  const open = useStore((s) => s.report.open);
  if (!open) return null;
  return createPortal(<ReportDialog />, document.body);
}

// File: client/src/sidebar/95-report.jsx
// End of file