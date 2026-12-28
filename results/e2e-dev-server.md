# e2e-dev-server

- commit: 7c5de070883c78de72dbd3ee419601087e2dc4f8 (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/52273709401
- time: 2026-12-28T10:26:05Z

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
PASS  conversation 8 passed
PASS  groupextras  8 passed
PASS  trust        6 passed
PASS  history      7 passed
PASS  loading      4 passed
PASS  duplicates   3 passed
PASS  details      2 passed
PASS  shortcuts    2 passed
PASS  unsaved      2 passed
PASS  restore      3 passed
PASS  microphone   3 passed
PASS  sending      3 passed
PASS  burnfiles    3 passed
PASS  reconnect    3 passed
PASS  photometa    3 passed
PASS  quote        2 passed
PASS  filter       2 passed
PASS  compose      4 passed
PASS  format       3 passed
PASS  schedulereply 4 passed
PASS  editreply    2 passed
PASS  extras       3 passed
PASS  spoiler      3 passed
PASS  date         2 passed
PASS  hints        3 passed
PASS  idle         2 passed
PASS  phrases      1 passed
FAIL  summary      1 passed, 1 failed
PASS  reminders    2 passed
PASS  note         1 passed
PASS  chime        2 passed

Failures:
  [summary] without an offline voice, reading aloud explains why
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByRole('menu').getByRole('button', { name: 'Read aloud' })
      alice: http://localhost:5173/#/chat/f7cf5b81-eb8f-403a-8bf0-537d41f02054
        page text: Skip to the conversation E2 @e2e_alice_88052 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bob_88052 E2 @e2e_bob_88052 End-to-end encrypted 🔒 Security ⋯ 🔒 Not verified Safety number ⚙ Chat options 🔍 Search in this chat 🔗 Files and links 📊 Chat summary On screen: 1 messages (1 from you, 0 from others), 0 files, 0 voice notes. 📅 Go to date 📝 Priva
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_alice_88052","connection":"online","chat":"f7cf5b81","conversations":["e2e_bob_88052"],"messages":{"f7cf5b81":1},"reactions":0,"requests":[],"groups":[],"polls":{},"call":"idle","eventsSeen":{"presence:snapshot":1,"message:new":1,"message:delivered":1}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
      bob: http://localhost:5173/
        page text: Skip to the conversation E2 @e2e_bob_88052 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_alice_88052 1 Enoclave Search for a username on the left to start an end-to-end encrypted chat. Only you and the person you write to can read your messages.
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_bob_88052","connection":"online","conversations":["e2e_alice_88052"],"messages":{},"reactions":0,"requests":[],"groups":[],"polls":{},"call":"idle","eventsSeen":{"presence:snapshot":1,"message:new":1,"typing:update":1}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}

API warnings and errors during the run:
{"time":"2026-12-28T10:22:39.423Z","level":"warn","msg":"request","id":"8c8ce275-aa11-4aed-b8a7-781d219819be","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:22:42.085Z","level":"warn","msg":"request","id":"a8f86b0d-59f7-427b-b063-841382da7b0b","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:22:42.088Z","level":"warn","msg":"request","id":"ed48055b-9950-4ef8-bd8d-45982c86fccf","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:25:04.216Z","level":"warn","msg":"request","id":"bfa121e9-cab5-49ed-b36e-5cfabdf459bb","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:25:04.219Z","level":"warn","msg":"request","id":"819cc808-a295-4bfd-a68e-fcfd5bdcb7e8","method":"GET","path":"/api/auth/me","status":401,"ms":0}
{"time":"2026-12-28T10:25:06.966Z","level":"warn","msg":"request","id":"dce274a8-8bbf-4246-9050-9bb66f60409a","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:25:06.975Z","level":"warn","msg":"request","id":"a9771897-3dbc-42c4-846d-85323efe9125","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:25:09.673Z","level":"warn","msg":"request","id":"73d9c785-70fa-4a56-a7d7-147e76e5d490","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:25:09.678Z","level":"warn","msg":"request","id":"d2d89a11-ad22-4a4f-9867-b78a02418d1a","method":"GET","path":"/api/auth/me","status":401,"ms":2}
{"time":"2026-12-28T10:25:12.345Z","level":"warn","msg":"request","id":"ce586fae-6b0f-4208-8699-b49216540190","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:25:12.354Z","level":"warn","msg":"request","id":"e723f6cc-5974-4f14-a166-4060262e8a16","method":"GET","path":"/api/auth/me","status":401,"ms":2}
{"time":"2026-12-28T10:25:14.752Z","level":"warn","msg":"request","id":"7e207168-1ec1-46c0-a15a-f3727dfd0d2f","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:25:14.753Z","level":"warn","msg":"request","id":"0e0bda4f-955d-4dfd-9da6-b969c0c15dd9","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:25:17.098Z","level":"warn","msg":"request","id":"3ee33459-2c26-4aae-9515-a26f32020bf2","method":"GET","path":"/api/auth/me","status":401,"ms":4}
{"time":"2026-12-28T10:25:17.099Z","level":"warn","msg":"request","id":"e10ccf88-34a9-4bb4-9d8c-12780f9f4b04","method":"GET","path":"/api/auth/me","status":401,"ms":0}
{"time":"2026-12-28T10:25:20.676Z","level":"warn","msg":"request","id":"58cecce7-11a0-48f8-b3b8-c00b518bd31d","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:25:20.677Z","level":"warn","msg":"request","id":"61373762-ffd6-4941-b6e8-410531ba63aa","method":"GET","path":"/api/auth/me","status":401,"ms":0}
{"time":"2026-12-28T10:25:23.231Z","level":"warn","msg":"request","id":"9700cc44-3ab3-4496-8608-0fee6e9b50df","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:25:23.231Z","level":"warn","msg":"request","id":"c42bba09-a585-4a2c-8955-dd9ea26453a6","method":"GET","path":"/api/auth/me","status":401,"ms":0}
{"time":"2026-12-28T10:25:45.756Z","level":"warn","msg":"request","id":"93146a3c-cd90-411a-915c-9779bc5b8a99","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:25:45.764Z","level":"warn","msg":"request","id":"ee754659-bb65-4efb-8069-41b2279f6509","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:25:48.312Z","level":"warn","msg":"request","id":"4a9e4745-6b52-474c-833a-abd000e78bc2","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:25:48.314Z","level":"warn","msg":"request","id":"7e38611c-0e66-491f-b023-a0539f91cac5","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:25:50.995Z","level":"warn","msg":"request","id":"6ab8012b-5cae-4f27-b237-7966e489f3e1","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:25:51.000Z","level":"warn","msg":"request","id":"26332962-c430-4d89-91dc-9ebbddcf1f6a","method":"GET","path":"/api/auth/me","status":401,"ms":1}

Problems found. Share this RECAP (screenshots are in client/e2e/artifacts, the full output in client/e2e/last-run.log).
```
