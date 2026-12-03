// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/events/polls.js
// Purpose : Realtime events for group polls (auto-registered by
//           lib/registry.js). 'poll:new' (a member created a poll) decrypts and
//           adds it; 'poll:updated' carries the new vote tallies; 'poll:closed'
//           carries the FINAL result and marks the poll closed (also sent when a
//           poll's deadline passes); 'poll:deleted' removes it. Errors in the
//           asynchronous decrypt are ignored on purpose: the poll list is
//           reloaded whenever a group chat is opened or the connection returns.
// =============================================================================
import { applyPollUpdate, receivePollNew, removePoll } from '../actions/polls.js';

const quiet = (promise) => Promise.resolve(promise).catch(() => {});

export default function register({ on }) {
  on('poll:new', ({ groupId, poll }) => quiet(receivePollNew(groupId, poll)));
  on('poll:updated', ({ groupId, pollId, tallies, totalVotes }) => applyPollUpdate(groupId, pollId, { tallies, totalVotes }));
  on('poll:closed', ({ groupId, pollId, tallies, totalVotes }) => applyPollUpdate(groupId, pollId, { tallies, totalVotes, closed: true }));
  on('poll:deleted', ({ groupId, pollId }) => removePoll(groupId, pollId));
}

// File: client/src/events/polls.js
// End of file