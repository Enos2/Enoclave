// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/tests/with-server.mjs
// Purpose : Runs the automated tests WITHOUT needing a second terminal. It
//           starts its own copy of the API server (in test mode, with quiet
//           logging), waits until GET /api/ready answers, runs the test files,
//           then stops the server. With no arguments it runs every suite
//           (tests/run-all.mjs); with arguments it runs just those files:
//             npm test                      all suites
//             npm test -- day9.mjs          one suite
//             npm test -- day8.mjs day9.mjs several suites
//           If the server cannot start (a syntax error, a missing file, a bad
//           .env value, an unreachable database) the runner prints the server's
//           own output so the real cause is visible instead of a confusing
//           "ECONNREFUSED" from the tests. If any suite fails, the server's
//           warnings and errors from the run are printed too. If something is
//           ALREADY answering on port 5000 the runner refuses to start (it
//           could not control that server's test mode) and explains how to
//           stop it. Only file names inside the tests folder are accepted.
// =============================================================================
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TESTS = path.join(ROOT, 'tests');
const BASE = 'http://localhost:5000';
const STARTUP_TIMEOUT_MS = 90_000;
const TAIL_LINES = 80;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function answers(pathname) {
  try {
    return await fetch(`${BASE}${pathname}`, { signal: AbortSignal.timeout(2500) });
  } catch {
    return null;
  }
}

const requested = process.argv.slice(2);
const suites = requested.length ? requested : ['run-all.mjs'];
for (const s of suites) {
  if (!/^[a-z0-9_-]+\.mjs$/i.test(s) || s === 'with-server.mjs' || !existsSync(path.join(TESTS, s))) {
    console.error(`Unknown test file: ${s}`);
    console.error('Examples:  npm test    |    npm test -- day9.mjs');
    process.exit(1);
  }
}

if (await answers('/api/health')) {
  console.error('\nSomething is already answering on http://localhost:5000.');
  console.error('Stop it first (Ctrl+C in the terminal running "npm run dev"), or find it with:');
  console.error('  Get-NetTCPConnection -LocalPort 5000 -State Listen | Select-Object OwningProcess');
  console.error('  Stop-Process -Id <that number>');
  console.error('Then run this again.\n');
  process.exit(1);
}

const childEnv = { ...process.env, TEST_MODE: '1', LOG_LEVEL: 'warn', NODE_ENV: 'development' };

console.log('Starting the server for the tests (10-30 seconds; Neon may need to wake up)...');
const server = spawn(process.execPath, ['src/server.js'], { cwd: ROOT, env: childEnv, stdio: ['ignore', 'pipe', 'pipe'] });

const tail = [];
const remember = (chunk) => {
  for (const line of chunk.toString().split(/\r?\n/)) {
    if (!line) continue;
    tail.push(line);
    if (tail.length > TAIL_LINES) tail.shift();
  }
};
server.stdout.on('data', remember);
server.stderr.on('data', remember);

let exited = false;
server.on('exit', () => {
  exited = true;
});

async function stop() {
  if (exited) return;
  server.kill();
  for (let i = 0; i < 30 && !exited; i += 1) await sleep(100);
}

process.on('SIGINT', async () => {
  await stop();
  process.exit(130);
});

const started = Date.now();
let ready = false;
while (!exited && Date.now() - started < STARTUP_TIMEOUT_MS) {
  const res = await answers('/api/ready');
  if (res?.ok) {
    ready = true;
    break;
  }
  await sleep(500);
}

if (!ready) {
  console.error(exited ? '\nThe server crashed while starting. Its output:\n' : '\nThe server did not become ready within 90 seconds. Its output:\n');
  console.error(tail.join('\n') || '(no output)');
  await stop();
  process.exit(1);
}
console.log(`Server ready after ${Math.round((Date.now() - started) / 1000)} seconds.\n`);

const results = [];
for (const suite of suites) {
  const code = await new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join('tests', suite)], { cwd: ROOT, env: childEnv, stdio: 'inherit' });
    child.on('exit', (c) => resolve(c ?? 1));
    child.on('error', () => resolve(1));
  });
  results.push({ suite, ok: code === 0 });
}

const failed = results.some((r) => !r.ok);
if (exited) console.error('\nThe server stopped during the run.');
if (failed || exited) {
  const lines = tail.filter((l) => !l.includes('"msg":"slow query"'));
  if (lines.length) console.error(`\nServer warnings and errors during the run:\n${lines.slice(-30).join('\n')}`);
}

await stop();
process.exit(failed ? 1 : 0);

// File: server/tests/with-server.mjs
// End of file