# e2e-production-build

- commit: 79f6cc57b3a53393c8999eefeaeef240a9da227b (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/49754415209
- time: 2026-12-16T08:38:03Z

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
FAIL  features     1 passed, 1 failed, 8 skipped

Failures:
  [features] Alice chats with Bob and then with Carol
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByRole('button', { name: 'Send', exact: true }) - locator resolved to <button type="submit">Send</button> - attempting click action - waiting for element to be visible, enabled and stable - element was detached from the DOM, retrying - locator resolved to <button disabled type="submit">Send</button> - attempting click action 2 × waiting for element to be visible, enabled and stable - element is not enabled - retrying click action - waiting 20ms 2 × waiting for element to be visible, enabled and stable - element is not enabled 
      alice: http://localhost:5173/#/chat/1444faa7-512c-4db2-a248-eec853aabb6c
        page text: Skip to the conversation E2 @e2e_alice_59074 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bob_59074 E2 @e2e_carol_59074 End-to-end encrypted 🔒 Security ⋯ ⚙ Chat options No messages yet. Say hello. 📎 🎤 🕒 📞 📹 Normal message Disappears after 1 hour Disappears after 24 hours Disappears after 7 days Burns 10 s after it is read Burns 1 min after it is
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_alice_59074","connection":"online","chat":"1444faa7","conversations":["e2e_bob_59074"],"messages":{"d7185da7":1,"1444faa7":0},"reactions":0,"requests":[],"groups":[],"polls":{},"call":"idle","eventsSeen":{"presence:snapshot":1,"message:new":1,"message:delivered":1}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
      bob: http://localhost:5173/
        page text: Skip to the conversation E2 @e2e_bob_59074 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_alice_59074 1 Enoclave Search for a username on the left to start an end-to-end encrypted chat. Only you and the person you write to can read your messages.
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_bob_59074","connection":"online","conversations":["e2e_alice_59074"],"messages":{},"reactions":0,"requests":[],"groups":[],"polls":{},"call":"idle","eventsSeen":{"presence:snapshot":1,"message:new":1,"typing:update":2}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
      carol: http://localhost:5173/
        page text: Skip to the conversation E2 @e2e_carol_59074 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. No chats yet. Search for a username above. Enoclave Search for a username on the left to start an end-to-end encrypted chat. Only you and the person you write to can read your messages.
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_carol_59074","connection":"online","conversations":[],"messages":{},"reactions":0,"requests":[],"groups":[],"polls":{},"call":"idle","eventsSeen":{"presence:snapshot":1}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}

API warnings and errors during the run:
{"time":"2026-12-16T08:34:16.155Z","level":"warn","msg":"request","id":"692579db-a8b1-4fb9-8cc8-2ad576320c52","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:34:18.149Z","level":"warn","msg":"request","id":"64c6b1ea-bc4d-40d3-a657-0b03b51464f1","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:34:18.154Z","level":"warn","msg":"request","id":"490fa4de-1c00-4585-bebc-13e0cb4cae6a","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:34:36.239Z","level":"warn","msg":"request","id":"67a2e148-7271-4194-9809-f8e09856ebd2","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:34:36.266Z","level":"warn","msg":"request","id":"5de2a646-f656-44ee-9da0-1b61c28f17d8","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:34:36.280Z","level":"warn","msg":"request","id":"43a07f75-ebcb-4698-8b4d-5b59c5be472a","method":"GET","path":"/api/auth/me","status":401,"ms":3}
{"time":"2026-12-16T08:34:41.436Z","level":"warn","msg":"request","id":"6823cad9-2a3d-4aba-8358-4067f4f0eff8","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:34:41.437Z","level":"warn","msg":"request","id":"2363c5f7-ea99-4804-b79a-bdc785e86aa0","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:37:02.442Z","level":"warn","msg":"request","id":"e7b6d096-15e2-4bd8-845e-84ef81833844","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:37:07.016Z","level":"warn","msg":"request","id":"c0509516-9b4b-4fc9-aa82-66cb4235ee5d","method":"POST","path":"/api/auth/login","status":401,"ms":329}
{"time":"2026-12-16T08:37:08.749Z","level":"warn","msg":"request","id":"b079ba31-93c3-4911-90aa-3a49e46152f7","method":"POST","path":"/api/auth/login","status":401,"ms":331}
{"time":"2026-12-16T08:37:09.583Z","level":"warn","msg":"request","id":"8003ae66-26eb-436a-9c86-8a0e43406aec","method":"POST","path":"/api/auth/login","status":401,"ms":331}
{"time":"2026-12-16T08:37:12.515Z","level":"warn","msg":"request","id":"5b5bc22d-3b5f-44f9-9e95-76eb902e0954","method":"POST","path":"/api/auth/login","status":401,"ms":329}
{"time":"2026-12-16T08:37:13.179Z","level":"warn","msg":"request","id":"edb9b604-46e3-48d7-b587-aa53747042bc","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:37:13.180Z","level":"warn","msg":"request","id":"dc688355-a9e4-4377-b957-c99384fc6e8f","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:37:15.619Z","level":"warn","msg":"request","id":"5e3356e5-5ab1-4cd9-be6e-e3758b9a1f42","method":"GET","path":"/api/auth/me","status":401,"ms":2}
{"time":"2026-12-16T08:37:15.620Z","level":"warn","msg":"request","id":"85b3c297-ac4b-4cc6-8207-87d2bfe155c9","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:37:15.643Z","level":"warn","msg":"request","id":"191055bf-3177-4980-ae61-1e8ad385af07","method":"GET","path":"/api/auth/me","status":401,"ms":2}
{"time":"2026-12-16T08:37:20.668Z","level":"warn","msg":"request","id":"ea9afd59-c036-417c-a9e7-dd8de028224e","method":"GET","path":"/api/auth/me","status":401,"ms":2}
{"time":"2026-12-16T08:37:21.775Z","level":"warn","msg":"request","id":"d962a88c-b054-42aa-8d0c-e1641b34131c","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:37:21.799Z","level":"warn","msg":"request","id":"78b554d5-d59b-4134-b3b4-9e4aa9479901","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:37:28.783Z","level":"warn","msg":"request","id":"cc58d0d6-81bc-469c-baee-ec4bac238725","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:37:30.050Z","level":"warn","msg":"request","id":"066a5c5e-a1d6-4301-b6f4-5ba715634ccf","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:37:30.056Z","level":"warn","msg":"request","id":"d54d26dd-adbd-4235-84c7-6ec6cacbdc57","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:37:30.071Z","level":"warn","msg":"request","id":"ff6d09be-6bcc-4edd-ab45-1a1e8724fe97","method":"GET","path":"/api/auth/me","status":401,"ms":1}

Problems found. Share this RECAP (screenshots are in client/e2e/artifacts, the full output in client/e2e/last-run.log).
```
