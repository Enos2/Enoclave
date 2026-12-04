// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/reportutil.js
// Purpose : What a user may report and how the request is built, pure and tested
//           in Node. REASONS and reasonLabel are the fixed reasons the server
//           accepts (spam, harassment, scam, illegal, impersonation, other).
//           cleanText removes the control characters the server refuses (tab and
//           line breaks are kept), trims, and cuts to the server's maximum - so a
//           pasted odd character can never turn a report into a "400 Invalid input".
//           buildReport({ target, reason, note, includeText }) returns the exact
//           body for POST /api/reports: type 'user' with the person's id, or
//           'message' (direct) / 'group_message' with the message id; the note
//           (max 1000 characters) only when not empty; and the reporter's text as
//           "evidence" (max 4000, unverified by the server) ONLY when the reporter
//           opted in and the report is about a message. It throws for an unknown
//           reason or a missing id. The text passed in must already be a SAFE
//           PREVIEW (lib/payload.js previewOf), never the raw plaintext: the raw
//           plaintext of a file message contains the file's decryption key.
// =============================================================================
export const REASONS = ['spam', 'harassment', 'scam', 'illegal', 'impersonation', 'other'];

export const REASON_LABELS = {
  spam: 'Spam',
  harassment: 'Harassment or bullying',
  scam: 'Scam or fraud',
  illegal: 'Illegal content',
  impersonation: 'Impersonation',
  other: 'Something else',
};

export const reasonLabel = (reason) => REASON_LABELS[reason] ?? reason;

// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;

export const cleanText = (text, max) => String(text ?? '').replace(CONTROL, '').trim().slice(0, max);

export function buildReport({ target, reason, note, includeText }) {
  if (!REASONS.includes(reason)) throw new Error('Choose a reason');
  const body = { reason };
  if (target.scope === 'user') {
    if (!target.userId) throw new Error('Missing person');
    body.type = 'user';
    body.targetUserId = target.userId;
  } else {
    if (!target.messageId) throw new Error('Missing message');
    body.type = target.chatKind === 'group' ? 'group_message' : 'message';
    body.messageId = target.messageId;
  }
  const n = cleanText(note, 1000);
  if (n) body.note = n;
  if (includeText && target.scope === 'message') {
    const evidence = cleanText(target.text, 4000);
    if (evidence) body.evidence = evidence;
  }
  return body;
}

// File: client/src/lib/reportutil.js
// End of file