// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/messageActions/90-unsend.jsx
// Purpose : "Unsend for everyone" in the menu of the user's OWN messages. It
//           deletes the message on the server and from every participant's
//           screen (the people who already read it, or took a screenshot, still
//           have what they saw). The chat decides how: ctx.unsend(m). Errors are
//           shown in the chat's error banner.
// =============================================================================
export default function UnsendAction({ m, ctx, tools }) {
  if (!m.mine || !ctx.unsend) return null;

  async function unsend() {
    tools.close();
    try {
      await ctx.unsend(m);
    } catch (err) {
      ctx.setError(err.message);
    }
  }

  return (
    <button type="button" className="menu-item danger-text" onClick={unsend}>
      🗑 Unsend for everyone
    </button>
  );
}

// File: client/src/messageActions/90-unsend.jsx
// End of file