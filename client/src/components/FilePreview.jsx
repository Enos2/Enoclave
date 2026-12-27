// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/FilePreview.jsx
// Purpose : A small picture of an image file that is waiting to be sent. The temporary
//           address it uses is released when the preview goes away.
// =============================================================================
import { useEffect, useState } from 'react';

export default function FilePreview({ file }) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    if (!/^image\/(png|jpeg|gif|webp)$/.test(file.type)) return undefined;
    const made = URL.createObjectURL(file);
    setUrl(made);
    return () => URL.revokeObjectURL(made);
  }, [file]);

  return url ? <img className="paste-thumb" src={url} alt="" /> : <span aria-hidden="true">📄</span>;
}

// File: client/src/components/FilePreview.jsx
// End of file
