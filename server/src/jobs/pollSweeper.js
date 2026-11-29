// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/jobs/pollSweeper.js
// Purpose : Background job, started automatically at boot and run every 10
//           seconds. Closes every poll whose deadline has passed (models/Poll.js
//           does it in ONE statement, so nothing is closed twice) and sends each
//           group's current members a 'poll:closed' event { groupId, pollId,
//           tallies, totalVotes } carrying the FINAL result, so clients can show
//           it without asking. Voting stops at the exact deadline even before
//           this job runs, because the database treats a poll as closed once
//           its deadline passes; this job only records the closing and notifies
//           people. A guard flag stops a slow run from overlapping the next,
//           errors are caught and logged so the job can never crash the server,
//           and the timer is unref'd so it does not block shutdown.
// =============================================================================
import { closeDuePolls } from '../models/Poll.js';
import { listMemberIds } from '../models/Group.js';
import { emitToUsers } from '../utils/realtime.js';
import { logger } from '../utils/logger.js';

export function startPollSweeper({ io } = {}) {
  let running = false;

  const run = async () => {
    if (running) return;
    running = true;
    try {
      for (const poll of await closeDuePolls()) {
        const tallies = poll.tallies ?? [];
        emitToUsers(io, await listMemberIds(poll.group_id), 'poll:closed', {
          groupId: poll.group_id,
          pollId: poll.id,
          tallies,
          totalVotes: tallies.reduce((a, b) => a + b, 0),
        });
      }
    } catch (err) {
      logger.error('poll sweep failed', { err });
    } finally {
      running = false;
    }
  };

  run();
  const timer = setInterval(run, 10_000);
  timer.unref();
  return timer;
}

// File: server/src/jobs/pollSweeper.js
// End of file