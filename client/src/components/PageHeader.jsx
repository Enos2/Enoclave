// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/PageHeader.jsx
// Purpose : The title bar of a full-page screen (Settings, Contacts ...): a back
//           arrow to the chat list (shown on phones, where only one pane fits)
//           and the page title.
// =============================================================================
export default function PageHeader({ title }) {
  return (
    <header className="page-head">
      <a className="back" href="#/" aria-label="Back to chats">←</a>
      <h2>{title}</h2>
    </header>
  );
}

// File: client/src/components/PageHeader.jsx
// End of file