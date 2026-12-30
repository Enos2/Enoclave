// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/composerTools/90-more.jsx
// Purpose : The ➕ button: shows the less used tools (password, coin, die, date and time), so
//           the row above the message box stays short.
// =============================================================================
import { useState } from 'react';
import ChanceTool from '../../components/moretools/ChanceTool.jsx';
import PasswordTool from '../../components/moretools/PasswordTool.jsx';
import StampTool from '../../components/moretools/StampTool.jsx';

export default function MoreTools(props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="ghost tool" disabled={props.disabled} aria-expanded={open} aria-label="More tools" title="More tools" onClick={() => setOpen((v) => !v)}>
        {open ? '✕' : '➕'}
      </button>
      {open && (
        <>
          <PasswordTool {...props} />
          <ChanceTool {...props} />
          <StampTool {...props} />
        </>
      )}
    </>
  );
}

// File: client/src/plugins/composerTools/90-more.jsx
// End of file
