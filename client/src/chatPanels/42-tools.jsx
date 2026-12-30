// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/chatPanels/42-tools.jsx
// Purpose : One "Chat tools" button under the header. It opens the list of files and links,
//           the chat summary, "Go to date" and the private note, so the header stays tidy.
// =============================================================================
import { useState } from 'react';
import ChatSummary from '../components/chattools/ChatSummary.jsx';
import GoToDate from '../components/chattools/GoToDate.jsx';
import PrivateNote from '../components/chattools/PrivateNote.jsx';
import SharedItems from '../components/chattools/SharedItems.jsx';

export default function ChatTools({ ctx }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="chat-tools">
      <button type="button" className="link small" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        🧰 Chat tools
      </button>
      {open && (
        <div className="chat-tools-body">
          <SharedItems ctx={ctx} />
          <ChatSummary ctx={ctx} />
          <GoToDate ctx={ctx} />
          <PrivateNote ctx={ctx} />
        </div>
      )}
    </div>
  );
}

// File: client/src/chatPanels/42-tools.jsx
// End of file
