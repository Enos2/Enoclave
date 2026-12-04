// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/run.mjs
// Purpose : The browser end-to-end test runner:  npm run e2e
//             npm run e2e -- direct group   only scenarios whose name contains a word
//             npm run e2e:headed            show the browsers (slowed down)
//             npm run e2e:prod              test the PRODUCTION build (vite build +
//                                           vite preview) instead of the dev server
//           PRE-FLIGHT: Playwright and its Chromium must be installed, the server and
//           client folders must exist, and ports 5000 and 5173 must be free (if not,
//           it says what to stop). It then starts the API in TEST_MODE (rate limits
//           raised; refused in production by the server itself) with the client origin
//           set to http://localhost:5173 and waits until GET /api/ready answers; if the
//           server dies it prints its output plus a plain-language likely cause. It
//           starts the web app (Vite), launches Chromium with fake microphone and
//           camera for the call and voice tests, and runs every scenario in
//           e2e/scenarios (files named NN-name.mjs; each exports name, title,
//           optional timeout and run(t)) one after another, 4 minutes each unless the
//           scenario says otherwise. A scenario that takes too long or crashes is
//           reported, never hangs the run; the whole run is stopped after 60 minutes.
//           RECAP: one line per scenario, then every failure with its step, error,
//           the page address, page text and browser diagnostics of each simulated
//           person, and the API server's recent warnings and errors. Everything is
//           also written to e2e/last-run.log; screenshots of failures go to
//           e2e/artifacts. WARNING: the run creates throw-away accounts in whatever
//           database server/.env points to - use a development database only.
// =============================================================================
import { spawn } from 'node:child_process';
import { createWriteStream, existsSync, mkdirSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Toolkit } from './lib/toolkit.mjs';
import { green, red, sleep, stripAnsi, withTimeout } from './lib/util.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CLIENT = path.resolve(HERE, '..');
const SERVER = path.resolve(CLIENT, '..', 'server');
const SCENARIOS = path.join(HERE, 'scenarios');
const ARTIFACTS = path.join(HERE, 'artifacts');
const LOG = path.join(HERE, 'last-run.log');
const API = 'http://localhost:5000';
const APP = 'http://localhost:5173';
const VITE = path.join(CLIENT, 'node_modules', 'vite', 'bin', 'vite.js');
const SCENARIO_TIMEOUT = 240_000;
const RUN_LIMIT = 60 * 60_000;

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
const filters = args.filter((a) => !a.startsWith('--')).map((a) => a.toLowerCase());

mkdirSync(ARTIFACTS, { recursive: true });
const logStream = createWriteStream(LOG, { flags: 'w' });
const out = (line = '') => {
  console.log(line);
  logStream.write(`${stripAnsi(line)}\n`);
};

let apiProc = null;
let webProc = null;
let browser = null;

function start(command, commandArgs, options) {
  const child = spawn(command, commandArgs, { ...options, stdio: ['ignore', 'pipe', 'pipe'] });
  const handle = { child, tail: [], exited: false };
  const remember = (chunk) => {
    for (const line of chunk.toString().split(/\r?\n/)) {
      if (!line) continue;
      handle.tail.push(line);
      if (handle.tail.length > 80) handle.tail.shift();
    }
  };
  child.stdout.on('data', remember);
  child.stderr.on('data', remember);
  child.on('exit', () => {
    handle.exited = true;
  });
  return handle;
}

async function stop(handle) {
  if (!handle || handle.exited) return;
  if (process.platform === 'win32') spawn('taskkill', ['/pid', String(handle.child.pid), '/T', '/F'], { stdio: 'ignore' });
  else handle.child.kill('SIGTERM');
  for (let i = 0; i < 30 && !handle.exited; i += 1) await sleep(100);
}

async function shutdown() {
  await browser?.close().catch(() => {});
  await stop(webProc);
  await stop(apiProc);
}

async function bail(message, code = 1) {
  out(`\n${red(message)}\n`);
  await shutdown();
  await new Promise((resolve) => logStream.end(resolve));
  process.exit(code);
}

function runToEnd(command, commandArgs, options) {
  return new Promise((resolve) => {
    const child = spawn(command, commandArgs, { ...options, stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '';
    child.stdout.on('data', (c) => {
      output += c;
    });
    child.stderr.on('data', (c) => {
      output += c;
    });
    child.on('close', (code) => resolve({ code, output: output.slice(-4000) }));
    child.on('error', (err) => resolve({ code: 1, output: String(err.message) }));
  });
}

async function isUp(url) {
  try {
    await fetch(url, { signal: AbortSignal.timeout(1500) });
    return true;
  } catch {
    return false;
  }
}

async function waitFor(url, handle, ms) {
  const end = Date.now() + ms;
  while (!handle.exited && Date.now() < end) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(2500) });
      if (res.ok) return true;
    } catch {
      /* not up yet */
    }
    await sleep(500);
  }
  return false;
}

function explain(text) {
  const rules = [
    [/ENOTFOUND|EAI_AGAIN/, 'The database address could not be found: an internet or DNS problem (see docs/LOCAL-DB.md).'],
    [/ECONNREFUSED.*:5432/, 'Nothing is listening on the database port: start your local PostgreSQL.'],
    [/ETIMEDOUT|timeout expired|connection timeout/i, 'Connecting to the database timed out (network, VPN, or Neon waking up: try again).'],
    [/password authentication failed/i, 'The database rejected the user name or password in server/.env.'],
    [/\[env\]/, 'A required setting in server/.env is missing or invalid.'],
    [/EADDRINUSE/, 'A port is already in use by another program.'],
    [/Cannot find module|ERR_MODULE_NOT_FOUND|does not provide an export named|SyntaxError/, 'A source file is missing, empty or out of date.'],
  ];
  return rules.filter(([re]) => re.test(text)).map(([, message]) => message);
}

const hard = setTimeout(() => {
  out(red('The run exceeded 60 minutes and was stopped.'));
  shutdown().finally(() => process.exit(1));
}, RUN_LIMIT);
hard.unref();
process.on('SIGINT', () => shutdown().finally(() => process.exit(130)));

// ---- pre-flight ---------------------------------------------------------------------------------

let playwright = null;
try {
  playwright = await import('playwright');
} catch {
  await bail('Playwright is not installed. Run in the client folder:\n  npm install -D playwright\n  npx playwright install chromium');
}
const { chromium } = playwright;
if (!existsSync(chromium.executablePath())) await bail('The Chromium browser for Playwright is not installed. Run:\n  npx playwright install chromium');
if (!existsSync(VITE)) await bail('Run "npm install" in the client folder first.');
if (!existsSync(path.join(SERVER, 'src', 'server.js'))) await bail(`Cannot find the server at ${SERVER}.`);
if (await isUp(`${API}/api/health`)) await bail('Something already answers on http://localhost:5000. Stop the API dev server (Ctrl+C) and run this again.');
if (await isUp(APP)) await bail('Something already answers on http://localhost:5173. Stop the client dev server (Ctrl+C) and run this again.');

// ---- start the API and the web app ------------------------------------------------------------------

out('Starting the API in test mode (this can take up to a minute while the database wakes up)...');
const startedApi = Date.now();
apiProc = start(process.execPath, ['src/server.js'], {
  cwd: SERVER,
  env: { ...process.env, TEST_MODE: '1', LOG_LEVEL: 'warn', NODE_ENV: 'development', CLIENT_ORIGIN: APP, PORT: '5000' },
});
if (!(await waitFor(`${API}/api/ready`, apiProc, 120_000))) {
  const output = apiProc.tail.join('\n');
  const hints = explain(output);
  await bail(`The API did not start. Its output:\n\n${output || '(no output)'}${hints.length ? `\n\nLikely cause:\n  - ${hints.join('\n  - ')}` : ''}`);
}
out(`API ready after ${Math.round((Date.now() - startedApi) / 1000)} seconds.`);

if (flags.has('--preview')) {
  out('Building the production bundle...');
  const build = await runToEnd(process.execPath, [VITE, 'build'], { cwd: CLIENT, env: process.env });
  if (build.code !== 0) await bail(`The production build failed:\n${build.output}`);
  webProc = start(process.execPath, [VITE, 'preview', '--port', '5173', '--strictPort'], { cwd: CLIENT, env: process.env });
} else {
  webProc = start(process.execPath, [VITE, '--port', '5173', '--strictPort'], { cwd: CLIENT, env: process.env });
}
if (!(await waitFor(APP, webProc, 90_000))) await bail(`The web app did not start. Its output:\n\n${webProc.tail.join('\n') || '(no output)'}`);
out(`Web app ready (${flags.has('--preview') ? 'production build' : 'dev server'}).`);

// ---- run the scenarios --------------------------------------------------------------------------------

browser = await chromium.launch({
  headless: !flags.has('--headed'),
  slowMo: flags.has('--headed') ? 150 : 0,
  args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
});

const files = readdirSync(SCENARIOS)
  .filter((f) => /^\d+-.+\.mjs$/.test(f))
  .sort()
  .filter((f) => filters.length === 0 || filters.some((word) => f.toLowerCase().includes(word)));
if (!files.length) await bail(`No scenario matches: ${filters.join(', ')}`);

const results = [];
for (const file of files) {
  const mod = await import(pathToFileURL(path.join(SCENARIOS, file)).href);
  out(`\n-- ${mod.name}: ${mod.title ?? ''} --`);
  const t = new Toolkit({ browser, scenario: mod.name, artifacts: ARTIFACTS, out });
  try {
    await withTimeout(mod.run(t), mod.timeout ?? SCENARIO_TIMEOUT, `the scenario "${mod.name}" took longer than ${Math.round((mod.timeout ?? SCENARIO_TIMEOUT) / 1000)} seconds`);
  } catch (err) {
    await t.crash(err);
  }
  await t.finish();
  results.push(t.summary());
}

// ---- recap -----------------------------------------------------------------------------------------------

out('\n================ E2E RECAP ================');
for (const r of results) {
  const extra = `${r.failed ? `, ${r.failed} failed` : ''}${r.skipped ? `, ${r.skipped} skipped` : ''}`;
  out(`${r.failed ? red('FAIL') : green('PASS')}  ${r.name.padEnd(12)} ${r.passed} passed${extra}`);
}

const failures = results.flatMap((r) => r.failures.map((f) => ({ scenario: r.name, ...f })));
if (failures.length) {
  out('\nFailures:');
  for (const f of failures) {
    out(`  [${f.scenario}] ${f.label}`);
    out(`      ${f.message}`);
    for (const p of f.people) {
      out(`      ${p.who}: ${p.url}`);
      if (p.text) out(`        page text: ${p.text}`);
      for (const line of p.diag) out(`        ${line}`);
    }
  }
  const lines = apiProc.tail.filter((l) => !l.includes('"msg":"slow query"')).slice(-25);
  if (lines.length) out(`\nAPI warnings and errors during the run:\n${lines.join('\n')}`);
  out(`\n${red('Problems found.')} Share this RECAP (screenshots are in client/e2e/artifacts, the full output in client/e2e/last-run.log).`);
} else {
  out(`\n${green('All scenarios passed.')}`);
}

await shutdown();
await new Promise((resolve) => logStream.end(resolve));
process.exit(failures.length ? 1 : 0);

// File: client/e2e/run.mjs
// End of file