# e2e-dev-server

- commit: 8fabfb8b28e7b11afd1374aa6457864f64b0c798 (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/50237350020
- time: 2026-12-18T06:11:22Z

```
Install the server dependencies: success
Install the client dependencies: success
Install the browser: success
App icons: success
Run the browser tests (dev-server): failure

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
      locator.waitFor: Timeout 20000ms exceeded. Call log: - waiting for getByRole('dialog', { name: /Forward/ }).locator('.forward-row').filter({ hasText: '@e2e_carol_76947' }) to be visible
      alice: http://localhost:5173/#/group/8f6c5f83-83e3-42be-9eeb-b2f03c7a9632
        page text: Skip to the conversation E2 @e2e_alice_76947 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ CR Crew-76947 No chats yet. Search for a username above. CR Crew-76947 3 members ℹ️ Info ⚙ Chat options 🔍 Search in this chat see https://example.com/docs/page-76947. 06:10 AM✓ ⋯ try javascript:alert(1) and https://user:pw@evil.example/x-76947 06:10 AM✓ ⋯ ping @e2e_bob_76947 please-76
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_alice_76947","connection":"online","conversations":[],"messages":{},"reactions":0,"requests":[],"groups":["Crew-76947"],"polls":{"8f6c5f83":0},"call":"idle","eventsSeen":{"presence:snapshot":1,"group:updated":1,"group:message":3}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
      bob: http://localhost:5173/#/group/8f6c5f83-83e3-42be-9eeb-b2f03c7a9632
        page text: Skip to the conversation E2 @e2e_bob_76947 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ CR Crew-76947 No chats yet. Search for a username above. CR Crew-76947 3 members ℹ️ Info ⚙ Chat options 🔍 Search in this chat Searches the messages on this screen, on this device: the server cannot search encrypted messages. e2e_alice_76947 · 12/18/2026, 6:10:30 AM see https://example.c
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_bob_76947","connection":"online","conversations":[],"messages":{},"reactions":0,"requests":[],"groups":["Crew-76947"],"polls":{"8f6c5f83":0},"call":"idle","eventsSeen":{"presence:snapshot":1,"group:updated":1,"typing:update":10,"group:message":3}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
      carol: http://localhost:5173/#/group/8f6c5f83-83e3-42be-9eeb-b2f03c7a9632
        page text: Skip to the conversation E2 @e2e_carol_76947 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ CR Crew-76947 No chats yet. Search for a username above. CR Crew-76947 3 members ℹ️ Info ⚙ Chat options 🔍 Search in this chat e2e_alice_76947: ping @e2e_bob_76947 please-76947 @e2e_alice_76947 see https://example.com/docs/page-76947. 06:10 AM ⋯ try javascript:alert(1) and https://user
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_carol_76947","connection":"online","conversations":[],"messages":{},"reactions":0,"requests":[],"groups":["Crew-76947"],"polls":{"8f6c5f83":0},"call":"idle","eventsSeen":{"presence:snapshot":1,"group:updated":1,"typing:update":10,"group:message":3}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}

API warnings and errors during the run:
{"time":"2026-12-18T06:07:58.276Z","level":"warn","msg":"request","id":"ce240fab-6361-4702-a6db-0967c64dbaf3","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:07:58.278Z","level":"warn","msg":"request","id":"5ae8dc01-24a0-4b24-9a15-736c04364833","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:07:58.303Z","level":"warn","msg":"request","id":"c6104e0d-0929-462e-8ee7-8a1580bdd127","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:08:02.451Z","level":"warn","msg":"request","id":"ac1a65a4-98b4-4897-aa76-af071c0bc9a6","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:08:02.454Z","level":"warn","msg":"request","id":"4420b6ea-4a21-44ee-bca3-90bdeda71d81","method":"GET","path":"/api/auth/me","status":401,"ms":0}
{"time":"2026-12-18T06:10:00.872Z","level":"warn","msg":"request","id":"a81b2a43-7217-4024-b222-8c77ad8884b9","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:03.941Z","level":"warn","msg":"request","id":"88d31934-343e-438e-85d8-a8828ab01344","method":"POST","path":"/api/auth/login","status":401,"ms":207}
{"time":"2026-12-18T06:10:04.644Z","level":"warn","msg":"request","id":"ff2ba440-304a-43ca-a213-276de0c7724e","method":"POST","path":"/api/auth/login","status":401,"ms":211}
{"time":"2026-12-18T06:10:04.971Z","level":"warn","msg":"request","id":"8fcae273-c402-4866-9e21-22caeefe64fb","method":"POST","path":"/api/auth/login","status":401,"ms":222}
{"time":"2026-12-18T06:10:06.229Z","level":"warn","msg":"request","id":"dd279d13-ed79-4911-93cc-56b6bbbc5d2c","method":"POST","path":"/api/auth/login","status":401,"ms":213}
{"time":"2026-12-18T06:10:06.710Z","level":"warn","msg":"request","id":"bc37c155-0153-4212-83fb-df3a552dddae","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:06.717Z","level":"warn","msg":"request","id":"10ad8313-e70f-4cbb-a072-884046f9c26f","method":"GET","path":"/api/auth/me","status":401,"ms":0}
{"time":"2026-12-18T06:10:09.424Z","level":"warn","msg":"request","id":"5ee967e5-9c43-4d25-85de-c9f9a2583cf6","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:09.434Z","level":"warn","msg":"request","id":"d1afdac9-de59-4902-b989-38d7661310df","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:09.445Z","level":"warn","msg":"request","id":"a8894188-741d-41e3-9865-41c9b750684d","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:14.041Z","level":"warn","msg":"request","id":"d4eacb3c-67e2-4610-ac25-23cddc83f0cc","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:14.825Z","level":"warn","msg":"request","id":"447c2a71-939d-47c8-91cf-148f66f7c8f0","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:14.833Z","level":"warn","msg":"request","id":"6b1babeb-c5a7-45b9-898d-d0d9022c3bc7","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:21.833Z","level":"warn","msg":"request","id":"a3a59531-ed55-4e44-8caa-14441c5f77d0","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:22.872Z","level":"warn","msg":"request","id":"1953f14c-dde6-4c92-964a-9c56f61c6e9c","method":"GET","path":"/api/auth/me","status":401,"ms":3}
{"time":"2026-12-18T06:10:22.881Z","level":"warn","msg":"request","id":"9996279d-0584-4626-9b69-0efb9af88309","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:22.898Z","level":"warn","msg":"request","id":"fafebbdc-f3dd-431c-98aa-cb780973d1bd","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:27.870Z","level":"warn","msg":"request","id":"755c0da5-6560-4cd0-98bc-eec4cd2d1545","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:27.878Z","level":"warn","msg":"request","id":"0325efee-ba29-4d7b-af0e-64963047e859","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-18T06:10:27.882Z","level":"warn","msg":"request","id":"d5aeb572-9617-465d-ae63-ae41c2ef241d","method":"GET","path":"/api/auth/me","status":401,"ms":1}

Problems found. Share this RECAP (screenshots are in client/e2e/artifacts, the full output in client/e2e/last-run.log).
```
