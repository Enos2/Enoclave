// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/Section.jsx
// Purpose : A titled card used by the sections of the Security page (and any
//           other settings-style page): a heading and the content, in the app's
//           card style. With danger set, the card gets a red border for
//           irreversible actions such as deleting the account.
// =============================================================================
export default function Section({ title, danger = false, children }) {
  return (
    <section className={`card-section${danger ? ' danger' : ''}`}>
      <h3>{title}</h3>
      {children}
    </section>
  );
}

// File: client/src/components/Section.jsx
// End of file