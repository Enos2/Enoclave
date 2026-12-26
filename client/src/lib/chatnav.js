// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/chatnav.js
// Purpose : Pure helper for the Alt+Up / Alt+Down shortcut: which chat comes after (step 1) or
//           before (step -1) the current one. It wraps around at both ends.
// =============================================================================
export function neighbour(hrefs, current, step) {
  if (!hrefs.length) return null;
  const at = hrefs.indexOf(current);
  if (at === -1) return step > 0 ? hrefs[0] : hrefs[hrefs.length - 1];
  return hrefs[(at + step + hrefs.length) % hrefs.length];
}

// File: client/src/lib/chatnav.js
// End of file
