<!-- =========================================================================
Project : Enoclave - private, end-to-end encrypted web chat
File    : docs/STATUS.md
Purpose : The honest state of the project in one place: every layer of
          verification, how to run it, where its results appear and the last
          result the maintainer KNOWS about, plus the checklist for calling the
          project ready for real users. Update the "last known result" column from
          a RECAP (the GitHub Actions run summary or the local command), never
          from memory. It replaces docs/BACKEND-STATUS.md.
========================================================================== -->
# Project status

## Verification layers
| Layer | How to run it | What it proves | Last known result |
|---|---|---|---|
| API test suites (days 3b to 15) | `cd server; npm test` (also CI: "Server tests") | every API and realtime feature, privacy rules, security rules | Dec 1: 11 of 12 suites passed; day12 had one failing check (scheduled message to a contacts-only user), fix delivered in `Scheduled.js`, not yet confirmed; day15 (push) not yet reported |
| File completeness | `cd client; npm run check` (also CI) | no empty, cut-off or misplaced file; every import resolves | not reported |
| Web unit tests | `cd client; npm test` (also CI) | crypto, key rings, group keys, payloads, call setup, push, admin, tools | last reported: 11 passing (early); 47 expected now |
| Production build | `cd client; npm run build` (also CI) | the app compiles and bundles | not reported |
| Browser end-to-end | `cd client; npm run e2e` (also CI: "Client and browser tests", dev server and production build) | the whole app in real browsers: accounts, chat, groups, files, settings, two-factor, requests, moderation, calls, installable app | never run yet |

## Not testable by machine (check by hand)
- Real push notifications on a phone and a desktop (needs a real push service and VAPID keys).
- Calls across different networks (needs STUN and TURN).
- Screen reader behaviour with real assistive technology.
- The install prompt on real devices (Android, iPhone, desktop).

## Sign-off checklist
- [ ] All CI jobs green on `main` (server suites, checks, both browser jobs)
- [ ] `tests/day3a.ps1` (invite links, PowerShell) run once by hand
- [ ] Real push notification received on at least one phone and one desktop
- [ ] A call connected across two different networks (with TURN)
- [ ] `docs/HOSTING.md` and `docs/DEPLOY.md` followed on a real domain over HTTPS, CSP header sent
- [ ] New `JWT_SECRET`, `TEST_MODE` unset, VAPID keys backed up, one API process
- [ ] Database backup restored successfully at least once
- [ ] First administrator created, moderation reviewed end to end
- [ ] `SECURITY.md` response targets confirmed; private vulnerability reporting enabled on GitHub
- [ ] Trademark and domain checks for "Enoclave" done (it is one letter from "Enclave", used by several security products)
- [ ] Legal basics with a lawyer: privacy policy, terms of use, a policy for requests from authorities, and data-protection registration duties in the countries you operate in
- [ ] Licence chosen (or deliberately left "all rights reserved")
- [ ] An independent security review before marketing it as secure

<!-- File: docs/STATUS.md -->
<!-- End of file -->