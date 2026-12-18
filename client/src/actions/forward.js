// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/forward.js
// Purpose : Forwarding a message's text to another chat. It owns the 'forward'
//           slice: open (is the dialog showing), text (what is being forwarded),
//           sent (the chats it already went to, "direct:<id>" / "group:<id>"), busy
//           (the chat being sent to) and error. openForward(text) shows the dialog;
//           closeForward hides it; forwardTo(kind, id) encrypts and sends the text to
//           that person or group like any other message - for a group it first loads
//           the group and its keys, because the group may never have been opened - and
//           shows a plain-language reason when the message is not delivered (the person
//           does not accept messages from you, the group is waiting for a new key ...).
//           Nothing is forwarded to the server in plaintext.
// =============================================================================
import { describeError } from '../lib/describe.js';
import { defineSlice, getState, setState } from '../lib/store.js';
import { sendMessage } from './direct.js';
import { ensureKeys, refreshGroup, sendGroupMessage } from './groups.js';

defineSlice('forward', { open: false, text: '', sent: [], busy: null, error: null });

const patch = (changes) => setState((s) => ({ forward: { ...s.forward, ...changes } }));

export function openForward(text) {
  setState({ forward: { open: true, text, sent: [], busy: null, error: null } });
}

export function closeForward() {
  patch({ open: false });
}

export async function forwardTo(kind, id) {
  const { text } = getState().forward;
  patch({ busy: `${kind}:${id}`, error: null });
  try {
    if (kind === 'group') {
      await refreshGroup(id);
      await ensureKeys(id);
    }
    const ok = kind === 'group' ? await sendGroupMessage(id, text) : await sendMessage(id, text);
    if (!ok) throw new Error('The message was not delivered. The person may not accept messages from you, or the group is waiting for a new key.');
    patch({ sent: [...getState().forward.sent, `${kind}:${id}`] });
  } catch (err) {
    patch({ error: describeError(err) });
  } finally {
    patch({ busy: null });
  }
}

// File: client/src/actions/forward.js
// End of file