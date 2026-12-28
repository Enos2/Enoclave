# e2e-production-build

- commit: 7c5de070883c78de72dbd3ee419601087e2dc4f8 (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/52273709401
- time: 2026-12-28T10:26:05Z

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
      alice: http://localhost:5173/#/chat/7e49b9b1-d06d-4f5d-b1f0-f85175fb5f65
        page text: Skip to the conversation E2 @e2e_alice_54213 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bob_54213 E2 @e2e_bob_54213 End-to-end encrypted 🔒 Security ⋯ 🔒 Not verified Safety number ⚙ Chat options 🔍 Search in this chat 🔗 Files and links 📊 Chat summary On screen: 1 messages (1 from you, 0 from others), 0 files, 0 voice notes. 📅 Go to date 📝 Priva
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_alice_54213","connection":"online","chat":"7e49b9b1","conversations":["e2e_bob_54213"],"messages":{"7e49b9b1":1},"reactions":0,"requests":[],"groups":[],"polls":{},"call":"idle","eventsSeen":{"presence:snapshot":1,"message:new":1,"message:delivered":1}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
      bob: http://localhost:5173/
        page text: Skip to the conversation E2 @e2e_bob_54213 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_alice_54213 1 Enoclave Search for a username on the left to start an end-to-end encrypted chat. Only you and the person you write to can read your messages.
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_bob_54213","connection":"online","conversations":["e2e_alice_54213"],"messages":{},"reactions":0,"requests":[],"groups":[],"polls":{},"call":"idle","eventsSeen":{"presence:snapshot":1,"message:new":1,"typing:update":1}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}

API warnings and errors during the run:
{"time":"2026-12-28T10:22:21.744Z","level":"warn","msg":"request","id":"48d08db2-a582-4f09-9067-d5b1eb7158a9","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:22:23.927Z","level":"warn","msg":"request","id":"616f020e-79ae-40d3-ae77-3a490c5220fc","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:22:23.932Z","level":"warn","msg":"request","id":"ce4067a5-00c4-47e9-808d-d0153d4d5587","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:24:16.199Z","level":"warn","msg":"request","id":"cbd6803b-5fab-4172-a27a-9104c3673646","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:24:16.199Z","level":"warn","msg":"request","id":"c85223fc-ed53-4cb5-90dc-8d80b9531216","method":"GET","path":"/api/auth/me","status":401,"ms":0}
{"time":"2026-12-28T10:24:18.528Z","level":"warn","msg":"request","id":"440099ef-5682-4dce-9219-810ff15c787b","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:24:18.539Z","level":"warn","msg":"request","id":"53085777-cf3a-471b-a33f-005f4616847b","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:24:20.820Z","level":"warn","msg":"request","id":"a26f0afe-ed62-4fec-adf4-8c1d10b86864","method":"GET","path":"/api/auth/me","status":401,"ms":4}
{"time":"2026-12-28T10:24:20.827Z","level":"warn","msg":"request","id":"08684452-b883-4879-914d-0a819126bc59","method":"GET","path":"/api/auth/me","status":401,"ms":3}
{"time":"2026-12-28T10:24:23.126Z","level":"warn","msg":"request","id":"067af508-fc6d-4989-bab5-a42b6b1df582","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:24:23.135Z","level":"warn","msg":"request","id":"d9e9bfc2-3dbf-4160-b75a-154d5744f0db","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:24:25.212Z","level":"warn","msg":"request","id":"ce4429a0-f7e6-496b-a1f6-d1be45a62a09","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:24:25.236Z","level":"warn","msg":"request","id":"689e93c1-c8fc-499a-820d-2ab39efeaf1f","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:24:27.201Z","level":"warn","msg":"request","id":"d48b77a5-09ca-4d25-bd49-3156ac6ee053","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:24:27.215Z","level":"warn","msg":"request","id":"d9f0038f-1013-4bc6-ad12-51cc8593b913","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:24:30.505Z","level":"warn","msg":"request","id":"5ce8b818-fc43-41dd-8486-42631df1c88d","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:24:30.526Z","level":"warn","msg":"request","id":"97c1cc44-7fed-489a-be19-504a6a3fe58b","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:24:32.736Z","level":"warn","msg":"request","id":"4a578b06-24ee-4403-94ae-69ab6279d688","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:24:32.741Z","level":"warn","msg":"request","id":"12bc8a9a-8b7b-4b93-80de-db96ecc92ca6","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:24:54.931Z","level":"warn","msg":"request","id":"53a83f6f-3f44-402d-853e-ac7f70e7e207","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:24:54.939Z","level":"warn","msg":"request","id":"594696f1-c9ed-44f3-b316-3cfc305abc99","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:24:57.130Z","level":"warn","msg":"request","id":"25b28532-39c9-4ad2-ab48-078eb7e02ee7","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:24:57.142Z","level":"warn","msg":"request","id":"0e5e1a09-4e94-455e-8f05-4ab2d098ae20","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:24:59.379Z","level":"warn","msg":"request","id":"1f4fcfeb-aabb-46aa-9af9-d45113203e05","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-28T10:24:59.380Z","level":"warn","msg":"request","id":"29fbd815-2785-47be-aeef-9b79514d3303","method":"GET","path":"/api/auth/me","status":401,"ms":0}

Problems found. Share this RECAP (screenshots are in client/e2e/artifacts, the full output in client/e2e/last-run.log).
```
