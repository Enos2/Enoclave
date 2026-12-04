// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/lib/util.mjs
// Purpose : Small helpers shared by the end-to-end test runner, free of any
//           browser or Playwright import so they are unit-tested in Node
//           (tests/e2e-helpers.test.mjs). APP is the address of the web app under
//           test and PASSWORD the passphrase every throw-away test account uses.
//           green/red/yellow colour text for the terminal; stripAnsi removes the
//           colours again (for the log file); sleep waits; rand makes a 5-digit
//           tag that keeps each run's accounts and message texts unique;
//           uniqueName builds a valid username (e2e_<label>_<tag>, lowercase
//           letters, digits and underscore, at most 24 characters); until(fn,
//           options) polls a function until it returns something truthy and
//           otherwise throws an error that names what was awaited and the last
//           problem seen; withTimeout rejects a promise that takes too long (and
//           always clears its timer); excerpt collapses whitespace and shortens
//           text for readable reports.
// =============================================================================
export const APP = 'http://localhost:5173';
export const PASSWORD = 'correct-horse-battery';

const paint = (code) => (text) => `\x1b[${code}m${text}\x1b[0m`;
export const green = paint(32);
export const red = paint(31);
export const yellow = paint(33);

// eslint-disable-next-line no-control-regex
export const stripAnsi = (text) => String(text).replace(/\x1b\[[0-9;]*m/g, '');

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const rand = () => String(Math.floor(Math.random() * 90000) + 10000);

export function uniqueName(label, tag) {
  const clean = String(label).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8) || 'user';
  return `e2e_${clean}_${tag}`;
}

export async function until(fn, { timeout = 10_000, interval = 200, message = 'the condition' } = {}) {
  const end = Date.now() + timeout;
  let lastError = null;
  for (;;) {
    try {
      const value = await fn();
      if (value) return value;
      lastError = null;
    } catch (err) {
      lastError = err;
    }
    if (Date.now() >= end) break;
    await sleep(interval);
  }
  throw new Error(`Timed out after ${timeout} ms waiting for ${message}${lastError ? ` (${String(lastError.message).split('\n')[0]})` : ''}`);
}

export function withTimeout(promise, ms, message) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

export const excerpt = (text, max = 500) => String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

// File: client/e2e/lib/util.mjs
// End of file