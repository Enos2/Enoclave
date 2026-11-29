// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/jobs/moderationSweeper.js
// Purpose : Background job, started automatically at boot and run every hour.
//           Enforces the retention policy for moderation data: reports that
//           were resolved or dismissed more than 180 days ago are deleted
//           (together with their evidence snapshots), and moderation audit
//           entries older than one year are deleted. Open reports are never
//           deleted automatically. A guard flag stops a slow run from
//           overlapping the next, errors are caught and logged so the job can
//           never crash the server, and the timer is unref'd so it does not
//           block shutdown.
// =============================================================================
import { sweepModeration } from '../models/Moderation.js';
import { logger } from '../utils/logger.js';

export function startModerationSweeper() {
  let running = false;

  const run = async () => {
    if (running) return;
    running = true;
    try {
      await sweepModeration();
    } catch (err) {
      logger.error('moderation sweep failed', { err });
    } finally {
      running = false;
    }
  };

  run();
  const timer = setInterval(run, 60 * 60_000);
  timer.unref();
  return timer;
}

// File: server/src/jobs/moderationSweeper.js
// End of file