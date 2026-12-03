// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/composerTools/10-attach.jsx
// Purpose : The 📎 button of the message box (a composerTools plug-in). Opens the
//           system file picker; the chosen file (up to 25 MB) is read in the
//           browser, encrypted with a fresh key and uploaded as ciphertext, then
//           a normal encrypted message announces it to the chat (see
//           actions/attachments.js). The button shows "…" while this runs; errors
//           (too large, quota, blocked, offline) go to the chat's error banner. If
//           the message type select is on "disappears", the attachment expires with
//           the message. Works in direct chats and groups.
// =============================================================================
import { useRef, useState } from 'react';
import { sendAttachment } from '../../actions/attachments.js';
import { MAX_FILE_BYTES, safeMime } from '../../lib/payload.js';

export default function Attach({ ctx, disabled, onError, opts }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  if (!ctx) return null;

  async function onPick(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      onError(`“${file.name}” is too large. The limit is 25 MB.`);
      return;
    }
    setBusy(true);
    onError('');
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      await sendAttachment(ctx, { kind: 'file', bytes, name: file.name, mime: safeMime(file.type) }, { ttlSeconds: opts.ttlSeconds });
    } catch (err) {
      onError(err.message || 'Could not send the file');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <input ref={inputRef} type="file" hidden onChange={onPick} />
      <button type="button" className="ghost tool" disabled={disabled || busy} onClick={() => inputRef.current?.click()} title="Attach a file" aria-label="Attach a file">
        {busy ? '…' : '📎'}
      </button>
    </>
  );
}

// File: client/src/plugins/composerTools/10-attach.jsx
// End of file