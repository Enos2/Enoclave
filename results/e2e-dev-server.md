# e2e-dev-server

- commit: 79f6cc57b3a53393c8999eefeaeef240a9da227b (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/49754415209
- time: 2026-12-16T08:38:03Z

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
FAIL  features     1 passed, 1 failed, 8 skipped

Failures:
  [features] Alice chats with Bob and then with Carol
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByRole('button', { name: 'Send', exact: true }) - locator resolved to <button type="submit">Send</button> - attempting click action - waiting for element to be visible, enabled and stable - element was detached from the DOM, retrying - locator resolved to <button disabled type="submit">Send</button> - attempting click action 2 × waiting for element to be visible, enabled and stable - element is not enabled - retrying click action - waiting 20ms 2 × waiting for element to be visible, enabled and stable - element is not enabled 
      alice: http://localhost:5173/#/chat/90629e00-c4a5-4dc5-a7a5-6a79f01d68e1
        page text: Skip to the conversation E2 @e2e_alice_17146 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bob_17146 E2 @e2e_carol_17146 End-to-end encrypted 🔒 Security ⋯ ⚙ Chat options No messages yet. Say hello. 📎 🎤 🕒 📞 📹 Normal message Disappears after 1 hour Disappears after 24 hours Disappears after 7 days Burns 10 s after it is read Burns 1 min after it is
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_alice_17146","connection":"online","chat":"90629e00","conversations":["e2e_bob_17146"],"messages":{"da543c16":1,"90629e00":0},"reactions":0,"requests":[],"groups":[],"polls":{},"call":"idle","eventsSeen":{"presence:snapshot":1,"message:new":1,"message:delivered":1}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
      bob: http://localhost:5173/
        page text: Skip to the conversation E2 @e2e_bob_17146 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_alice_17146 1 Enoclave Search for a username on the left to start an end-to-end encrypted chat. Only you and the person you write to can read your messages.
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_bob_17146","connection":"online","conversations":["e2e_alice_17146"],"messages":{},"reactions":0,"requests":[],"groups":[],"polls":{},"call":"idle","eventsSeen":{"presence:snapshot":1,"message:new":1,"typing:update":2}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
      carol: http://localhost:5173/
        page text: Skip to the conversation E2 @e2e_carol_17146 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. No chats yet. Search for a username above. Enoclave Search for a username on the left to start an end-to-end encrypted chat. Only you and the person you write to can read your messages.
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_carol_17146","connection":"online","conversations":[],"messages":{},"reactions":0,"requests":[],"groups":[],"polls":{},"call":"idle","eventsSeen":{"presence:snapshot":1}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}

API warnings and errors during the run:
{"time":"2026-12-16T08:34:18.641Z","level":"warn","msg":"request","id":"500e1e26-0580-4c8a-957f-10cb78a4c02d","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:34:20.454Z","level":"warn","msg":"request","id":"fa8dca97-837a-44e1-8f0d-b240fae5ab74","method":"GET","path":"/api/auth/me","status":401,"ms":2}
{"time":"2026-12-16T08:34:20.458Z","level":"warn","msg":"request","id":"aedaf339-0eac-48d2-ac0e-131043451b96","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:34:38.997Z","level":"warn","msg":"request","id":"f15fda8b-5b75-4eb2-b5a1-655da69e431d","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:34:39.005Z","level":"warn","msg":"request","id":"558dab0a-e1d7-483e-9570-f840dad473f0","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:34:39.005Z","level":"warn","msg":"request","id":"a5826a89-7bcc-486c-9d44-620ea764807d","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:34:43.704Z","level":"warn","msg":"request","id":"5c81d4b8-e060-4990-a3f5-cc56b3db77d3","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:34:43.710Z","level":"warn","msg":"request","id":"75f56c8e-fa9e-43b0-8530-7ac7c6e55e19","method":"GET","path":"/api/auth/me","status":401,"ms":0}
{"time":"2026-12-16T08:37:04.852Z","level":"warn","msg":"request","id":"30613136-ba19-4764-8730-27674d9dbd69","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:37:08.052Z","level":"warn","msg":"request","id":"62ae3fae-6364-436e-a7f7-fe145d9906ff","method":"POST","path":"/api/auth/login","status":401,"ms":258}
{"time":"2026-12-16T08:37:08.801Z","level":"warn","msg":"request","id":"7b447b50-7b0f-419b-b81f-2307de67b5fe","method":"POST","path":"/api/auth/login","status":401,"ms":258}
{"time":"2026-12-16T08:37:09.154Z","level":"warn","msg":"request","id":"c5381632-c762-4e64-a142-3f24c9a7b0f5","method":"POST","path":"/api/auth/login","status":401,"ms":260}
{"time":"2026-12-16T08:37:10.537Z","level":"warn","msg":"request","id":"2f82ee3d-2a32-4e86-b6b8-0cddbc6e4697","method":"POST","path":"/api/auth/login","status":401,"ms":260}
{"time":"2026-12-16T08:37:10.989Z","level":"warn","msg":"request","id":"494378c8-e989-4e93-a550-e40e8aaea6c9","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:37:10.995Z","level":"warn","msg":"request","id":"987ba24a-21ea-49d4-8321-9b783c93f6b7","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:37:13.711Z","level":"warn","msg":"request","id":"a3466f39-e36d-4410-a494-84160cae8525","method":"GET","path":"/api/auth/me","status":401,"ms":2}
{"time":"2026-12-16T08:37:13.716Z","level":"warn","msg":"request","id":"8708f21d-d7c3-4043-9ef7-bdddc6613017","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:37:13.740Z","level":"warn","msg":"request","id":"9322e9e8-765d-4940-bec5-862ba9fd13a7","method":"GET","path":"/api/auth/me","status":401,"ms":0}
{"time":"2026-12-16T08:37:18.815Z","level":"warn","msg":"request","id":"01030902-f568-42e3-925d-b5904da2f19b","method":"GET","path":"/api/auth/me","status":401,"ms":2}
{"time":"2026-12-16T08:37:19.646Z","level":"warn","msg":"request","id":"6c0e4061-41d0-4f31-bd6b-05e53e5af772","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:37:19.654Z","level":"warn","msg":"request","id":"68eafae6-fbb2-4b92-ab21-838e5b290c63","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:37:26.659Z","level":"warn","msg":"request","id":"0ea2fd66-6869-4bd4-a5cc-39a5557608f4","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:37:27.756Z","level":"warn","msg":"request","id":"658691d4-fceb-429e-809a-294837c6950b","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-16T08:37:27.766Z","level":"warn","msg":"request","id":"3cae691a-76a1-4d8f-ae85-58c34f6fc6fc","method":"GET","path":"/api/auth/me","status":401,"ms":0}
{"time":"2026-12-16T08:37:27.795Z","level":"warn","msg":"request","id":"4a6a67e9-d76e-4a20-8fa5-776b2c5b453e","method":"GET","path":"/api/auth/me","status":401,"ms":1}

Problems found. Share this RECAP (screenshots are in client/e2e/artifacts, the full output in client/e2e/last-run.log).
```
