# e2e-dev-server

- commit: b016eafee7ec470e7656983099260b2a85d16382 (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/50840359305
- time: 2026-12-21T16:04:22Z

```
Install the server dependencies: success
Install the client dependencies: success
Install the browser: success
App icons: success
Run the browser tests (dev-server): failure

================ E2E RECAP ================
PASS  auth         9 passed
FAIL  direct       12 passed, 3 failed
PASS  group        13 passed
PASS  files        8 passed
PASS  account      11 passed
PASS  requests     7 passed
PASS  moderation   11 passed
PASS  calls        6 passed
PASS  pwa          5 passed
PASS  features     10 passed
PASS  conversation 8 passed
PASS  groupextras  8 passed

Failures:
  [direct] Bob stars a message and finds it on the Starred page
      locator.waitFor: Timeout 20000ms exceeded. Call log: - waiting for locator('.starred-item').filter({ hasText: 'reply-73764' }) to be visible
      alice: http://localhost:5173/#/chat/356fc8d9-5c22-4552-8f3c-691508f9c97a
        page text: Skip to the conversation E2 @e2e_alice_73764 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bob_73764 E2 @e2e_bob_73764 End-to-end encrypted 🔒 Security ⋯ ⚙ Chat options 📌 hello-73764 1 pinned ▾ 🔍 Search in this chat e2e_bob_73764: reply-73764 hello-73764 03:59 PM✓✓ 👍 1 📌 Pinned ⋯ reply-73764 03:59 PM ⋯ fixed-73764 edited · 03:59 PM✓✓ ⋯ 📎 🎤 🕒 📞 
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_alice_73764","connection":"online","chat":"356fc8d9","conversations":["e2e_bob_73764"],"messages":{"356fc8d9":3},"reactions":1,"requests":[],"groups":[],"polls":{},"call":"idle","eventsSeen":{"presence:snapshot":1,"message:new":4,"message:delivered":5,"receipt:read":4,"typing:update":4,"reaction:update":1,"message:edited":1,"message:deleted":1,"pin:update":1}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
      bob: http://localhost:5173/#/starred
        page text: Skip to the conversation E2 @e2e_bob_73764 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_alice_73764 Starred messages No starred messages yet. Open a message's ⋯ menu and choose “Star”.
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_bob_73764","connection":"online","conversations":["e2e_alice_73764"],"messages":{"6461edbe":3},"reactions":1,"requests":[],"groups":[],"polls":{},"call":"idle","eventsSeen":{"presence:snapshot":1,"message:new":4,"message:delivered":1,"receipt:read":1,"reaction:update":1,"typing:update":7,"message:edited":1,"message:deleted":1,"pin:update":1,"starred:updated":1}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
  [direct] both see the same safety number
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByRole('button', { name: /Security/ })
      alice: http://localhost:5173/#/chat/356fc8d9-5c22-4552-8f3c-691508f9c97a
        page text: Skip to the conversation E2 @e2e_alice_73764 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bob_73764 E2 @e2e_bob_73764 End-to-end encrypted 🔒 Security ⋯ Safety number with @e2e_bob_73764. Compare it in p
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
      bob: http://localhost:5173/#/starred
        page text: Skip to the conversation E2 @e2e_bob_73764 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_alice_73764 Starred messages No starred messages yet. Open a message's ⋯ menu and choose “Star”.
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
  [direct] a burn-after-read message disappears after Bob has read it
      locator.waitFor: Timeout 20000ms exceeded. Call log: - waiting for locator('.messages .bubble').filter({ hasText: 'burn-73764' }).first() to be visible
      alice: http://localhost:5173/#/chat/356fc8d9-5c22-4552-8f3c-691508f9c97a
        page text: Skip to the conversation E2 @e2e_alice_73764 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bob_73764 E2 @e2e_bob_73764 End-to-end encrypted 🔒 Security ⋯ Safety number with @e2e_bob_73764. Compare it in p
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
      bob: http://localhost:5173/#/starred
        page text: Skip to the conversation E2 @e2e_bob_73764 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_alice_73764 1 Starred messages No starred messages yet. Open a message's ⋯ menu and choose “Star”.
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)

API warnings and errors during the run:
{"time":"2026-12-21T16:01:05.650Z","level":"warn","msg":"request","id":"d5b2e084-d6a5-4ccc-bdcc-057f9d0217e0","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-21T16:01:05.650Z","level":"warn","msg":"request","id":"b55f12f0-69f2-444a-b3e5-ae6466df8530","method":"GET","path":"/api/auth/me","status":401,"ms":0}
{"time":"2026-12-21T16:03:03.608Z","level":"warn","msg":"request","id":"57200137-d738-4ab2-8c1b-e9f935044110","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-21T16:03:06.785Z","level":"warn","msg":"request","id":"92c0d6f6-d3d8-419f-8724-f6ccd6e9c3f7","method":"POST","path":"/api/auth/login","status":401,"ms":213}
{"time":"2026-12-21T16:03:07.513Z","level":"warn","msg":"request","id":"ee4f9f4e-2f40-4437-930a-414ab104673b","method":"POST","path":"/api/auth/login","status":401,"ms":210}
{"time":"2026-12-21T16:03:07.858Z","level":"warn","msg":"request","id":"ae583364-c7f6-4835-b54e-303e1feddf39","method":"POST","path":"/api/auth/login","status":401,"ms":220}
{"time":"2026-12-21T16:03:09.138Z","level":"warn","msg":"request","id":"f05c5a82-9af9-4270-8569-c5acca59586e","method":"POST","path":"/api/auth/login","status":401,"ms":216}
{"time":"2026-12-21T16:03:09.658Z","level":"warn","msg":"request","id":"62342848-f0e3-438b-965f-08a1c2d1a038","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-21T16:03:09.670Z","level":"warn","msg":"request","id":"ae4b5e1f-83ba-44e7-900b-8ce481fd0f3d","method":"GET","path":"/api/auth/me","status":401,"ms":3}
{"time":"2026-12-21T16:03:12.439Z","level":"warn","msg":"request","id":"fa7cfd5f-466e-40f3-8a40-9e50e10a7fce","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-21T16:03:12.449Z","level":"warn","msg":"request","id":"4e7d6709-8e65-41ea-ab47-8e7660547203","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-21T16:03:12.466Z","level":"warn","msg":"request","id":"94e0b030-d1df-417c-bcd7-45aef93ec703","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-21T16:03:17.153Z","level":"warn","msg":"request","id":"623af202-26e8-46e5-b9ac-2e53fa7fa260","method":"GET","path":"/api/auth/me","status":401,"ms":2}
{"time":"2026-12-21T16:03:17.988Z","level":"warn","msg":"request","id":"6afaf142-3d01-44f3-9381-2319b3127853","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-21T16:03:17.994Z","level":"warn","msg":"request","id":"705de4b6-3fe9-4380-a6bd-1cb4328f4d59","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-21T16:03:24.983Z","level":"warn","msg":"request","id":"f1782560-84b4-4c42-a212-7c6f2d02d355","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-21T16:03:26.083Z","level":"warn","msg":"request","id":"abf0a52a-108f-4c7e-a8df-77e57c50f7e7","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-21T16:03:26.085Z","level":"warn","msg":"request","id":"061223a6-0cca-4e50-9b24-eabef62b3269","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-21T16:03:26.089Z","level":"warn","msg":"request","id":"3144ac03-a0f1-4568-a000-7761ad01c5ee","method":"GET","path":"/api/auth/me","status":401,"ms":4}
{"time":"2026-12-21T16:03:37.666Z","level":"warn","msg":"request","id":"9119e314-57e1-46ef-b998-312a5f04dea4","method":"GET","path":"/api/auth/me","status":401,"ms":2}
{"time":"2026-12-21T16:03:37.667Z","level":"warn","msg":"request","id":"e05f3701-7d98-4944-8d5e-6f0ba036e0f3","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-21T16:03:37.676Z","level":"warn","msg":"request","id":"a6988097-1dc0-44dc-ab8c-42f5831b6ad8","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-21T16:03:42.478Z","level":"warn","msg":"request","id":"fdd20f45-7a0a-4024-942b-d3d29231af19","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-21T16:03:42.479Z","level":"warn","msg":"request","id":"162e6d55-cd21-45e4-9045-f55342a6fbff","method":"GET","path":"/api/auth/me","status":401,"ms":0}
{"time":"2026-12-21T16:03:42.484Z","level":"warn","msg":"request","id":"52c9f63a-7f4b-48a1-aba5-b88131cec7c4","method":"GET","path":"/api/auth/me","status":401,"ms":4}

Problems found. Share this RECAP (screenshots are in client/e2e/artifacts, the full output in client/e2e/last-run.log).
```
