// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/payload.js
// Purpose : The format of what travels INSIDE an encrypted message. The server
//           only ever sees ciphertext, so the app can put anything in the
//           plaintext. Plain text stays plain (old messages keep working). A TYPED
//           message is the marker character U+0001 followed by JSON with v: 1.
//           ATTACHMENTS: t 'file' | 'voice' with id (the uploaded file's id), key
//           (the file's AES-256 key, base64), iv (base64), mime, size (bytes), name
//           (files) or dur (voice, seconds); encodeAttachment builds it. REPLIES: t
//           'reply' with text (the reply, 1-3000 characters) and re { id (the
//           message answered, a UUID), who (its author's name, at most 32
//           characters), preview (a one-line preview, at most 200) }; encodeReply
//           builds it and cleans who and preview of control characters and line
//           breaks. decodePayload parses and STRICTLY validates all of them - ids
//           must be UUIDs, the key exactly 32 bytes of base64, the IV 12 bytes,
//           sizes integers within the limits, the MIME type a plain type/subtype,
//           the file name cleaned of path separators and control characters, reply
//           fields of the right type and length - and returns { kind: 'text' |
//           'file' | 'voice' | 'reply' | 'unknown', ... }. Anything malformed, from
//           a newer app version or hand-made becomes 'unknown', which is shown as
//           "Unsupported message" and never executed or fetched. asPlainText removes
//           the marker from TYPED text so nobody can type a fake attachment;
//           isPlainText tells whether a message is plain; previewOf gives a one-line
//           label for pins, stars, reports and exports (a reply gives its text; a file
//           or voice message a label, never its key); formatBytes prints sizes.
//           MAX_FILE_BYTES / MAX_VOICE_BYTES are the server limits (25 MB / 10 MB)
//           minus the 16-byte encryption tag and 4-byte length header.
// =============================================================================
const PREFIX = '\u0001';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const KEY_B64 = /^[A-Za-z0-9+/]{43}=$/;
const IV_B64 = /^[A-Za-z0-9+/]{16}$/;
const MIME = /^[a-z0-9][a-z0-9.+-]{0,99}\/[a-z0-9][a-z0-9.+-]{0,99}$/i;
const UNKNOWN = Object.freeze({ kind: 'unknown' });

export const MAX_FILE_BYTES = 25 * 1024 * 1024 - 20;
export const MAX_VOICE_BYTES = 10 * 1024 * 1024 - 20;
export const MAX_REPLY_TEXT = 3000;

export const isPlainText = (text) => !String(text).startsWith(PREFIX);
export const asPlainText = (text) => String(text).replace(/^\u0001+/, '');

// eslint-disable-next-line no-control-regex
const cleanLine = (text, max) => String(text ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

export function safeMime(mime, fallback = 'application/octet-stream') {
  return typeof mime === 'string' && MIME.test(mime) ? mime.toLowerCase() : fallback;
}

export function cleanName(name) {
  const cleaned = String(name ?? '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f\\/:*?"<>|]+/g, '_')
    .replace(/^\.+/, '')
    .trim()
    .slice(0, 120);
  return cleaned || 'file';
}

export function formatBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export function encodeAttachment({ kind, id, key, iv, name, mime, size, dur }) {
  const o = { v: 1, t: kind, id, key, iv, mime, size };
  if (kind === 'file') o.name = cleanName(name);
  else o.dur = Math.round(dur ?? 0);
  return PREFIX + JSON.stringify(o);
}

export function encodeReply({ text, re }) {
  return PREFIX + JSON.stringify({ v: 1, t: 'reply', text, re: { id: re.id, who: cleanLine(re.who, 32), preview: cleanLine(re.preview, 140) } });
}

function decodeReply(o) {
  const { text, re } = o;
  if (typeof text !== 'string' || text.length < 1 || text.length > MAX_REPLY_TEXT) return UNKNOWN;
  if (!re || typeof re !== 'object' || Array.isArray(re) || !UUID.test(re.id)) return UNKNOWN;
  if (typeof re.who !== 'string' || re.who.length > 32) return UNKNOWN;
  if (typeof re.preview !== 'string' || re.preview.length > 200) return UNKNOWN;
  return { kind: 'reply', text, re: { id: re.id, who: cleanLine(re.who, 32), preview: cleanLine(re.preview, 200) } };
}

export function decodePayload(text) {
  if (typeof text !== 'string' || !text.startsWith(PREFIX)) return { kind: 'text', text: text ?? '' };
  let o;
  try {
    o = JSON.parse(text.slice(1));
  } catch {
    return UNKNOWN;
  }
  if (!o || o.v !== 1) return UNKNOWN;
  if (o.t === 'reply') return decodeReply(o);
  if (o.t !== 'file' && o.t !== 'voice') return UNKNOWN;

  const limit = o.t === 'voice' ? MAX_VOICE_BYTES : MAX_FILE_BYTES;
  if (!UUID.test(o.id) || !KEY_B64.test(o.key) || !IV_B64.test(o.iv)) return UNKNOWN;
  if (!Number.isInteger(o.size) || o.size < 0 || o.size > limit) return UNKNOWN;

  const { id, key, iv, size } = o;
  if (o.t === 'voice') {
    const mime = safeMime(o.mime, 'audio/webm');
    const dur = Number(o.dur);
    return {
      kind: 'voice',
      id,
      key,
      iv,
      size,
      mime: mime.startsWith('audio/') ? mime : 'audio/webm',
      dur: Number.isFinite(dur) ? Math.min(600, Math.max(0, Math.round(dur))) : 0,
    };
  }
  return { kind: 'file', id, key, iv, size, mime: safeMime(o.mime), name: cleanName(o.name) };
}

export function previewOf(text) {
  const p = decodePayload(text);
  if (p.kind === 'text') return p.text;
  if (p.kind === 'reply') return p.text;
  if (p.kind === 'file') return `📎 ${p.name} (${formatBytes(p.size)})`;
  if (p.kind === 'voice') return `🎤 Voice message (${Math.floor(p.dur / 60)}:${String(p.dur % 60).padStart(2, '0')})`;
  return 'Unsupported message';
}

// File: client/src/lib/payload.js
// End of file