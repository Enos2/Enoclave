// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/tests/with-server.mjs
// Purpose : Runs the automated tests WITHOUT needing a second terminal. It
//           starts its own copy of the API server (in test mode, with quiet
//           logging), waits until GET /api/ready answers, runs the test files,
//           then stops the server. With no arguments it runs every suite
//           (tests/run-all.mjs); with arguments it runs just those files:
//             npm test                          all suites
//             npm test -- day9.mjs              one suite
//             npm test -- day9.mjs day10.mjs    several suites
//           RECAP: the output of every suite is shown live AND analysed, and a
//           short RECAP is printed at the very end: one line per suite
//           (passed/failed counts), every failed check, and, for a suite that
//           crashed or never reported totals, its last lines. The full output
//           is also written to tests/last-run.log (ANSI colours removed; *.log
//           is ignored by Git). If something goes wrong, the RECAP is all that
//           needs to be shared.
//           TIMEOUTS: a single suite gets 15 minutes and a full run 90 minutes;
//           a stuck suite is killed together with everything it started
//           (taskkill /T on Windows) and reported as timed out.
//           BEFORE starting the server it checks the database, because "cannot
//           reach the database" is the most common reason for a failed start and
//           takes 30 seconds to discover otherwise: (1) a remote database host
//           name must be resolvable (only the host name is ever printed, never
//           the password); (2) a LOCAL database (localhost / 127.0.0.1) gets up
//           to 30 seconds to start accepting connections, and if nothing ever
//           listens on its port the runner stops with a checklist. If the server
//           still cannot start, the runner prints the server's own output PLUS a
//           plain-language explanation of the likely cause. If something is
//           ALREADY answering on port 5000 the runner refuses to start (it could
//           not control that server's test mode) and explains how to stop it.
//           Only file names inside the tests folder are accepted.
// =============================================================================
import { spawn } from 'node:child_process';
import dns from 'node:dns/promises';
import { createWriteStream, existsSync, readdirSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TESTS = path.join(ROOT, 'tests');
const LOG_FILE = path.join(TESTS, 'last-run.log');
const BASE = 'http://localhost:5000';
const STARTUP_TIMEOUT_MS = 90_000;
const LOCAL_DB_WAIT_SECONDS = 30;
const SUITE_TIMEOUT_MS = 15 * 60_000;
const ALL_TIMEOUT_MS = 90 * 60_000;
const TAIL_LINES = 80;

dotenv.config({ path: path.join(ROOT, '.env'), quiet: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const green = (s) => `\x1b[32m${s}\x1b[0m`;
const red = (s) => `\x1b[31m${s}\x1b[0m`;
// eslint-disable-next-line no-control-regex
const stripAnsi = (s) => s.replace(/\x1b\[[0-9;]*m/g, '');

async function answers(pathname) {
  try {
    return await fetch(`${BASE}${pathname}`, { signal: AbortSignal.timeout(2500) });
  } catch {
    return null;
  }
}

// { host, port } from DATABASE_URL, or null if it is missing or malformed (the server reports that itself).
function databaseTarget() {
  const raw = process.env.DATABASE_URL;
  if (!raw) return null;
  try {
    const u = new URL(raw);
    return { host: u.hostname.replace(/^\[|\]$/g, ''), port: Number(u.port) || 5432 };
  } catch {
    return null;
  }
}

const isLocalHost = (host) => host === 'localhost' || host === '127.0.0.1' || host === '::1';

function portOpen(host, port) {
  return new Promise((resolve) => {
    const socket = net.connect({ host, port });
    const done = (ok) => {
      socket.destroy();
      resolve(ok);
    };
    socket.setTimeout(1500);
    socket.once('connect', () => done(true));
    socket.once('error', () => done(false));
    socket.once('timeout', () => done(false));
  });
}

// Returns { host } when a REMOTE database host name cannot be resolved, otherwise null.
async function databaseHostProblem() {
  const t = databaseTarget();
  if (!t || isLocalHost(t.host) || /^[\d.:]+$/.test(t.host)) return null;
  try {
    await dns.lookup(t.host);
    return null;
  } catch {
    return { host: t.host };
  }
}

// Gives a LOCAL database up to 30 seconds to start listening. Returns { host, port } if it never does.
async function waitForLocalDatabase() {
  const t = databaseTarget();
  if (!t || !isLocalHost(t.host)) return null;
  if (await portOpen(t.host, t.port)) return null;
  console.log(`Waiting for the local database on ${t.host}:${t.port} (up to ${LOCAL_DB_WAIT_SECONDS} seconds)...`);
  for (let i = 0; i < LOCAL_DB_WAIT_SECONDS; i += 1) {
    await sleep(1000);
    if (await portOpen(t.host, t.port)) return null;
  }
  return t;
}

function explain(text) {
  const rules = [
    [/ENOTFOUND|EAI_AGAIN/, 'The database address could not be found: an internet/DNS problem on this computer. See docs/LOCAL-DB.md.'],
    [/ECONNREFUSED.*:5432/, 'Nothing is listening on the database port. If you use a local database, start it.'],
    [/ETIMEDOUT|timeout expired|connection timeout/i, 'Connecting to the database timed out: a network, VPN or firewall problem, or Neon is waking up (try again).'],
    [/password authentication failed/i, 'The database rejected the user name or password in DATABASE_URL.'],
    [/\[env\]/, 'A required setting in server/.env is missing or invalid (see the [env] line above).'],
    [/EADDRINUSE/, 'Port 5000 is already used by another program.'],
    [/Cannot find module|ERR_MODULE_NOT_FOUND|does not provide an export named|SyntaxError/, 'A source file is missing, empty or out of date. The lines above name it.'],
  ];
  return rules.filter(([re]) => re.test(text)).map(([, message]) => message);
}

// Stops a child AND everything it started (run-all.mjs starts the suites).
function killTree(child) {
  if (!child.pid) return;
  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
  } else {
    child.kill('SIGKILL');
  }
}

// ---- Results analysis ------------------------------------------------------------------------

const entries = new Map(); // suite name -> { passed, failed, failures[], tail[] }
const entry = (name) => {
  if (!entries.has(name)) entries.set(name, { passed: null, failed: null, failures: [], tail: [] });
  return entries.get(name);
};

// "initial" is the suite name, or null when run-all.mjs announces each suite itself with a header line.
function makeLineHandler(initial) {
  let current = initial;
  if (current) entry(current);
  return (line) => {
    const header = line.match(/^=+ (day\d+[a-z]?\.mjs) =+$/);
    if (header) {
      current = header[1];
      entry(current);
      return;
    }
    if (!current) return;
    if (/^(PASS|FAIL)\s+day\d+[a-z]?\.mjs$/.test(line)) return; // run-all's own summary lines
    const e = entry(current);
    const totals = line.match(/^(\d+) passed, (\d+) failed$/);
    if (totals) {
      e.passed = Number(totals[1]);
      e.failed = Number(totals[2]);
      return;
    }
    if (/^FAIL\s/.test(line)) e.failures.push(line.trim());
    if (line.trim()) {
      e.tail.push(line);
      if (e.tail.length > 6) e.tail.shift();
    }
  };
}

function makeFeeder(handle) {
  let buffer = '';
  return {
    push(text) {
      buffer += text;
      let i = buffer.indexOf('\n');
      while (i >= 0) {
        handle(buffer.slice(0, i).replace(/\r$/, ''));
        buffer = buffer.slice(i + 1);
        i = buffer.indexOf('\n');
      }
    },
    flush() {
      if (buffer) handle(buffer.replace(/\r$/, ''));
      buffer = '';
    },
  };
}

// ---- Arguments and pre-flight checks -------------------------------------------------------------

const requested = process.argv.slice(2);
const suites = requested.length ? requested : ['run-all.mjs'];
for (const s of suites) {
  if (!/^[a-z0-9_-]+\.mjs$/i.test(s) || s === 'with-server.mjs' || !existsSync(path.join(TESTS, s))) {
    console.error(`Unknown test file: ${s}`);
    console.error('Examples:  npm test    |    npm test -- day9.mjs    |    npm test -- day9.mjs day10.mjs');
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

const dbProblem = await databaseHostProblem();
if (dbProblem) {
  console.error(`\nThe database host cannot be found: ${dbProblem.host}`);
  console.error('This is a network/DNS problem on this computer, not a code problem. Check, in order:');
  console.error('  1. Internet: open a website, or run  Resolve-DnsName google.com');
  console.error('  2. If other sites work: the Neon project may be deleted or paused, or its address changed.');
  console.error('     Open the Neon dashboard > Connect and compare the host with the one above.');
  console.error('  3. Try a public DNS (1.1.1.1 or 8.8.8.8) or turn off any VPN.');
  console.error('  4. Develop against a local database instead: see docs/LOCAL-DB.md\n');
  process.exit(1);
}

const localProblem = await waitForLocalDatabase();
if (localProblem) {
  console.error(`\nNothing is listening on ${localProblem.host}:${localProblem.port}, so the local database is not running.`);
  console.error('Fix, in order:');
  console.error('  1. Start it: Get-Service postgresql*  then  Start-Service <name>  (Administrator PowerShell),');
  console.error('     or run scripts\\setup-local-db.ps1 (docs/LOCAL-DB.md).');
  console.error('  2. Or switch back to Neon with  Copy-Item .env.neon .env -Force  (needs internet).');
  console.error('Check the port with:  Test-NetConnection 127.0.0.1 -Port 5432\n');
  process.exit(1);
}

// ---- Start the server ---------------------------------------------------------------------------

const childEnv = { ...process.env, TEST_MODE: '1', LOG_LEVEL: 'warn', NODE_ENV: 'development' };

console.log('Starting the server for the tests (10-40 seconds; Neon may need to wake up)...');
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
  const output = tail.join('\n');
  console.error(output || '(no output)');
  const hints = explain(output);
  if (hints.length) console.error(`\nLikely cause:\n  - ${hints.join('\n  - ')}`);
  await stop();
  process.exit(1);
}
console.log(`Server ready after ${Math.round((Date.now() - started) / 1000)} seconds.\n`);

// ---- Run the suites -------------------------------------------------------------------------------

const log = createWriteStream(LOG_FILE, { flags: 'w' });

function runSuite(suite) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join('tests', suite)], {
      cwd: ROOT,
      env: childEnv,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const handle = makeLineHandler(suite === 'run-all.mjs' ? null : suite);
    const out = makeFeeder(handle);
    const err = makeFeeder(handle);
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      killTree(child);
    }, suite === 'run-all.mjs' ? ALL_TIMEOUT_MS : SUITE_TIMEOUT_MS);

    child.stdout.on('data', (chunk) => {
      process.stdout.write(chunk);
      const text = stripAnsi(chunk.toString());
      log.write(text);
      out.push(text);
    });
    child.stderr.on('data', (chunk) => {
      process.stderr.write(chunk);
      const text = stripAnsi(chunk.toString());
      log.write(text);
      err.push(text);
    });
    child.on('error', () => {
      clearTimeout(timer);
      resolve({ code: 1, timedOut });
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      out.flush();
      err.flush();
      resolve({ code: code ?? 1, timedOut });
    });
  });
}

const outcomes = new Map();
for (const suite of suites) outcomes.set(suite, await runSuite(suite));

// ---- Recap ------------------------------------------------------------------------------------------

const expected =
  suites.length === 1 && suites[0] === 'run-all.mjs'
    ? readdirSync(TESTS)
        .filter((f) => /^day\d+[a-z]?\.mjs$/.test(f))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    : suites;

// The RECAP goes to the screen AND to the log file, which CI reads it from.
const say = (line) => {
  console.log(line);
  log.write(`${stripAnsi(line)}\n`);
};

say('\n================ RECAP ================');
let problems = 0;
for (const name of expected) {
  const e = entries.get(name);
  if (!e) {
    say(`${red('NOT RUN')}  ${name}`);
    problems += 1;
    continue;
  }
  if (e.passed === null) {
    const o = outcomes.get(name) ?? outcomes.get('run-all.mjs');
    say(`${red('NO RESULT')}  ${name}${o?.timedOut ? ' (timed out)' : ' (crashed or stopped early)'}`);
    for (const line of e.tail) say(`    ${line}`);
    problems += 1;
    continue;
  }
  const ok = e.failed === 0;
  say(`${ok ? green('PASS') : red('FAIL')}  ${name.padEnd(11)} ${e.passed} passed, ${e.failed} failed`);
  if (!ok) problems += 1;
}

const failures = [...entries.entries()].flatMap(([name, e]) => e.failures.map((f) => `[${name}] ${f}`));
if (failures.length) {
  say('\nFailed checks:');
  for (const f of failures) say(`  ${f}`);
}

const diedEarly = exited; // stop() below sets "exited", so this is read first
const failed = () => problems > 0 || badExit || diedEarly;
const badExit = [...outcomes.values()].some((o) => o.code !== 0);
if (diedEarly) say(`\n${red('The server stopped during the run.')}`);
if (failed()) {
  const lines = tail.filter((l) => !l.includes('"msg":"slow query"'));
  if (lines.length) say(`\nServer warnings and errors during the run:\n${lines.slice(-30).join('\n')}`);
  say(`\n${red('Problems found.')} Share this RECAP (the full output is in tests/last-run.log).`);
} else {
  say(`\n${green('All suites passed.')}`);
}

await stop();
await new Promise((resolve) => log.end(resolve));
process.exit(failed() ? 1 : 0);

// File: server/tests/with-server.mjs
// End of file