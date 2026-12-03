// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/download.js
// Purpose : Saves data to the user's computer from the browser: saveBlob(name,
//           blob) creates a temporary object URL, clicks a hidden link with the
//           download attribute and releases the URL after ten seconds;
//           saveText(name, text) does the same for plain text (used for recovery
//           codes). The file is created entirely in the browser; nothing is
//           uploaded.
// =============================================================================
export function saveBlob(name, blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export const saveText = (name, text) => saveBlob(name, new Blob([text], { type: 'text/plain' }));

// File: client/src/lib/download.js
// End of file