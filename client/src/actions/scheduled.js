// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/scheduled.js
// Purpose : Scheduled (time-locked) direct messages. It owns the 'scheduled'
//           slice: list (pending messages as the server reports them - WITHOUT
//           their content, which the server cannot read and does not return),
//           loaded and failures (messages the server could not deliver in this
//           session, with the reason). scheduleMessage encrypts the text now, with
//           the recipient's current key, and hands the ciphertext to the server
//           with a delivery time (10 seconds to 30 days ahead, judged by the
//           server's clock); disappearing/burn options start counting at DELIVERY.
//           Note: if the recipient replaces their encryption key before delivery,
//           the message arrives but cannot be read. cancelScheduled removes a
//           pending message. noteFailure records a "could not be delivered"
//           event (the recipient blocked you, only accepts people they know, or
//           the message request limit was reached).
// =============================================================================
import { api } from '../lib/api.js';
import { encryptFor } from '../lib/keys.js';
import { defineSlice, setState } from '../lib/store.js';
import { ensurePeer } from './direct.js';

defineSlice('scheduled', { list: [], loaded: false, failures: [] });

export async function loadScheduled() {
  const { scheduled } = await api.scheduled.list();
  setState((s) => ({ scheduled: { ...s.scheduled, list: scheduled, loaded: true } }));
}

export async function scheduleMessage(peerId, text, whenMs, opts = {}) {
  const body = text.trim();
  if (!body) throw new Error('The message cannot be empty');
  const peer = await ensurePeer(peerId);
  const { ciphertext, iv } = await encryptFor(peer, body);
  const request = { to: peerId, ciphertext, iv, deliverAt: new Date(whenMs).toISOString() };
  if (opts.ttlSeconds) request.ttlSeconds = opts.ttlSeconds;
  if (opts.burnAfterReadSeconds) request.burnAfterReadSeconds = opts.burnAfterReadSeconds;
  await api.scheduled.create(request);
  await loadScheduled();
}

export async function cancelScheduled(id) {
  await api.scheduled.cancel(id);
  await loadScheduled();
}

export function noteFailure({ id, reason }) {
  setState((s) => ({ scheduled: { ...s.scheduled, failures: [...s.scheduled.failures, { id, reason, at: Date.now() }] } }));
}

export function dismissFailure(id) {
  setState((s) => ({ scheduled: { ...s.scheduled, failures: s.scheduled.failures.filter((f) => f.id !== id) } }));
}

// File: client/src/actions/scheduled.js
// End of file