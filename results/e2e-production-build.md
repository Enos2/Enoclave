# e2e-production-build

- commit: 8fabfb8b28e7b11afd1374aa6457864f64b0c798 (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/50237350020
- time: 2026-12-18T06:11:22Z

```
Install the server dependencies: success
Install the client dependencies: success
Install the browser: success
App icons: success
Run the browser tests (production-build): failure

================ E2E RECAP ================
PASS  auth         9 passed
PASS  direct       15 passed
PASS  group        13 passed
PASS  files        8 passed
PASS  account      11 passed
PASS  requests     7 passed
PASS  moderation   11 passed
PASS  calls        6 passed
PASS  pwa          5 passed
PASS  features     10 passed
FAIL  conversation 7 passed, 1 failed

Failures:
  [conversation] Bob forwards a message to Carol and it arrives in their chat
      locator.waitFor: Timeout 20000ms exceeded. Call log: - waiting for getByRole('dialog', { name: /Forward/ }).locator('.forward-row').filter({ hasText: '@e2e_carol_92425' }) to be visible
      alice: http://localhost:5173/#/group/2406a1f4-e9fb-4d2e-913c-61ae33c32c8e
        page text: Skip to the conversation E2 @e2e_alice_92425 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ CR Crew-92425 No chats yet. Search for a username above. CR Crew-92425 3 members ℹ️ Info ⚙ Chat options 🔍 Search in this chat see https://example.com/docs/page-92425. 06:10 AM✓ ⋯ try javascript:alert(1) and https://user:pw@evil.example/x-92425 06:10 AM✓ ⋯ ping @e2e_bob_92425 please-92
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_alice_92425","connection":"online","conversations":[],"messages":{},"reactions":0,"requests":[],"groups":["Crew-92425"],"polls":{"2406a1f4":0},"call":"idle","eventsSeen":{"presence:snapshot":1,"group:updated":1,"group:message":3}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
      bob: http://localhost:5173/#/group/2406a1f4-e9fb-4d2e-913c-61ae33c32c8e
        page text: Skip to the conversation E2 @e2e_bob_92425 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ CR Crew-92425 No chats yet. Search for a username above. CR Crew-92425 3 members ℹ️ Info ⚙ Chat options 🔍 Search in this chat Searches the messages on this screen, on this device: the server cannot search encrypted messages. e2e_alice_92425 · 12/18/2026, 6:10:32 AM see https://example.c
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_bob_92425","connection":"online","conversations":[],"messages":{},"reactions":0,"requests":[],"groups":["Crew-92425"],"polls":{"2406a1f4":0},"call":"idle","eventsSeen":{"presence:snapshot":1,"group:updated":1,"typing:update":10,"group:message":3}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
      carol: http://localhost:5173/#/group/2406a1f4-e9fb-4d2e-913c-61ae33c32c8e
        page text: Skip to the conversation E2 @e2e_carol_92425 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ CR Crew-92425 No chats yet. Search for a username above. CR Crew-92425 3 members ℹ️ Info ⚙ Chat options 🔍 Search in this chat e2e_alice_92425: ping @e2e_bob_92425 please-92425 @e2e_alice_92425 see https://example.com/docs/page-92425. 06:10 AM ⋯ try javascript:alert(1) and https://user
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_carol_92425","connection":"online","conversations":[],"messages":{},"reactions":0,"requests":[],"groups":["Crew-92425"],"polls":{"2406a1f4":0},"call":"idle","eventsSeen":{"presence:snapshot":1,"group:updated":1,"typing:update":10,"group:message":3}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}

API warnings and errors during the run:
{"time":"2026-12-18T06:08:13.516Z","level":"warn","msg":"request","id":"d64b0d1a-48a0-41fd-837d-765eb9ffbe9d","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:08:13.548Z","level":"warn","msg":"request","id":"9f0ff129-75de-4207-83c1-aa5d4e1e3ec6","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:08:13.574Z","level":"warn","msg":"request","id":"62f87468-20f0-4c65-a0cf-9fd26a72e9d8","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:08:17.963Z","level":"warn","msg":"request","id":"02b1d9de-c6fc-4ea8-9cf1-6af7266800be","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:08:17.974Z","level":"warn","msg":"request","id":"fba5e5e0-84c8-4095-a237-0467d69c62da","method":"GET","path":"/api/auth/me","status":401,"ms":2}
{"time":"2026-12-18T06:10:04.725Z","level":"warn","msg":"request","id":"8cd513a2-4400-42ba-a073-46eaa9ba5dbd","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:07.623Z","level":"warn","msg":"request","id":"a2229b36-f63d-4b2f-9da0-f3b449508221","method":"POST","path":"/api/auth/login","status":401,"ms":258}
{"time":"2026-12-18T06:10:08.370Z","level":"warn","msg":"request","id":"2073c9c9-8b9f-4a54-8780-26bc16d2d22b","method":"POST","path":"/api/auth/login","status":401,"ms":257}
{"time":"2026-12-18T06:10:08.723Z","level":"warn","msg":"request","id":"d7f035f5-f063-46af-9deb-ac09abe6f18d","method":"POST","path":"/api/auth/login","status":401,"ms":260}
{"time":"2026-12-18T06:10:10.089Z","level":"warn","msg":"request","id":"6c0ca0e3-52b2-4f7f-9d01-b5bd489d7e81","method":"POST","path":"/api/auth/login","status":401,"ms":259}
{"time":"2026-12-18T06:10:10.267Z","level":"warn","msg":"request","id":"e6b6a34b-32ac-4cad-9af2-1b2aab18606b","method":"GET","path":"/api/auth/me","status":401,"ms":2}
{"time":"2026-12-18T06:10:10.270Z","level":"warn","msg":"request","id":"de115a27-87a1-4bda-8d4a-420788ec75bc","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:12.532Z","level":"warn","msg":"request","id":"03311d66-45dd-4749-aac4-60b57573e6cb","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:12.549Z","level":"warn","msg":"request","id":"71d46de0-6553-4f73-9871-a20c5d58b77e","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:12.562Z","level":"warn","msg":"request","id":"b4cf75b9-1079-488a-a521-cd665510830e","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:16.930Z","level":"warn","msg":"request","id":"6380e832-9dd4-4054-8927-2a79c9ad4da8","method":"GET","path":"/api/auth/me","status":401,"ms":2}
{"time":"2026-12-18T06:10:17.475Z","level":"warn","msg":"request","id":"45e2ec44-0e94-4e92-a1e7-c6d88bfbb04d","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:17.484Z","level":"warn","msg":"request","id":"56396b55-f1e5-4dcc-a4f4-7b9ebf35be9d","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:24.276Z","level":"warn","msg":"request","id":"9cfffbfd-0e00-403d-bbb4-e8b421820806","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:24.974Z","level":"warn","msg":"request","id":"20783abf-4626-4e21-9a01-9a60668ce6d5","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:25.000Z","level":"warn","msg":"request","id":"9b3f8519-4d5f-4bc6-8f56-622d82b991d1","method":"GET","path":"/api/auth/me","status":401,"ms":2}
{"time":"2026-12-18T06:10:25.001Z","level":"warn","msg":"request","id":"4704d231-38eb-49bb-ab16-f993ecea6890","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:29.473Z","level":"warn","msg":"request","id":"472761c8-3a85-4e79-beed-50b20050dc28","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:29.490Z","level":"warn","msg":"request","id":"e5335b21-ab72-4907-a202-40f5480c4486","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:29.511Z","level":"warn","msg":"request","id":"264312c1-1e53-4425-a93c-80f2c4c82652","method":"GET","path":"/api/auth/me","status":401,"ms":1}

Problems found. Share this RECAP (screenshots are in client/e2e/artifacts, the full output in client/e2e/last-run.log).
```
