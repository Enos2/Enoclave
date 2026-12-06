# server

- commit: 13713dc3bad1ace59a403e94177d7a7d76585fd4 (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/47660832552
- time: 2026-12-06T14:30:07Z

```
Install dependencies: success
Run every test suite: failure

No RECAP was produced. End of the console output:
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
FAIL  day15.mjs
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
FAIL  day15.mjs   47 passed, 23 failed

Failed checks:
  [day15.mjs] FAIL  config says push is on and gives a public key (got [null,false], expected [true,true])
  [day15.mjs] FAIL  a plain http endpoint is rejected (400) (got 500, expected 400)
  [day15.mjs] FAIL  a host that is not a push service is rejected (400) (got 500, expected 400)
  [day15.mjs] FAIL  a look-alike host is rejected (400) (got 500, expected 400)
  [day15.mjs] FAIL  an internal address is rejected (400) (got 500, expected 400)
  [day15.mjs] FAIL  credentials in the address is rejected (400) (got 500, expected 400)
  [day15.mjs] FAIL  a strange port is rejected (400) (got 500, expected 400)
  [day15.mjs] FAIL  a valid subscription is stored (200) (got 500, expected 200)
  [day15.mjs] FAIL  sending it again is harmless (200) (got 500, expected 200)
  [day15.mjs] FAIL  the list has one device and shows only the host (got [0,null,false], expected [1,"fcm.googleapis.com",false])
  [day15.mjs] FAIL  at most 10 subscriptions are kept per user (got 0, expected 10)
  [day15.mjs] FAIL  a browser moves to the user who registered it last (got [0,0], expected [0,1])
  [day15.mjs] FAIL  nobody can remove another user subscription (got 0, expected 1)
  [day15.mjs] FAIL  an offline recipient gets a push for a message (got [null,null], expected ["message","a3f36b7e-3c73-485b-bc0c-04a98ba4f776"])
  [day15.mjs] FAIL  the push contains no message text and no names (got [null,null], expected [false,false])
  [day15.mjs] FAIL  a second message right after does not notify again (got 0, expected 1)
  [day15.mjs] FAIL  after disconnecting they do (got undefined, expected "message")
  [day15.mjs] FAIL  an offline group member gets a push with the group as the chat (got [null,null], expected ["group","0fce0aa9-3898-43ba-a818-eec28f328544"])
  [day15.mjs] FAIL  an incoming call notifies an offline callee (got [true,null,null], expected [true,"call","a3f36b7e-3c73-485b-bc0c-04a98ba4f776"])
  [day15.mjs] FAIL  a second call right after notifies again (calls are never limited) (got undefined, expected "call")
  [day15.mjs] FAIL  a test notification is accepted (200) (got [500,false], expected [200,true])
  [day15.mjs] FAIL  ...and reaches the device (got undefined, expected "test")
  [day15.mjs] FAIL  without a registered device the test says so (404) (got 500, expected 404)

Server warnings and errors during the run:
{"time":"2026-12-06T14:29:55.052Z","level":"warn","msg":"request","id":"f56289e2-60fb-429b-9892-8fd5169c4cf8","method":"PUT","path":"/api/edits/group/c6be5dcb-e864-4d18-aeff-057f2e5425f2","status":404,"ms":2,"user":"6f6f4020-bd34-4d0e-aa2e-6798e1b35e6a"}
{"time":"2026-12-06T14:29:55.055Z","level":"warn","msg":"request","id":"1cc743ca-9f61-4fe7-8089-800502924f72","method":"PUT","path":"/api/edits/group/c6be5dcb-e864-4d18-aeff-057f2e5425f2","status":404,"ms":2,"user":"48383252-f834-496d-a8e0-1c216432d4ad"}
{"time":"2026-12-06T14:29:55.172Z","level":"warn","msg":"request","id":"437146e3-52db-459a-b351-f2f769cc98d7","method":"PUT","path":"/api/pins/direct/00fb2546-7f20-49d7-8b73-55818a766047","status":404,"ms":3,"user":"968f3a66-e083-44a3-b336-9edbb19cbcca"}
{"time":"2026-12-06T14:29:55.191Z","level":"warn","msg":"request","id":"66d95263-817b-4454-a227-6480e81f85b6","method":"PUT","path":"/api/pins/direct/55e2b5e6-f355-423b-908b-93fd8077266d","status":409,"ms":2,"user":"dd91931b-8f52-4d4c-8958-b734afda747c"}
{"time":"2026-12-06T14:29:55.268Z","level":"warn","msg":"request","id":"146a23bf-961b-441f-aef5-fe3436b4be86","method":"PUT","path":"/api/pins/direct/5985feb4-c0bc-4c3d-9eb6-73f19b563580","status":409,"ms":2,"user":"dd91931b-8f52-4d4c-8958-b734afda747c"}
{"time":"2026-12-06T14:29:55.334Z","level":"warn","msg":"request","id":"17efc6a6-b59e-4a45-8b70-bd54265a94dc","method":"PUT","path":"/api/pins/group/c6be5dcb-e864-4d18-aeff-057f2e5425f2","status":404,"ms":2,"user":"48383252-f834-496d-a8e0-1c216432d4ad"}
{"time":"2026-12-06T14:29:55.336Z","level":"warn","msg":"request","id":"1645470c-8575-4ff3-a2ce-af32af18f2a6","method":"PUT","path":"/api/pins/group/c6be5dcb-e864-4d18-aeff-057f2e5425f2","status":403,"ms":2,"user":"6f6f4020-bd34-4d0e-aa2e-6798e1b35e6a"}
{"time":"2026-12-06T14:29:55.345Z","level":"warn","msg":"request","id":"66474060-41c4-488b-b5bf-b3de26f322ad","method":"GET","path":"/api/pins/groups/0f56f62f-5f09-46e9-8276-828e06fae121","status":404,"ms":1,"user":"48383252-f834-496d-a8e0-1c216432d4ad"}
{"time":"2026-12-06T14:29:55.534Z","level":"warn","msg":"request","id":"38b30f7b-dd46-4cb8-bc53-a8cea6798307","method":"PUT","path":"/api/pins/group/767d436b-118a-47f2-8518-4250f20e345a","status":409,"ms":2,"user":"dd91931b-8f52-4d4c-8958-b734afda747c"}
{"time":"2026-12-06T14:29:57.117Z","level":"warn","msg":"request","id":"f287f863-93c0-437e-8c15-f82c116974b1","method":"POST","path":"/api/polls/groups/0af61a3a-1eea-4f95-afab-9b4aa33cb8ad","status":400,"ms":1,"user":"df196bc6-a9a8-4c5b-8cc3-1d60c276e9d5"}
{"time":"2026-12-06T14:29:57.119Z","level":"warn","msg":"request","id":"b1bbffc6-f560-492a-be81-2f896459df91","method":"POST","path":"/api/polls/groups/0af61a3a-1eea-4f95-afab-9b4aa33cb8ad","status":400,"ms":1,"user":"df196bc6-a9a8-4c5b-8cc3-1d60c276e9d5"}
{"time":"2026-12-06T14:29:57.122Z","level":"warn","msg":"request","id":"6312de52-6fc2-45d5-83d0-da7f05c9ebba","method":"POST","path":"/api/polls/groups/0af61a3a-1eea-4f95-afab-9b4aa33cb8ad","status":400,"ms":1,"user":"df196bc6-a9a8-4c5b-8cc3-1d60c276e9d5"}
{"time":"2026-12-06T14:29:57.126Z","level":"warn","msg":"request","id":"d1e5daf6-3de9-442c-8198-e0679438547d","method":"POST","path":"/api/polls/groups/0af61a3a-1eea-4f95-afab-9b4aa33cb8ad","status":409,"ms":2,"user":"df196bc6-a9a8-4c5b-8cc3-1d60c276e9d5"}
{"time":"2026-12-06T14:29:57.129Z","level":"warn","msg":"request","id":"128bd68b-c152-4954-9bc3-5d89c73523e6","method":"POST","path":"/api/polls/groups/0af61a3a-1eea-4f95-afab-9b4aa33cb8ad","status":404,"ms":2,"user":"50b69636-0b7d-4770-991e-dc3dc77fa709"}
{"time":"2026-12-06T14:29:57.143Z","level":"warn","msg":"request","id":"13595522-983e-4a13-ae59-1ede0e889ad2","method":"GET","path":"/api/polls/groups/0af61a3a-1eea-4f95-afab-9b4aa33cb8ad","status":404,"ms":2,"user":"50b69636-0b7d-4770-991e-dc3dc77fa709"}
{"time":"2026-12-06T14:29:57.146Z","level":"warn","msg":"request","id":"2429c8a5-54df-4a1b-900a-565496a23574","method":"PUT","path":"/api/polls/3a81fb9b-f328-4eb8-88f4-237143950110/vote","status":400,"ms":3,"user":"702e6598-125e-4745-be95-578ce2ec4244"}
{"time":"2026-12-06T14:29:57.149Z","level":"warn","msg":"request","id":"4b9b420e-175c-48a7-a133-ad92452f5b8c","method":"PUT","path":"/api/polls/3a81fb9b-f328-4eb8-88f4-237143950110/vote","status":404,"ms":2,"user":"50b69636-0b7d-4770-991e-dc3dc77fa709"}
{"time":"2026-12-06T14:29:57.190Z","level":"warn","msg":"request","id":"b5615ec8-372b-44b1-aafd-20d7ea163c35","method":"PUT","path":"/api/polls/2fa83685-bc8c-4959-b25d-9c4d57d3cad7/vote","status":409,"ms":2,"user":"702e6598-125e-4745-be95-578ce2ec4244"}
{"time":"2026-12-06T14:29:57.208Z","level":"warn","msg":"request","id":"0e90e0f6-5eb5-4742-90d4-4f018f39deb7","method":"POST","path":"/api/polls/3a81fb9b-f328-4eb8-88f4-237143950110/close","status":403,"ms":3,"user":"702e6598-125e-4745-be95-578ce2ec4244"}
{"time":"2026-12-06T14:29:57.215Z","level":"warn","msg":"request","id":"36f32fd5-d7c0-440e-9fe3-264ab6841df5","method":"PUT","path":"/api/polls/3a81fb9b-f328-4eb8-88f4-237143950110/vote","status":409,"ms":2,"user":"702e6598-125e-4745-be95-578ce2ec4244"}
{"time":"2026-12-06T14:29:57.217Z","level":"warn","msg":"request","id":"98ba0420-fd7f-4891-a601-eb8d778cbc5a","method":"POST","path":"/api/polls/3a81fb9b-f328-4eb8-88f4-237143950110/close","status":409,"ms":2,"user":"df196bc6-a9a8-4c5b-8cc3-1d60c276e9d5"}
{"time":"2026-12-06T14:29:57.231Z","level":"warn","msg":"request","id":"4ac3dffd-17f9-4fcf-9f0a-5262c4a34c02","method":"DELETE","path":"/api/polls/a7583650-a8c5-4749-b6ed-5e2029f4cbdf","status":403,"ms":2,"user":"35b749f0-1009-4145-b4c6-d9ebb6927761"}
{"time":"2026-12-06T14:29:57.237Z","level":"warn","msg":"request","id":"25525357-ba10-4054-a7ba-d2ead06d9630","method":"GET","path":"/api/polls/a7583650-a8c5-4749-b6ed-5e2029f4cbdf","status":404,"ms":2,"user":"702e6598-125e-4745-be95-578ce2ec4244"}
{"time":"2026-12-06T14:30:00.109Z","level":"warn","msg":"request","id":"9fac075c-9b14-4f7a-811c-1cd58def2c7d","method":"PUT","path":"/api/polls/706ecda5-3f88-48b9-91c3-6504476b4d55/vote","status":409,"ms":3,"user":"35b749f0-1009-4145-b4c6-d9ebb6927761"}
{"time":"2026-12-06T14:30:00.111Z","level":"warn","msg":"request","id":"ee164f1c-a361-461d-8aac-1063ffde1e2e","method":"PUT","path":"/api/verifications/df196bc6-a9a8-4c5b-8cc3-1d60c276e9d5","status":400,"ms":1,"user":"df196bc6-a9a8-4c5b-8cc3-1d60c276e9d5"}
{"time":"2026-12-06T14:30:00.114Z","level":"warn","msg":"request","id":"9f41e56d-627e-4628-800b-bc26cb1314ea","method":"PUT","path":"/api/verifications/4e9eb969-92f8-4769-9d4c-8a7cdc955f62","status":404,"ms":2,"user":"df196bc6-a9a8-4c5b-8cc3-1d60c276e9d5"}
{"time":"2026-12-06T14:30:00.116Z","level":"warn","msg":"request","id":"8f53f602-6a63-4257-9594-46c81f9df295","method":"PUT","path":"/api/verifications/702e6598-125e-4745-be95-578ce2ec4244","status":400,"ms":1,"user":"df196bc6-a9a8-4c5b-8cc3-1d60c276e9d5"}
{"time":"2026-12-06T14:30:00.118Z","level":"warn","msg":"request","id":"9d5651f0-f8d2-4995-9b73-5012bde2a9c4","method":"PUT","path":"/api/verifications/702e6598-125e-4745-be95-578ce2ec4244","status":409,"ms":2,"user":"df196bc6-a9a8-4c5b-8cc3-1d60c276e9d5"}
{"time":"2026-12-06T14:30:00.421Z","level":"warn","msg":"request","id":"96ffe51d-0b4c-40e0-bd94-d7eb211867a2","method":"PUT","path":"/api/verifications/702e6598-125e-4745-be95-578ce2ec4244","status":409,"ms":7,"user":"df196bc6-a9a8-4c5b-8cc3-1d60c276e9d5"}
{"time":"2026-12-06T14:30:00.432Z","level":"warn","msg":"request","id":"426fdea0-092f-47b4-b406-32feb78c5acb","method":"DELETE","path":"/api/verifications/702e6598-125e-4745-be95-578ce2ec4244","status":404,"ms":2,"user":"df196bc6-a9a8-4c5b-8cc3-1d60c276e9d5"}

Problems found. Share this RECAP (the full output is in tests/last-run.log).
```
