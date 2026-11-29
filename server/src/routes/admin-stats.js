// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/routes/admin-stats.js
// Purpose : Operations dashboard for administrators, auto-mounted at
//           /api/admin-stats. Every route needs a valid session AND is_admin
//           (checked in the database on each request); everyone else gets 404 so
//           the API cannot be discovered. GET / returns AGGREGATE numbers only -
//           users (total, new in 24 h / 7 d, suspended, with two-factor),
//           activity (active sessions, users seen in 24 h, messages in 24 h),
//           content (groups, stored encrypted-file bytes, scheduled messages
//           waiting) and moderation (open and flagged reports). It never
//           contains a user name, id, message or key (see models/Stats.js).
//           GET /health returns the server's vital signs: uptime, Node version,
//           memory use, whether the database answers and how fast, and the
//           connection-pool usage (total, idle, waiting) - never configuration
//           values or secrets. Responses are Cache-Control: no-store. Rate
//           limited.
// =============================================================================
import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { adminLimiter } from '../middleware/security.js';
import { env } from '../config/env.js';
import { pool, query } from '../config/db.js';
import { getStats } from '../models/Stats.js';

const router = Router();
router.use(requireAuth, requireAdmin, adminLimiter);

router.get('/', async (req, res, next) => {
  try {
    const s = await getStats();
    res.set('Cache-Control', 'no-store');
    res.json({
      stats: {
        generatedAt: new Date().toISOString(),
        users: { total: s.users_total, last24h: s.users_24h, last7d: s.users_7d, suspended: s.suspended, withTwoFactor: s.two_factor_users },
        activity: {
          activeSessions: s.active_sessions,
          activeUsers24h: s.active_users_24h,
          messages24h: s.messages_24h,
          groupMessages24h: s.group_messages_24h,
        },
        content: { groups: s.groups_total, filesBytes: s.file_bytes, scheduledPending: s.scheduled_pending },
        moderation: { openReports: s.reports_open, flaggedReports: s.reports_flagged },
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/health', async (req, res, next) => {
  try {
    const started = process.hrtime.bigint();
    let dbOk = true;
    try {
      await query('SELECT 1');
    } catch {
      dbOk = false;
    }
    const latencyMs = Math.round(Number(process.hrtime.bigint() - started) / 1e6);
    res.set('Cache-Control', 'no-store');
    res.json({
      health: {
        ok: dbOk,
        uptimeSeconds: Math.round(process.uptime()),
        node: process.version,
        environment: env.isProd ? 'production' : 'development',
        memoryMb: Math.round(process.memoryUsage().rss / 1_048_576),
        database: { ok: dbOk, latencyMs, pool: { total: pool.totalCount, idle: pool.idleCount, waiting: pool.waitingCount } },
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;

// File: server/src/routes/admin-stats.js
// End of file