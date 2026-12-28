// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/format.js
// Purpose : Splits plain message text into plain, *bold*, _italic_, `code` and ||spoiler|| pieces. A mark
//           counts only at the edges of words, so names like my_file_name and sums like 2*3*4
//           stay as typed. The pieces are drawn as React text, never as HTML.
// =============================================================================
const MARKS = /(?<![\p{L}\p{N}_*`])(?:\*(?=\S)([^*\n]*?\S)\*|_(?=\S)([^_\n]*?\S)_|`([^`\n]+)`|\|\|(?=\S)([^\n]*?\S)\|\|)(?![\p{L}\p{N}_*`])/gu;

export function formatPieces(text) {
  const pieces = [];
  let from = 0;
  for (const found of text.matchAll(MARKS)) {
    const [whole, bold, italic, code, spoiler] = found;
    if (found.index > from) pieces.push({ type: 'plain', text: text.slice(from, found.index) });
    if (bold !== undefined) pieces.push({ type: 'strong', text: bold });
    else if (italic !== undefined) pieces.push({ type: 'em', text: italic });
    else if (code !== undefined) pieces.push({ type: 'code', text: code });
    else pieces.push({ type: 'spoiler', text: spoiler });
    from = found.index + whole.length;
  }
  if (from < text.length) pieces.push({ type: 'plain', text: text.slice(from) });
  return pieces;
}

// File: client/src/lib/format.js
// End of file