// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/e2e/lib/toolkit.mjs
// Purpose : What every end-to-end scenario receives as "t". t.tag is a 5-digit
//           tag unique to the scenario run (for names and message texts);
//           t.user(label) creates a new simulated person (lib/user.mjs) with a
//           fresh browser context, t.userAs(label, other) a second browser for the
//           SAME account (another device); t.makeAdmin(username) grants admin
//           rights the only way the product allows - by running the server's
//           make-admin script against the database. t.step(label, fn, { timeout,
//           soft }) runs one step: PASS or FAIL is printed at once. A normal step
//           that fails stops the scenario - the rest is printed as SKIP, because
//           later steps depend on it. A SOFT step (soft: true) is a check of one
//           independent feature: its failure is recorded but the scenario carries
//           on, so a single run reports every broken feature instead of only the
//           first. On a failure the toolkit collects what is needed to find the
//           cause: the error and, for every simulated person, the page address, the
//           visible page text, recent console errors, failed requests and HTTP
//           errors and a screenshot in e2e/artifacts. For the FIRST failure of a
//           scenario it also adds the app's own state summary and the realtime
//           events received (see src/events/e2e.js) and what the API answers to
//           /api/privacy and /api/requests for that person - enough to tell "the
//           event never arrived" from "it arrived but the screen did not change".
//           finish closes every browser context; summary returns the counts for the
//           final RECAP.
// =============================================================================
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createUser } from './user.mjs';
import { excerpt, green, rand, red, withTimeout, yellow } from './util.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SERVER = path.resolve(HERE, '..', '..', '..', 'server');
const STEP_TIMEOUT = 120_000;
const PROBES = ['/api/privacy', '/api/requests'];

export class Toolkit {
  constructor({ browser, scenario, artifacts, out }) {
    this.browser = browser;
    this.scenario = scenario;
    this.artifacts = artifacts;
    this.out = out;
    this.tag = rand();
    this.users = [];
    this.passed = 0;
    this.failed = 0;
    this.skipped = 0;
    this.failures = [];
    this.aborted = false;
  }

  async user(label) {
    const user = await createUser(this.browser, label, this.tag);
    this.users.push(user);
    return user;
  }

  async userAs(label, other) {
    const user = await createUser(this.browser, label, this.tag, { name: other.name });
    user.password = other.password;
    this.users.push(user);
    return user;
  }

  makeAdmin(username) {
    return new Promise((resolve, reject) => {
      const child = spawn(process.execPath, ['scripts/make-admin.mjs', username], { cwd: SERVER, env: process.env, stdio: ['ignore', 'pipe', 'pipe'] });
      let output = '';
      child.stdout.on('data', (chunk) => {
        output += chunk;
      });
      child.stderr.on('data', (chunk) => {
        output += chunk;
      });
      child.on('error', reject);
      child.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`make-admin failed: ${excerpt(output, 300)}`))));
    });
  }

  async step(label, fn, { timeout = STEP_TIMEOUT, soft = false } = {}) {
    if (this.aborted) {
      this.skipped += 1;
      this.out(`${yellow('SKIP')}  ${label}`);
      return false;
    }
    try {
      await withTimeout(Promise.resolve().then(fn), timeout, `the step took longer than ${Math.round(timeout / 1000)} seconds`);
      this.passed += 1;
      this.out(`${green('PASS')}  ${label}`);
      return true;
    } catch (err) {
      this.failed += 1;
      if (!soft) this.aborted = true;
      this.out(`${red('FAIL')}  ${label} (${excerpt(err.message, 200)})`);
      this.failures.push(await this.describeFailure(label, err, this.failures.length === 0));
      return false;
    }
  }

  async describeFailure(label, err, full) {
    const number = this.failures.length + 1;
    const people = [];
    for (const user of this.users) {
      let url = '(page closed)';
      let text = '';
      try {
        url = user.page.url();
        text = excerpt(await user.page.locator('body').innerText({ timeout: 2000 }), full ? 400 : 250);
      } catch {
        /* the page is gone */
      }
      try {
        await user.page.screenshot({ path: path.join(this.artifacts, `${this.scenario}-${number}-${user.label}.png`) });
      } catch {
        /* no screenshot */
      }
      const diag = user.diag.slice(full ? -10 : -4);
      if (full) {
        const state = await user.snapshot();
        if (state) diag.push(`state: ${state}`);
        for (const probe of PROBES) diag.push(`API ${probe}: ${await user.probe(probe)}`);
      }
      people.push({ who: user.label, url, text, diag });
    }
    return { label, message: excerpt(err.message, 600), people };
  }

  async crash(err) {
    this.failed += 1;
    this.aborted = true;
    this.out(`${red('FAIL')}  (scenario error) ${excerpt(err.message, 200)}`);
    this.failures.push(await this.describeFailure('the scenario itself', err, this.failures.length === 0));
  }

  async finish() {
    for (const user of this.users) await user.context.close().catch(() => {});
  }

  summary() {
    return { name: this.scenario, passed: this.passed, failed: this.failed, skipped: this.skipped, failures: this.failures };
  }
}

// File: client/e2e/lib/toolkit.mjs
// End of file