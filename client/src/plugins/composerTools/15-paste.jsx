// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/composerTools/15-paste.jsx
// Purpose : Paste or drag files into an open chat. Nothing is ever sent by itself: each file
//           is listed with its size and needs a press of Send. Pasting plain text is untouched. Waiting files stay with
//           their chat while you look elsewhere (lib/pasted.js), and closing the tab then
//           asks for confirmation (lib/unsaved.js).
// =============================================================================
import { useEffect, useState } from 'react';
import { sendAttachment } from '../../actions/attachments.js';
import FilePreview from '../../components/FilePreview.jsx';
import { editPasted } from '../../lib/pasted.js';
import { useStore } from '../../lib/store.js';
import { MAX_FILE_BYTES, safeMime } from '../../lib/payload.js';

const size = (n) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

const NONE = [];

export default function PasteAndDrop({ ctx, disabled, onError, opts }) {
  const chatKey = `${ctx?.kind}:${ctx?.id}`;
  const files = useStore((s) => s.pasted.byChat[chatKey]) ?? NONE;
  const setFiles = (next) => editPasted(chatKey, typeof next === 'function' ? next : () => next);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    function take(e, list) {
      const found = [...(list ?? [])];
      if (!found.length) return;
      e.preventDefault(); // otherwise a dropped file replaces the app in this tab
      if (disabled) return;
      const big = found.find((f) => f.size > MAX_FILE_BYTES);
      if (big) onError(`“${big.name}” is too large. The limit is 25 MB.`);
      setFiles((old) => [...old, ...found.filter((f) => f.size <= MAX_FILE_BYTES)].slice(0, 5));
    }
    const onPaste = (e) => take(e, e.clipboardData?.files);
    const onDrop = (e) => take(e, e.dataTransfer?.files);
    const onOver = (e) => {
      if (e.dataTransfer?.types.includes('Files')) e.preventDefault();
    };
    window.addEventListener('paste', onPaste);
    window.addEventListener('drop', onDrop);
    window.addEventListener('dragover', onOver);
    return () => {
      window.removeEventListener('paste', onPaste);
      window.removeEventListener('drop', onDrop);
      window.removeEventListener('dragover', onOver);
    };
  }, [disabled, onError, chatKey]);

  async function send() {
    setBusy(true);
    onError('');
    try {
      for (const file of files) {
        const bytes = new Uint8Array(await file.arrayBuffer());
        await sendAttachment(ctx, { kind: 'file', bytes, name: file.name, mime: safeMime(file.type) }, opts);
        setFiles((old) => old.filter((f) => f !== file)); // a failure keeps the rest listed
      }
    } catch (err) {
      onError(err.message || 'Could not send the file');
    } finally {
      setBusy(false);
    }
  }

  if (!ctx || !files.length) return null;
  return (
    <span className="paste-tray">
      {files.map((f, i) => (
        <span key={i} className="small">
          <FilePreview file={f} /> {f.name} ({size(f.size)})
        </span>
      ))}
      <button type="button" className="tool-send" onClick={send} disabled={busy || disabled}>
        {busy ? 'Sending…' : 'Send file'}
      </button>
      <button type="button" className="ghost tool" onClick={() => setFiles([])} disabled={busy}>
        Discard
      </button>
    </span>
  );
}

// File: client/src/plugins/composerTools/15-paste.jsx
// End of file
