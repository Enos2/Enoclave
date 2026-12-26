// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/socket/handlers/delivery.js
// Purpose : Realtime delivery receipts for direct messages (auto-loaded by
//           socket/index.js) - the "delivered" tick. A device that has RECEIVED
//           messages emits 'message:delivered' { ids: [up to 50 message ids] }
//           (a batch, so a device that reconnects can confirm a whole backlog in
//           one go; every device may confirm, and clients should simply
//           deduplicate by id). For each id that qualifies, the SENDER's devices
//           receive 'message:delivered' { id, by, at } where "by" is the
//           recipient and "at" the server time. Qualifying means: the message was
//           really addressed to the caller, has not expired, BOTH people have
//           read receipts enabled (delivery receipts follow that same privacy
//           switch, in both directions) and neither has blocked the other - all
//           decided in models/Delivery.js. Nothing is stored. The handler ALWAYS
//           answers { ok: true } for a valid request, so it cannot be used to
//           probe message ids, privacy settings or blocks; an invalid payload
//           (not a list of 1-50 UUIDs, or unknown fields) gets { ok: false }.
//           Uses the shared per-socket rate limiter.
// =============================================================================
import { z } from 'zod';
import { deliveredTargets } from '../../models/Delivery.js';
import { isUuid } from '../../utils/serialize.js';

const schema = z.object({ ids: z.array(z.string().refine(isUuid)).min(1).max(50) }).strict();

export default function register({ io, socket, allowed }) {
  const me = socket.data.user.id;

  socket.on('message:delivered', async (payload, ack) => {
    const reply = typeof ack === 'function' ? ack : () => {};
    try {
      if (!allowed(socket, 'auto')) return reply({ ok: false, error: 'Slow down' });
      const parsed = schema.safeParse(payload);
      if (!parsed.success) return reply({ ok: false, error: 'Invalid request' });

      const rows = await deliveredTargets([...new Set(parsed.data.ids)], me);
      const at = new Date().toISOString();
      for (const row of rows) {
        io.to(`user:${row.from_id}`).emit('message:delivered', { id: row.id, by: me, at });
      }
      return reply({ ok: true });
    } catch (err) {
      console.error('[socket] message:delivered failed:', err.message);
      return reply({ ok: false, error: 'Server error' });
    }
  });
}

// File: server/src/socket/handlers/delivery.js
// End of file