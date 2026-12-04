// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/utils/pushDispatch.js
// Purpose : Turns a plan - [{ userId, type, chat }] from utils/pushPlanner.js -
//           into actual pushes. Steps, in order: (1) keep only people with at
//           least one ACTIVE subscription (a logged-out or suspended person has
//           none); (2) drop message and group notifications for chats the person
//           MUTED (calls and tests are never muted); (3) apply anti-spam limits to
//           message and group notifications: at most one per person per chat every
//           15 seconds and ten per person per minute (the in-memory counters are
//           pruned so they stay small); calls are never limited; (4) send to every
//           active device of the person with utils/pushSender.js, deleting
//           subscriptions the push service reports as gone and counting failures.
//           The payload is only { v: 1, type, chat? } - never message text. It
//           returns the number of pushes accepted by the push services, and is
//           used both by the realtime hook (jobs/pushNotifier.js) and by the "send
//           a test notification" route.
// =============================================================================
import { activeSubscriptions, markResult, mutedUsers, removeById } from '../models/Push.js';
import { sendPush } from './pushSender.js';

const CHAT_WINDOW_MS = 15_000;
const USER_WINDOW_MS = 60_000;
const USER_MAX = 10;

const chatLast = new Map();
const userHits = new Map();

function allowedNow(item, now = Date.now()) {
  if (item.type === 'call' || item.type === 'test') return true;
  const key = `${item.userId}:${item.chat}`;
  if (now - (chatLast.get(key) ?? 0) < CHAT_WINDOW_MS) return false;
  const hits = (userHits.get(item.userId) ?? []).filter((t) => now - t < USER_WINDOW_MS);
  if (hits.length >= USER_MAX) {
    userHits.set(item.userId, hits);
    return false;
  }
  hits.push(now);
  userHits.set(item.userId, hits);
  chatLast.set(key, now);
  if (chatLast.size > 5000) {
    for (const [k, t] of chatLast) if (now - t > CHAT_WINDOW_MS) chatLast.delete(k);
  }
  return true;
}

export async function dispatch(items) {
  const subs = await activeSubscriptions([...new Set(items.map((i) => i.userId))]);
  const withDevice = new Set(subs.map((s) => s.user_id));
  let wanted = items.filter((i) => withDevice.has(i.userId));
  if (!wanted.length) return 0;

  const chatItems = wanted.filter((i) => i.type === 'message' || i.type === 'group');
  const muted = new Set();
  for (const chat of new Set(chatItems.map((i) => i.chat))) {
    const ids = chatItems.filter((i) => i.chat === chat).map((i) => i.userId);
    for (const userId of await mutedUsers(ids, chat)) muted.add(`${userId}:${chat}`);
  }
  const isMuted = (i) => (i.type === 'message' || i.type === 'group') && muted.has(`${i.userId}:${i.chat}`);
  wanted = wanted.filter((i) => !isMuted(i) && allowedNow(i));

  let sent = 0;
  for (const item of wanted) {
    const payload = { v: 1, type: item.type, ...(item.chat ? { chat: item.chat } : {}) };
    for (const sub of subs.filter((s) => s.user_id === item.userId)) {
      const result = await sendPush(sub, payload);
      if (result === 'ok') {
        sent += 1;
        await markResult(sub.id, 'ok');
      } else if (result === 'gone') {
        await removeById(sub.id);
      } else {
        await markResult(sub.id, 'failed');
      }
    }
  }
  return sent;
}

// File: server/src/utils/pushDispatch.js
// End of file