<!-- =========================================================================
Project : Enoclave - private, end-to-end encrypted web chat
File    : docs/BACKEND-STATUS.md
Purpose : The honest state of the backend in one place: what each build day
          delivered, which automated suite covers it and what its last KNOWN
          result is, plus the checklist for declaring the backend finished.
          Update the "Last known result" column from the RECAP that
          "npm test" prints (or from the GitHub Actions run) - never from
          memory.
========================================================================== -->
# Backend status

## Suites and last known results
| Day | Covers | Suite | Last known result |
|---|---|---|---|
| 1-2 | accounts, sessions, lockout, contacts, blocks, groups | early PowerShell checks | passed (Day 2 checks) |
| 3 | invite links, rooms, burn-on-read | `day3a.ps1`, `day3b.mjs` | day3b 20/20 on Nov 28; day3a never reported |
| 4 | files, presence, typing, receipts | `day4.mjs` | 59/59 on Nov 28 |
| 5 | hardening, reports, moderation | `day5.mjs` | 50/50 on Nov 28 |
| 6 | account, scheduled messages, chat prefs | `day6.mjs` | 56/57 on Nov 28; test fixed, not re-run |
| 7 | two-factor, reactions | `day7.mjs` | only the 3 TOTP checks seen |
| 8 | edits, pins, export | `day8.mjs` | not run |
| 9 | polls, verified contacts | `day9.mjs` | **55/55 on Dec 1** |
| 10 | calls, starred messages | `day10.mjs` | **58/58 on Dec 1** |
| 11 | username change, admin stats, delivery ticks | `day11.mjs` | first 14 checks seen passing |
| 12 | privacy, message requests | `day12.mjs` | not run |
| 13 | group-add controls, export/checkup | `day13.mjs` | not run |
| 14 | stranger-signal leaks, announcement-only groups | `day14.mjs` | not run |

Days 12-14 changed shared files (message handler, scheduled delivery, calls, users, groups, delivery, typing/receipts, group messages, account), so one complete `npm test` AFTER all fixes is what counts.

## Sign-off checklist
- [ ] `npm test` is green end to end (locally or in GitHub Actions)
- [ ] `tests/day3a.ps1` (invite links) is green
- [ ] `.env.production` filled in with a NEW `JWT_SECRET`; `TEST_MODE` unset
- [ ] API hosted in the same region as the database
- [ ] First admin created with `npm run admin -- <username>`
- [ ] A database backup restored successfully at least once
- [ ] `README.md` "Known limitations" reviewed and accepted

<!-- File: docs/BACKEND-STATUS.md -->
<!-- End of file -->