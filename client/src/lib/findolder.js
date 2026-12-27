// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/findolder.js
// Purpose : Pure helper: look for a message, loading older pages (at most 20) until it is on
//           screen or there is nothing more. find returns it or nothing; canLoad says whether
//           another page may exist; load fetches one.
// =============================================================================
export async function findOlder({ find, canLoad, load, pages = 20 }) {
  let found = find();
  for (let page = 0; !found && page < pages && canLoad(); page += 1) {
    await load();
    await new Promise((resolve) => setTimeout(resolve, 0)); // let the page be drawn
    found = find();
  }
  return found ?? null;
}

// File: client/src/lib/findolder.js
// End of file
