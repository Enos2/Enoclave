// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/messageActions/80-report.jsx
// Purpose : "Report message" and "Report @person" in the ⋯ menu of messages written
//           by OTHER people (a message of your own is never offered). Both open the
//           report dialog (components/ReportDialog.jsx, mounted by
//           sidebar/95-report.jsx) with the target filled in: the message id, who
//           wrote it, whether the chat is direct or a group, and a SAFE preview of
//           the message for the optional "include the text" choice (a file or voice
//           message becomes a label such as "📎 name (1.5 KB)" - the raw plaintext of
//           those contains the file's decryption key and is never used). A message
//           this device cannot decrypt can still be reported: the server keeps its
//           own copy of what was sent.
// =============================================================================
import { openReport } from '../actions/reporting.js';
import { previewOf } from '../lib/payload.js';
import { useStore } from '../lib/store.js';

export default function ReportAction({ m, ctx, tools }) {
  const peerName = useStore((s) => s.direct.peers[ctx.id]?.username);
  if (m.mine) return null;

  const group = ctx.kind === 'group';
  const userId = group ? m.from : ctx.id;
  const username = (group ? m.fromName : peerName) ?? 'this person';
  const base = { chatKind: ctx.kind, username, userId };

  return (
    <>
      <button
        type="button"
        className="menu-item"
        onClick={() => {
          tools.close();
          openReport({ ...base, scope: 'message', messageId: m.id, text: m.undecryptable ? '' : previewOf(m.text) });
        }}
      >
        ⚑ Report message
      </button>
      <button
        type="button"
        className="menu-item"
        onClick={() => {
          tools.close();
          openReport({ ...base, scope: 'user', messageId: null, text: '' });
        }}
      >
        ⚑ Report @{username}
      </button>
    </>
  );
}

// File: client/src/messageActions/80-report.jsx
// End of file