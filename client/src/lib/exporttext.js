// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/exporttext.js
// Purpose : Turns the messages of a chat that are on screen into a plain text
//           file, pure and tested in Node. formatChatExport({ title, messages,
//           nameOf, exportedAt }) writes a three-line header (title, export time,
//           how many messages - and that times are UTC), a blank line and one entry
//           per message in time order: "[YYYY-MM-DD HH:MM] name: text". Further lines
//           of a multi-line message are indented by two spaces, an edited message
//           ends with "(edited)", a reply starts with the quote ("↩ @name "earlier
//           text": ..."), a message this device could not decrypt is marked as
//           such, and files and voice notes appear only as short labels ("📎 name
//           (1.5 KB)") produced by lib/payload.js previewOf - the raw plaintext of an
//           attachment contains the file's decryption key and is never written.
//           exportFilename builds a safe file name from the chat title and the date.
//           The export is NOT encrypted; the screen that offers it says so.
// =============================================================================
import { decodePayload, previewOf } from './payload.js';

// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f]+/g;

const stamp = (ms) => new Date(ms).toISOString().replace('T', ' ').slice(0, 16);

function bodyOf(m) {
  if (m.undecryptable) return '[could not be decrypted on this device]';
  const p = decodePayload(m.text);
  if (p.kind === 'reply') return `↩ ${p.re.who ? `@${p.re.who} ` : ''}"${p.re.preview}": ${p.text}`;
  return previewOf(m.text);
}

export function formatChatExport({ title, messages, nameOf, exportedAt = new Date() }) {
  const sorted = [...messages].sort((a, b) => a.createdAt - b.createdAt);
  const lines = [
    `Enoclave chat export: ${String(title ?? '').replace(CONTROL, ' ').trim()}`,
    `Exported: ${stamp(exportedAt.getTime())} UTC`,
    `Messages: ${sorted.length} (the most recent ones loaded on screen; times are UTC)`,
    '',
  ];
  for (const m of sorted) {
    const text = `${bodyOf(m)}${m.editedAt ? ' (edited)' : ''}`;
    const [first, ...rest] = text.split(/\r?\n/);
    lines.push(`[${stamp(m.createdAt)}] ${nameOf(m)}: ${first}`);
    for (const line of rest) lines.push(`  ${line}`);
  }
  return `${lines.join('\n')}\n`;
}

export function exportFilename(title, now = new Date()) {
  const safe =
    String(title ?? '')
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'chat';
  return `enoclave-chat-${safe}-${now.toISOString().slice(0, 10)}.txt`;
}

// File: client/src/lib/exporttext.js
// End of file