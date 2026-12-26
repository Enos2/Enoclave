// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/socket/handlers/messages.js
// Purpose : Realtime handler for 1-to-1 messages (auto-loaded by
//           socket/index.js). Event 'message:send' accepts { to, ciphertext,
//           iv, ttlSeconds?, burnAfterReadSeconds? } and answers through the
//           acknowledgement callback with { ok } or { ok:false, error }. The
//           payload is validated with zod (.strict(): unknown fields are
//           rejected; ciphertext and iv must be base64 within size limits).
//           WHO MAY MESSAGE WHOM is decided by models/Privacy.js routeMessage:
//           'deliver' - the message is stored and pushed to both people's
//           private rooms (every device of each); if it is the FIRST message of
//           a message request the recipient's devices also get 'request:new'
//           { from, at }. 'drop' - the sender is blocked or was declined: the
//           server reports SUCCESS but stores and delivers nothing, so the
//           sender cannot tell. 'error' - one of three refusals: you blocked
//           the recipient; the recipient accepts messages only from people they
//           know (strangers are told so, whether or not they are blocked, so a
//           block is never revealed); or the sender already used the 3
//           unanswered messages of a request. The server only ever sees
//           ciphertext.
// =============================================================================
import { z } from 'zod';
import { userExists } from '../../models/User.js';
import { createMessage, findSentMessage } from '../../models/Message.js';
import { routeMessage } from '../../models/Privacy.js';
import { isUuid, serializeMessage } from '../../utils/serialize.js';

const base64 = /^[A-Za-z0-9+/=]+$/;

const sendSchema = z
  .object({
    to: z.string().refine(isUuid),
    ciphertext: z.string().min(1).max(20000).regex(base64),
    retry: z.boolean().optional(),
    iv: z.string().min(16).max(32).regex(base64),
    ttlSeconds: z.number().int().min(5).max(604800).optional(),
    burnAfterReadSeconds: z.number().int().min(3).max(3600).optional(),
  })
  .strict();

const REFUSALS = {
  i_blocked: 'You blocked this user. Unblock them to send messages.',
  not_accepting: 'This person only accepts messages from people they know.',
  request_limit: 'This person has not accepted your message request yet.',
};

export default function register({ io, socket, allowed }) {
  const me = socket.data.user.id;

  socket.on('message:send', async (payload, ack) => {
    const reply = typeof ack === 'function' ? ack : () => {};
    try {
      if (!allowed(socket)) return reply({ ok: false, error: 'Slow down' });
      const parsed = sendSchema.safeParse(payload);
      if (!parsed.success) return reply({ ok: false, error: 'Invalid message' });
      const { to, ciphertext, iv, ttlSeconds, burnAfterReadSeconds } = parsed.data;
      if (to === me) return reply({ ok: false, error: 'Invalid recipient' });
      if (!(await userExists(to))) return reply({ ok: false, error: 'Invalid recipient' });

      const already = parsed.data.retry && (await findSentMessage({ from: me, to, iv, ciphertext }));
      if (already) {
        socket.emit('message:new', serializeMessage(already)); // only the retrying sender missed it
        return reply({ ok: true });
      }

      const verdict = await routeMessage(me, to);
      if (verdict.action === 'error') return reply({ ok: false, error: REFUSALS[verdict.code] });
      if (verdict.action === 'drop') return reply({ ok: true }); // silent: the sender cannot tell

      const msg = await createMessage({
        from: me,
        to,
        ciphertext,
        iv,
        ttlSeconds,
        burnSeconds: burnAfterReadSeconds,
      });
      io.to(`user:${me}`).to(`user:${to}`).emit('message:new', serializeMessage(msg));
      if (verdict.request && verdict.first) {
        io.to(`user:${to}`).emit('request:new', { from: me, at: new Date().toISOString() });
      }
      return reply({ ok: true });
    } catch (err) {
      console.error('[socket] message:send failed:', err.message);
      return reply({ ok: false, error: 'Server error' });
    }
  });
}

// File: server/src/socket/handlers/messages.js
// End of file