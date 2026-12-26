<!-- =========================================================================
Project : Enoclave - private, end-to-end encrypted web chat
File    : docs/STATUS.md
Purpose : The honest state of the project in one place: every layer of
          verification, how to run it, where its results appear and the last
          result that is KNOWN (with its date), what the automated tests do NOT
          cover, and the checklist for calling the project ready for real users.
          Update the "last known result" column from a RECAP (the ci-results
          branch or the GitHub Actions run summary), never from memory.
========================================================================== -->
# Project status

## Verification layers
| Layer | How to run it | What it proves | Last known result |
|---|---|---|---|
| API test suites (14: days 3b to 15b) | `cd server; npm test` (CI: "Server tests") | every API and realtime feature, privacy rules, security rules, push | 2026-12-10 CI: all 14 pass (day15 70/70, day15b 10/10). The CI job was red anyway because of a runner exit-code bug; fixed 2026-12-12, confirmation pending |
| File completeness | `cd client; npm run check` (CI) | no empty, cut-off or misplaced file; every import resolves | 2026-12-12 CI: pass (346 files) |
| Web unit tests (45) | `cd client; npm test` (CI) | crypto, key rings, group keys, payloads, call setup, push, admin, tools, test helpers | 2026-12-12 CI: 45 of 45 |
| Production build | `cd client; npm run build` (CI) | the app compiles and bundles | 2026-12-12 CI: pass |
| Browser end-to-end (9 scenarios, 85 steps) | `cd client; npm run e2e` and `npm run e2e:prod` (CI: both) | the whole app in real browsers as different people | 2026-12-12 CI: all pass, on the dev server and on the production build |

2026-12-25, local run only (not CI): all API suites including the new day16, 76 unit tests, the file check, the production build and all 14 browser scenarios pass. This covers paging of older history, retrying unsent messages, separate socket limits, and the test runner exit code.

## What the browser tests cover
Accounts and device switching, one-to-one chat (read receipts, reactions, edit, unsend, pin, star, safety numbers, burn-after-read), groups (keys, adding and removing members with re-keying, polls, announcement-only), files and voice notes and scheduled messages, settings and two-factor and export and deletion, message requests, moderation (reports, admin console, suspension, audit trail), voice calls, and the installable-app pieces.

## What nothing automatic covers yet
- Invite links and join approval, self-destruct groups, contacts and blocks screens, online status dots, typing indicators, anonymous polls, video calls, starred group messages, a peer replacing their key mid-conversation.
- Real push notifications on phones and desktops (needs a real push service and VAPID keys).
- Calls across different networks (needs STUN and TURN).
- Screen readers and other assistive technology.
- The install prompt on real devices; behaviour under real network failure and slow connections.
- Load, many simultaneous users, and a database restore.

## Sign-off checklist
- [ ] All CI jobs green on `main` (the server job is the one still unconfirmed)
- [ ] `tests/day3a.ps1` (invite links, PowerShell) run once by hand
- [ ] Real push notification received on at least one phone and one desktop
- [ ] A call connected across two different networks (with TURN)
- [ ] `docs/HOSTING.md` and `docs/DEPLOY.md` followed on a real domain over HTTPS, CSP header sent
- [ ] New `JWT_SECRET`, `TEST_MODE` unset, VAPID keys backed up, one API process
- [ ] Database backup restored successfully at least once
- [ ] First administrator created, moderation reviewed end to end
- [ ] `SECURITY.md` response targets confirmed; private vulnerability reporting enabled on GitHub
- [ ] Dependency updates handled: Express 5 and Helmet 9 tested on their branches before merging
- [ ] Trademark and domain checks for "Enoclave" done (it is one letter from "Enclave", used by several security products)
- [ ] Legal basics with a lawyer: privacy policy, terms of use, a policy for requests from authorities, and data-protection registration duties in the countries you operate in
- [ ] Licence chosen (or deliberately left "all rights reserved")
- [ ] An independent security review before marketing it as secure

<!-- File: docs/STATUS.md -->
<!-- End of file -->