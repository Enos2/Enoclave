// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/cleanlinks.js
// Purpose : Removes well-known tracking parameters from the links in a text, so that sharing a
//           link does not also share who it came from. Everything else stays as typed.
// =============================================================================
const TRACKING = /^(utm_\w+|fbclid|gclid|dclid|msclkid|mc_cid|mc_eid|igshid|yclid)$/i;

function clean(link) {
  const [, address, query, hash = ''] = /^([^?#]*)\?([^#]*)(#.*)?$/.exec(link) ?? [];
  if (address === undefined) return link;
  const kept = query.split('&').filter((pair) => !TRACKING.test(pair.split('=')[0]));
  if (kept.length === query.split('&').length) return link;
  return `${address}${kept.length ? `?${kept.join('&')}` : ''}${hash}`;
}

export const cleanLinks = (text) => text.replace(/https?:\/\/[^\s<>"]+/g, clean);

// File: client/src/lib/cleanlinks.js
// End of file