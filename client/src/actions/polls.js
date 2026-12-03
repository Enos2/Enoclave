// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/polls.js
// Purpose : Group polls. It owns the 'polls' slice: byGroup (groupId -> polls,
//           newest first). A poll's question and options are ONE ciphertext
//           ({ q, o: [options] } as JSON) encrypted with the group key of the
//           group's current epoch, so the server never learns what was asked; it
//           knows only the option count, the tallies and who voted. decorate()
//           decrypts a poll from the server and validates it (question up to 300
//           characters, exactly optionCount options of up to 100 characters); a
//           poll this device cannot decrypt (for example created before the
//           user joined) keeps question = null. createPoll refuses a poll whose
//           plaintext would exceed the server's limit (2800 bytes) and sends it;
//           the live 'poll:new' event adds it for everyone, including the creator.
//           votePoll sends a vote and shows the new tallies and the user's choice
//           at once (normal polls let you change your vote until they close;
//           anonymous polls do not, and the server stores no link between you and
//           your choice). closePoll / deletePoll are for the poll's creator or a
//           group admin. applyPollUpdate / removePoll / receivePollNew back the
//           live events; loadPolls loads the polls of a group.
// =============================================================================
import { api } from '../lib/api.js';
import { defineSlice, getState, setState } from '../lib/store.js';
import { decryptGroup, encryptGroup } from './group-keys.js';

defineSlice('polls', { byGroup: {} });

const MAX_PLAIN_BYTES = 2800;
const ms = (iso) => (iso ? Date.parse(iso) : null);

function parse(text, optionCount) {
  try {
    const o = JSON.parse(text);
    if (typeof o?.q === 'string' && Array.isArray(o.o) && o.o.length === optionCount && o.o.every((s) => typeof s === 'string')) {
      return { question: o.q.slice(0, 300), options: o.o.map((s) => s.slice(0, 100)) };
    }
  } catch {
    /* not a valid poll */
  }
  return null;
}

async function decorate(raw) {
  const text = await decryptGroup(raw.groupId, raw.epoch, raw.ciphertext, raw.iv);
  const parsed = text === null ? null : parse(text, raw.optionCount);
  return {
    id: raw.id,
    groupId: raw.groupId,
    createdBy: raw.createdBy,
    anonymous: raw.anonymous,
    createdAt: ms(raw.createdAt),
    closesAt: ms(raw.closesAt),
    closed: raw.closed,
    tallies: raw.tallies,
    totalVotes: raw.totalVotes,
    hasVoted: raw.hasVoted ?? false,
    myChoice: raw.myChoice ?? null,
    question: parsed?.question ?? null,
    options: parsed?.options ?? null,
  };
}

const setList = (groupId, fn) =>
  setState((s) => ({ polls: { byGroup: { ...s.polls.byGroup, [groupId]: fn(s.polls.byGroup[groupId] ?? []) } } }));

export async function loadPolls(groupId) {
  const { polls } = await api.polls.list(groupId, { status: 'all', limit: 50 });
  const items = await Promise.all(polls.map((p) => decorate({ ...p, groupId })));
  setList(groupId, () => items);
}

export async function createPoll(groupId, { question, options, anonymous, closesInSeconds }) {
  const det = getState().groups.details[groupId];
  if (!det) throw new Error('The group is still loading');
  const plain = JSON.stringify({ q: question, o: options });
  if (new TextEncoder().encode(plain).length > MAX_PLAIN_BYTES) throw new Error('The poll is too long. Shorten the question or the options.');
  const { ciphertext, iv } = await encryptGroup(groupId, det.group.epoch, plain);
  const body = { epoch: det.group.epoch, ciphertext, iv, optionCount: options.length, anonymous: Boolean(anonymous) };
  if (closesInSeconds) body.closesInSeconds = closesInSeconds;
  await api.polls.create(groupId, body);
}

export async function receivePollNew(groupId, raw) {
  const poll = await decorate({ ...raw, groupId });
  setList(groupId, (list) => (list.some((p) => p.id === poll.id) ? list : [poll, ...list]));
}

export function applyPollUpdate(groupId, pollId, changes) {
  setList(groupId, (list) => list.map((p) => (p.id === pollId ? { ...p, ...changes } : p)));
}

export function removePoll(groupId, pollId) {
  setList(groupId, (list) => list.filter((p) => p.id !== pollId));
}

export async function votePoll(poll, option) {
  const r = await api.polls.vote(poll.id, option);
  applyPollUpdate(poll.groupId, poll.id, {
    tallies: r.tallies,
    totalVotes: r.tallies.reduce((a, b) => a + b, 0),
    hasVoted: true,
    myChoice: poll.anonymous ? null : option,
  });
}

export async function closePoll(poll) {
  const r = await api.polls.close(poll.id);
  applyPollUpdate(poll.groupId, poll.id, { closed: true, tallies: r.tallies, totalVotes: r.tallies.reduce((a, b) => a + b, 0) });
}

export async function deletePoll(poll) {
  await api.polls.remove(poll.id);
  removePoll(poll.groupId, poll.id);
}

// File: client/src/actions/polls.js
// End of file