// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/richtext.js
// Purpose : Splits a message's text into plain pieces, LINKS and @MENTIONS, pure
//           and tested in Node. tokenize(text, { names, me }) returns a list of
//           { type: 'text' | 'link' | 'mention', text, ... } whose "text" values,
//           joined, give back EXACTLY the original text. LINKS: only http:// and
//           https:// addresses are linked (javascript:, data: and everything else
//           stay plain text); trailing punctuation ("." "," ")" ...) is not part of
//           the link; an address with a user name or password in it
//           (https://bank.example@evil.example, a classic phishing trick) is NOT
//           linked at all; an address over 2000 characters is not linked; the href
//           is the browser-normalised address, and "suspicious" is true when the
//           host is an internationalised name in its xn-- form (look-alike letters),
//           so the screen can warn. MENTIONS: "@name" (3-24 letters, digits or
//           underscore, not directly after a letter, digit or underscore) is a
//           mention only when the name belongs to one of the given member names -
//           anything else, an e-mail address or a half name stays plain text; "me"
//           marks the mention of the reader. The result is rendered by React as text
//           (components/RichText.jsx), never as HTML.
// =============================================================================
const PATTERN = /(https?:\/\/[^\s<>"']+)|(?<![A-Za-z0-9_])@([A-Za-z0-9_]{3,24})(?![A-Za-z0-9_])/gi;
const TRAILING = new Set(['.', ',', ';', ':', '!', '?', "'", '"']);

const count = (text, ch) => text.split(ch).length - 1;

function trimUrl(raw) {
  let end = raw.length;
  for (;;) {
    const ch = raw[end - 1];
    const head = raw.slice(0, end);
    if (TRAILING.has(ch)) end -= 1;
    else if (ch === ')' && count(head, ')') > count(head, '(')) end -= 1;
    else if (ch === ']' && count(head, ']') > count(head, '[')) end -= 1;
    else break;
  }
  return raw.slice(0, end);
}

function linkOf(candidate) {
  if (candidate.length > 2000) return null;
  let url;
  try {
    url = new URL(candidate);
  } catch {
    return null;
  }
  if ((url.protocol !== 'http:' && url.protocol !== 'https:') || url.username || url.password || !url.hostname) return null;
  return { href: url.href, suspicious: /(^|\.)xn--/.test(url.hostname) };
}

export function tokenize(input, { names = [], me = '' } = {}) {
  const text = String(input ?? '');
  const known = new Set(names.map((n) => String(n).toLowerCase()));
  const mine = String(me).toLowerCase();
  const tokens = [];
  let last = 0;
  const flush = (to) => {
    if (to > last) tokens.push({ type: 'text', text: text.slice(last, to) });
  };

  for (const m of text.matchAll(PATTERN)) {
    const start = m.index;
    if (start < last) continue;
    if (m[1]) {
      const trimmed = trimUrl(m[1]);
      const link = linkOf(trimmed);
      if (!link) continue;
      flush(start);
      tokens.push({ type: 'link', text: trimmed, href: link.href, suspicious: link.suspicious });
      last = start + trimmed.length;
    } else {
      const name = m[2].toLowerCase();
      if (!known.has(name)) continue;
      flush(start);
      tokens.push({ type: 'mention', text: m[0], name, me: name === mine });
      last = start + m[0].length;
    }
  }
  flush(text.length);
  return tokens;
}

// File: client/src/lib/richtext.js
// End of file