# server

- commit: 441143429ab6cae82c3c14cd7a4f53b61ce4fb4f (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/48504790858
- time: 2026-12-10T08:30:47Z

```
Install dependencies: success
Run every test suite: failure

No RECAP was produced. End of the console output:
-- Pins (group) --
PASS  an outsider cannot pin (404)
PASS  an ordinary member cannot pin (403)
PASS  an admin pins (200)
PASS  members are told live
PASS  a member can list the pins
PASS  an outsider cannot list pins (404)
PASS  a sixth pin is refused (409)
PASS  five pins are listed
PASS  after unpinning, another message can be pinned (200)
PASS  deleting a message removes its pin
PASS  four pins remain

-- Account additions --
PASS  the checkup warns that two-factor is off
PASS  export succeeds (200)
PASS  export includes the reactions given
PASS  export shows two-factor as off
PASS  export counts the pins created
PASS  export shows edit times
PASS  export never contains secrets

57 passed, 0 failed

=================== day9.mjs ===================

-- Polls --
PASS  one option is rejected (400)
PASS  eleven options are rejected (400)
PASS  an unknown field is rejected (400)
PASS  a wrong key epoch is refused (409)
PASS  an outsider cannot create a poll (404)
PASS  a member creates a poll (201)
PASS  a new poll starts with zero votes
PASS  members are told live
PASS  a member lists one open poll
PASS  an outsider cannot list polls (404)
PASS  an invalid option is rejected (400)
PASS  an outsider cannot vote (404)
PASS  a member votes (200)
PASS  the others see the new tallies live
PASS  changing a vote moves it
PASS  repeating the same vote is harmless
PASS  every vote is counted
PASS  you can see your own vote
PASS  a normal poll lists its voters
PASS  the voter list shows each choice
PASS  an anonymous vote is counted
PASS  an anonymous vote cannot be changed (409)
PASS  an anonymous poll exposes no voter list
PASS  you can still see that you voted
PASS  the database stores no link between voter and choice
PASS  a member who is neither creator nor admin cannot close (403)
PASS  the creator closes the poll (200)
PASS  members receive the final result
PASS  voting on a closed poll is refused (409)
PASS  closing twice is refused (409)
PASS  the poll is listed as closed
PASS  a group admin can close someone else's poll (200)
PASS  another member cannot delete it (403)
PASS  the creator deletes it (200)
PASS  the deletion is announced
PASS  a deleted poll is gone (404)
PASS  a poll closes automatically at its deadline
PASS  voting after the deadline is refused (409)

-- Verified contacts --
PASS  verifying yourself is rejected (400)
PASS  an unknown person gives 404
PASS  a malformed fingerprint is rejected (400)
PASS  a fingerprint that is not their key is refused (409)
PASS  the right fingerprint is accepted (200)
PASS  the verification is listed and current
PASS  one person can be checked on their own
PASS  an unverified person is reported as such
PASS  bob rotates his key (200)
PASS  the verification is reported broken
PASS  the new fingerprint is shown for re-checking
PASS  re-verifying with the old fingerprint is refused (409)
PASS  re-verifying with the new fingerprint works (200)
PASS  it is current again
PASS  removing a verification works (200)
PASS  removing it again gives 404
PASS  the list is empty afterwards

55 passed, 0 failed

=================== SUMMARY ===================
PASS  day10.mjs
PASS  day11.mjs
PASS  day12.mjs
PASS  day13.mjs
PASS  day14.mjs
PASS  day15.mjs
PASS  day15b.mjs
PASS  day3b.mjs
PASS  day4.mjs
PASS  day5.mjs
PASS  day6.mjs
PASS  day7.mjs
PASS  day8.mjs
PASS  day9.mjs

================ RECAP ================
PASS  day3b.mjs   20 passed, 0 failed
PASS  day4.mjs    59 passed, 0 failed
PASS  day5.mjs    50 passed, 0 failed
PASS  day6.mjs    57 passed, 0 failed
PASS  day7.mjs    68 passed, 0 failed
PASS  day8.mjs    57 passed, 0 failed
PASS  day9.mjs    55 passed, 0 failed
PASS  day10.mjs   58 passed, 0 failed
PASS  day11.mjs   41 passed, 0 failed
PASS  day12.mjs   44 passed, 0 failed
PASS  day13.mjs   37 passed, 0 failed
PASS  day14.mjs   31 passed, 0 failed
PASS  day15.mjs   70 passed, 0 failed
PASS  day15b.mjs  10 passed, 0 failed

All suites passed.
```
