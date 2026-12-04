<!-- =========================================================================
Project : Enoclave - private, end-to-end encrypted web chat
File    : docs/E2E.md
Purpose : How to run and read the browser end-to-end tests: what they need, what
          each scenario proves, how to read the RECAP, the options, what to expect
          on a slow database, and how to add a scenario.
========================================================================== -->
# Browser end-to-end tests (client/e2e)

## One-time setup
```powershell
cd client
npm install -D playwright
npx playwright install chromium     # downloads the browser (about 150 MB)
npm run icons                       # the pwa scenario needs the icons
```

## Run
```powershell
npm run e2e                  # every scenario
npm run e2e -- direct group  # only scenarios whose file name contains a word
npm run e2e:headed           # watch the browsers (slowed down)
npm run e2e:prod             # test the production bundle (vite build + preview)
```
Ports 5000 and 5173 must be free: the runner starts its own API (TEST_MODE) and web app, and stops them at the end.

## What it needs to know
- It creates throw-away accounts (`e2e_<name>_<5 digits>`) in the database `server/.env` points to. **Use a development database only.** The server refuses TEST_MODE in production, but never aim a test at real data.
- With a local PostgreSQL the full run takes about 10 minutes; against a remote database much longer. Run only the scenarios you need.

## Reading the RECAP

================ E2E RECAP ================
PASS auth 8 passed
FAIL direct 6 passed, 1 failed, 7 skipped
Failures:
[direct] Bob reacts with a thumbs-up and Alice sees it
<the error, with what the test was waiting for>
alice: http://localhost:5173/#/chat/...
page text: <what a person would see>
console.error: ...
http: 500 PUT /api/reactions/direct/...

After the first failure the rest of that scenario is SKIPPED (later steps depend on earlier ones). The page text, console errors and HTTP errors show whether the APP is wrong or the TEST (for example a changed label). Screenshots of the failing pages are in `client/e2e/artifacts`, the complete output in `client/e2e/last-run.log` (both ignored by Git).

## Adding a scenario
Create `client/e2e/scenarios/NN-name.mjs` exporting `name`, `title`, optionally `timeout`, and `async run(t)`. Create people with `t.user('alice')` (each is a separate browser context, like a separate device) and write steps with `t.step('what should happen', async () => { ... })`. Find things the way a person does: by visible text, label or role. Use `t.tag` in names and message texts so repeated runs never collide.

## Limits
Calls and voice notes use Chromium's fake microphone and camera and run both browsers on one computer. Push notifications need a real push service and are checked by hand. The tests drive the dev server by default; use `--preview` to check the production bundle.

<!-- File: docs/E2E.md -->
<!-- End of file -->