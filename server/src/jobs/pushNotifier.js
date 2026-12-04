// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/jobs/pushNotifier.js
// Purpose : Background job, started automatically at boot (utils/loadJobs.js).
//           If push is configured (utils/pushConfig.js: VAPID keys present, or
//           TEST_MODE), it installs the realtime hook (utils/pushHook.js) on the
//           main Socket.IO namespace: from then on, every message, group message
//           and incoming call that would reach a user with NO connected device
//           also becomes a content-free push notification (utils/pushDispatch.js).
//           "Online" means the user's private room "user:<id>" has at least one
//           socket. If push is off, nothing is installed and the cost is zero. If
//           the realtime adapter cannot be observed (for example a future
//           multi-process adapter) a warning is logged and push stays off rather
//           than failing silently. Every failure is caught and logged: this job can
//           never stop the server or delay a message. Single-process by design,
//           like presence and calls.
// =============================================================================
import { getPushConfig } from '../utils/pushConfig.js';
import { dispatch } from '../utils/pushDispatch.js';
import { installPushHook } from '../utils/pushHook.js';
import { logger } from '../utils/logger.js';

export async function startPushNotifier({ io } = {}) {
  try {
    const cfg = await getPushConfig();
    if (!cfg.enabled || !io) return null;

    const adapter = io.of('/').adapter;
    const isOnline = (userId) => (adapter.rooms?.get(`user:${userId}`)?.size ?? 0) > 0;
    const remove = installPushHook(adapter, {
      isOnline,
      onPlan: dispatch,
      onError: (err) => logger.error('push planning failed', { err }),
    });
    if (!remove) logger.warn('push notifications are off: the realtime adapter cannot be observed');
    else logger.info('push notifications are on');
    return remove;
  } catch (err) {
    logger.error('push notifier failed to start', { err });
    return null;
  }
}

// File: server/src/jobs/pushNotifier.js
// End of file