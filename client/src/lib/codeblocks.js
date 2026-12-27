// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/codeblocks.js
// Purpose : Splits a message at ``` fences. Code is shown exactly as typed: no links,
//           mentions or formatting inside it. A fence that is never closed stays plain text.
// =============================================================================
const FENCE = /```[ \t]*\n?([\s\S]*?[^\n])\n?```/g;

export function splitBlocks(text) {
  const blocks = [];
  let from = 0;
  for (const found of text.matchAll(FENCE)) {
    if (found.index > from) blocks.push({ code: false, text: text.slice(from, found.index) });
    blocks.push({ code: true, text: found[1] });
    from = found.index + found[0].length;
  }
  if (from < text.length) blocks.push({ code: false, text: text.slice(from) });
  return blocks;
}

// File: client/src/lib/codeblocks.js
// End of file
