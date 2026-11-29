// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/routes/polls.js
// Purpose : HTTP API for group polls, auto-mounted at /api/polls. The client
//           encrypts { question, options } with the group key and sends only
//           ciphertext; the server never sees what was asked.
//           POST /groups/:groupId { epoch, ciphertext, iv, optionCount (2-10),
//           anonymous?, closesInSeconds? (60 to 30 days) } creates a poll (any
//           member; the epoch must be the group's current one). GET
//           /groups/:groupId?status=open|closed|all&limit= lists polls (404 for
//           non-members). GET /:id returns one poll with tallies, your own vote
//           and - for NON-anonymous polls only - the voter list. PUT /:id/vote
//           { option } votes (a normal poll lets you change your vote until it
//           closes; an anonymous poll does not, and stores no link between you
//           and your choice). POST /:id/close and DELETE /:id: only the
//           poll's creator or a group admin. Polls close automatically at their
//           deadline (see jobs/pollSweeper.js).
//           Realtime events to every group member: 'poll:new' { groupId, poll },
//           'poll:updated' { groupId, pollId, tallies, totalVotes },
//           'poll:closed' (same fields: the final result) and 'poll:deleted'
//           { groupId, pollId }. A user who cannot see a poll always gets 404.
//           Strict zod schemas; session required; rate limited.
// =============================================================================
import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { socialLimiter } from '../middleware/security.js';
import { isUuid } from '../utils/serialize.js';
import { emitToUsers } from '../utils/realtime.js';
import { getMembership, listMemberIds } from '../models/Group.js';
import { createPoll, getPoll, listPolls, votePoll, closePoll, deletePoll } from '../models/Poll.js';

const router = Router();
router.use(requireAuth, socialLimiter);

const base64 = /^[A-Za-z0-9+/=]+$/;
const createSchema = z
  .object({
    epoch: z.number().int().min(1),
    ciphertext: z.string().min(1).max(4000).regex(base64),
    iv: z.string().min(16).max(32).regex(base64),
    optionCount: z.number().int().min(2).max(10),
    anonymous: z.boolean().default(false),
    closesInSeconds: z.number().int().min(60).max(2_592_000).optional(),
  })
  .strict();
const voteSchema = z.object({ option: z.number().int().min(0).max(9) }).strict();

const ERRORS = {
  not_found: [404, 'Not found'],
  forbidden: [403, "Only the poll's creator or a group admin can do this"],
  needs_rekey: [409, 'The group needs a new encryption key first'],
  epoch_mismatch: [409, 'The group key is out of date. Refresh and retry'],
  limit: [409, 'This group has too many open polls'],
  rate: [429, 'You created too many polls. Try again later'],
  closed: [409, 'This poll is closed'],
  already_voted: [409, 'You already voted in this anonymous poll'],
  bad_option: [400, 'Invalid option'],
};

const fail = (res, code) => {
  const [status, error] = ERRORS[code] ?? [400, 'Invalid request'];
  return res.status(status).json({ error });
};

const total = (tallies) => (tallies ?? []).reduce((a, b) => a + b, 0);

const shape = (r, mine = false) => ({
  id: r.id,
  groupId: r.group_id,
  createdBy: r.created_by,
  epoch: r.epoch,
  ciphertext: r.ciphertext,
  iv: r.iv,
  optionCount: r.option_count,
  anonymous: r.anonymous,
  createdAt: r.created_at,
  closesAt: r.closes_at,
  closed: r.is_closed,
  tallies: r.tallies,
  totalVotes: total(r.tallies),
  ...(mine ? { hasVoted: r.has_voted, myChoice: r.my_choice } : {}),
});

const result = (groupId, pollId, tallies) => ({ groupId, pollId, tallies, totalVotes: total(tallies) });

router.post('/groups/:groupId', validate(createSchema), async (req, res, next) => {
  try {
    const { groupId } = req.params;
    if (!isUuid(groupId)) return res.status(400).json({ error: 'Invalid input' });
    const r = await createPoll({ groupId, userId: req.user.id, ...req.body });
    if (r.error) return fail(res, r.error);
    const poll = shape(r.poll);
    emitToUsers(req.app.get('io'), await listMemberIds(groupId), 'poll:new', { groupId, poll });
    return res.status(201).json({ poll });
  } catch (err) {
    return next(err);
  }
});

router.get('/groups/:groupId', async (req, res, next) => {
  try {
    const { groupId } = req.params;
    if (!isUuid(groupId)) return res.status(400).json({ error: 'Invalid input' });
    if (!(await getMembership(groupId, req.user.id))) return fail(res, 'not_found');
    const status = ['open', 'closed', 'all'].includes(req.query.status) ? req.query.status : 'all';
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 100);
    const rows = await listPolls({ groupId, userId: req.user.id, status, limit });
    return res.json({ polls: rows.map((r) => shape(r, true)) });
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!isUuid(req.params.id)) return res.status(400).json({ error: 'Invalid input' });
    const r = await getPoll(req.params.id, req.user.id);
    if (!r) return fail(res, 'not_found');
    const body = { poll: shape(r.poll, true) };
    if (r.voters) body.voters = r.voters.map((v) => ({ userId: v.user_id, choice: v.choice }));
    return res.json(body);
  } catch (err) {
    return next(err);
  }
});

router.put('/:id/vote', validate(voteSchema), async (req, res, next) => {
  try {
    if (!isUuid(req.params.id)) return res.status(400).json({ error: 'Invalid input' });
    const r = await votePoll({ pollId: req.params.id, userId: req.user.id, option: req.body.option });
    if (r.error) return fail(res, r.error);
    emitToUsers(req.app.get('io'), await listMemberIds(r.groupId), 'poll:updated', result(r.groupId, req.params.id, r.tallies));
    return res.json({ ok: true, tallies: r.tallies });
  } catch (err) {
    return next(err);
  }
});

router.post('/:id/close', async (req, res, next) => {
  try {
    if (!isUuid(req.params.id)) return res.status(400).json({ error: 'Invalid input' });
    const r = await closePoll({ pollId: req.params.id, userId: req.user.id });
    if (r.error) return fail(res, r.error);
    emitToUsers(req.app.get('io'), await listMemberIds(r.groupId), 'poll:closed', result(r.groupId, req.params.id, r.tallies));
    return res.json({ ok: true, tallies: r.tallies });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!isUuid(req.params.id)) return res.status(400).json({ error: 'Invalid input' });
    const r = await deletePoll({ pollId: req.params.id, userId: req.user.id });
    if (r.error) return fail(res, r.error);
    emitToUsers(req.app.get('io'), await listMemberIds(r.groupId), 'poll:deleted', { groupId: r.groupId, pollId: req.params.id });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

export default router;

// File: server/src/routes/polls.js
// End of file