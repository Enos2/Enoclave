// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/router-store.test.mjs
// Purpose : Automated tests for the two tiny infrastructure modules every
//           screen depends on, run in Node:  npm test
//           router: match() extracts and decodes route parameters, rejects
//           paths with a different shape or a different fixed segment, treats "/"
//           correctly and ignores a query string. store: defineSlice adds state,
//           setState merges objects and functions, resetState returns to the
//           initial values in ONE update while applying overrides, and the core
//           slices exist with their initial values.
// =============================================================================
import assert from 'node:assert/strict';
import test from 'node:test';
import { match } from '../src/lib/router.js';
import { defineSlice, getState, resetState, setState } from '../src/lib/store.js';

test('router: match extracts, decodes and rejects', () => {
  assert.deepEqual(match('/chat/:peerId', '/chat/abc%20d'), { peerId: 'abc d' });
  assert.deepEqual(match('/chat/:id', '/chat/1?x=2'), { id: '1' });
  assert.deepEqual(match('/', '/'), {});
  assert.equal(match('/', '/chat/x'), null);
  assert.equal(match('/chat/:peerId', '/settings'), null);
  assert.equal(match('/chat/:peerId', '/chat/a/b'), null);
  assert.equal(match('/group/:id/info', '/group/7/other'), null);
});

test('store: slices, patches, functions and reset', () => {
  assert.equal(getState().phase, 'loading');
  assert.equal(getState().me, null);
  assert.equal(getState().connection, 'offline');

  defineSlice('demo', { n: 0 });
  assert.deepEqual(getState().demo, { n: 0 });
  setState({ demo: { n: 1 } });
  assert.equal(getState().demo.n, 1);
  setState((s) => ({ demo: { n: s.demo.n + 1 } }));
  assert.equal(getState().demo.n, 2);

  setState({ me: { id: 'u1' }, phase: 'ready' });
  resetState({ phase: 'signedOut', notice: 'bye' });
  assert.deepEqual(getState().demo, { n: 0 });
  assert.equal(getState().me, null);
  assert.equal(getState().phase, 'signedOut');
  assert.equal(getState().notice, 'bye');
});

// File: client/tests/router-store.test.mjs
// End of file