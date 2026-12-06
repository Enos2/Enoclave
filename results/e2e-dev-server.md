# e2e-dev-server

- commit: 13713dc3bad1ace59a403e94177d7a7d76585fd4 (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/47660832459
- time: 2026-12-06T14:30:17Z

```
Install the server dependencies: success
Install the client dependencies: success
Install the browser: success
App icons: success
Run the browser tests (dev-server): failure

================ E2E RECAP ================
PASS  auth         9 passed
FAIL  direct       7 passed, 1 failed, 7 skipped
FAIL  group        8 passed, 1 failed, 3 skipped
FAIL  files        4 passed, 1 failed, 3 skipped
FAIL  account      5 passed, 1 failed, 5 skipped
FAIL  requests     3 passed, 1 failed, 3 skipped
FAIL  moderation   8 passed, 1 failed, 2 skipped
PASS  calls        6 passed
PASS  pwa          5 passed

Failures:
  [direct] Bob reacts with a thumbs-up and Alice sees it
      locator.waitFor: Timeout 20000ms exceeded. Call log: - waiting for locator('.messages .msg').filter({ hasText: 'hello-44911' }).first().locator('.chip') to be visible
      alice: http://localhost:5173/#/chat/3d5368f6-2e75-47da-a051-f1c5a7004930
        page text: Skip to the conversation E2 @e2e_alice_44911 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bob_44911 E2 @e2e_bob_44911 End-to-end encrypted 🔒 Security ⋯ e2e_bob_44911: reply-44911 hello-44911 02:27 PM✓✓ ⋯ reply-44911 02:27 PM ⋯ 📎 🎤 🕒 📞 📹 Normal message Disappears after 1 hour Disappears after 24 hours Burns 10 s after it is read Burns 1 min after
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
      bob: http://localhost:5173/#/chat/b511b26d-0b3b-4660-bca3-578b415daf91
        page text: Skip to the conversation E2 @e2e_bob_44911 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_alice_44911 E2 @e2e_alice_44911 End-to-end encrypted 🔒 Security ⋯ hello-44911 02:27 PM 👍 1 ⋯ reply-44911 02:27 PM✓✓ ⋯ 📎 🎤 🕒 📞 📹 Normal message Disappears after 1 hour Disappears after 24 hours Burns 10 s after it is read Burns 1 min after it is read Send
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
  [group] Bob votes and the live count updates for Alice
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for locator('.polls-bar .pins-head')
      alice: http://localhost:5173/?#/group/b8e2de31-5295-4076-ae51-bf5fcb1637ef
        page text: Skip to the conversation E2 @e2e_alice_10047 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ TE Team-10047 No chats yet. Search for a username above. TE Team-10047 3 members ℹ️ Info g1-10047 02:27 PM✓ ⋯ @e2e_bob_10047 g2-10047 02:27 PM ⋯ g3-10047 02:27 PM✓ ⋯ 📎 🎤 📊 Normal message Disappears after 1 hour Disappears after 24 hours Send
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        console.error: In HTML, %s cannot be a descendant of <%s>.
This will cause a hydration error.%s <form> form 

  <ErrorBoundary>
    <App>
      <Shell>
        <div className="shell show...">
          <button>
          <aside>
          <main className="main" id="main-content" tabIndex={-1}>
            <GroupPa
        console.error: <%s> cannot contain a nested %s.
See this log for the ancestor stack trace. form <form>
      bob: http://localhost:5173/#/group/b8e2de31-5295-4076-ae51-bf5fcb1637ef
        page text: Skip to the conversation E2 @e2e_bob_10047 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ TE Team-10047 No chats yet. Search for a username above. TE Team-10047 3 members ℹ️ Info e2e_alice_10047: g3-10047 @e2e_alice_10047 g1-10047 02:27 PM ⋯ g2-10047 02:27 PM✓ ⋯ @e2e_alice_10047 g3-10047 02:27 PM ⋯ 📎 🎤 📊 Normal message Disappears after 1 hour Disappears after 24 hours Send
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
      carol: http://localhost:5173/#/group/b8e2de31-5295-4076-ae51-bf5fcb1637ef
        page text: Skip to the conversation E2 @e2e_carol_10047 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ TE Team-10047 No chats yet. Search for a username above. TE Team-10047 3 members ℹ️ Info e2e_alice_10047: g3-10047 @e2e_alice_10047 g3-10047 02:27 PM ⋯ 📎 🎤 📊 Normal message Disappears after 1 hour Disappears after 24 hours Send
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
  [files] Alice records and sends a voice note
      locator.waitFor: Timeout 40000ms exceeded. Call log: - waiting for locator('.voice-card').first() to be visible
      alice: http://localhost:5173/#/chat/1831c28d-3250-4efb-81c2-853f221bc867
        page text: Skip to the conversation E2 @e2e_alice_94609 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bob_94609 E2 @e2e_bob_94609 End-to-end encrypted 🔒 Security ⋯ opener-94609 02:27 PM✓✓ ⋯ 📎 notes-94609.txt 31 B Download 02:27 PM✓✓ ⋯ 📎 0:02 Send Cancel 🕒 📞 📹 Normal message Disappears after 1 hour Disappears after 24 hours Burns 10 s after it is read Burns 
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
      bob: http://localhost:5173/#/chat/d55778e5-bdf4-4de6-b367-3e9bd2b72760
        page text: Skip to the conversation E2 @e2e_bob_94609 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_alice_94609 E2 @e2e_alice_94609 End-to-end encrypted 🔒 Security ⋯ opener-94609 02:27 PM ⋯ 📎 notes-94609.txt 31 B Download 02:27 PM ⋯ 📎 🎤 🕒 📞 📹 Normal message Disappears after 1 hour Disappears after 24 hours Burns 10 s after it is read Burns 1 min after it i
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
  [account] the username can be changed
      locator.waitFor: Timeout 20000ms exceeded. Call log: - waiting for locator('section.card-section').filter({ has: getByRole('heading', { name: 'Username', exact: true }) }).getByText(/Your username is now @e2e_alice_88498_b/) to be visible
      alice: http://localhost:5173/#/security
        page text: Skip to the conversation E2 @e2e_alice_88498_b online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. No chats yet. Search for a username above. Security Security checkup 85 / 100 good ⚠ Two-factor authentication is off Turn it on so a stolen passphrase is not enough to sign in. ✓ Signed-in devices 1 device(s) signed in. ✓ Failed logins No unusual failed login activity
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        http: 500 GET /api/push/config
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        http: 500 GET /api/push/config
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        http: 500 GET /api/push/config
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
  [requests] Bob sees it under Message requests, not in his chat list
      locator.waitFor: Timeout 20000ms exceeded. Call log: - waiting for getByRole('heading', { name: /Message requests/ }) to be visible
      bob: http://localhost:5173/#/settings
        page text: Skip to the conversation E2 @e2e_bob_73269 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_carol_73269 1 Settings Activity These work both ways: if you turn one off you also stop seeing it from other people. Show when I am online Only mutual contacts can see it. Typing indicators Delivery and read receipts Turning this off deletes the read marks the serv
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        http: 500 GET /api/push/config
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
      carol: http://localhost:5173/#/chat/33339778-3426-4dd2-8464-c66c89870ba3
        page text: Skip to the conversation E2 @e2e_carol_73269 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bob_73269 E2 @e2e_bob_73269 End-to-end encrypted 🔒 Security ⋯ stranger-73269 02:29 PM✓ ⋯ 📎 🎤 🕒 📞 📹 Normal message Disappears after 1 hour Disappears after 24 hours Burns 10 s after it is read Burns 1 min after it is read Send
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
  [moderation] the moderator suspends Bad and Bad is signed out live
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for locator('.report-row').filter({ hasText: '@e2e_bad_93203' }).first()
      mod: http://localhost:5173/#/admin
        page text: Skip to the conversation E2 @e2e_mod_93203 online ⋯ Chats Contacts Starred Scheduled Security Settings Admin GROUPS ＋ No groups yet. No chats yet. Search for a username above. Admin console Overview Reports Users Audit trail Reports Open Actioned Dismissed All Flagged only Refresh No reports match.
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
      rep: http://localhost:5173/#/chat/2629bf65-3db5-4299-a364-c4870d694e3b
        page text: Skip to the conversation E2 @e2e_rep_93203 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bad_93203 E2 @e2e_bad_93203 End-to-end encrypted 🔒 Security ⋯ rude-93203 02:29 PM ⋯ 📎 🎤 🕒 📞 📹 Normal message Disappears after 1 hour Disappears after 24 hours Burns 10 s after it is read Burns 1 min after it is read Send
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
      bad: http://localhost:5173/#/chat/de798739-8288-4a8c-a787-a7b03f4e659e
        page text: Skip to the conversation E2 @e2e_bad_93203 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_rep_93203 E2 @e2e_rep_93203 End-to-end encrypted 🔒 Security ⋯ rude-93203 02:29 PM✓✓ ⋯ 📎 🎤 🕒 📞 📹 Normal message Disappears after 1 hour Disappears after 24 hours Burns 10 s after it is read Burns 1 min after it is read Send
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)

API warnings and errors during the run:
{"time":"2026-12-06T14:27:08.739Z","level":"warn","msg":"request","id":"fdec3347-0ed2-4710-9cca-b5b4cbf5343c","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:27:31.702Z","level":"warn","msg":"request","id":"625d1d65-89ac-41f5-8020-c6423aa0d275","method":"GET","path":"/api/auth/me","status":401,"ms":2}
{"time":"2026-12-06T14:27:31.706Z","level":"warn","msg":"request","id":"4eb2513c-d978-48c4-a41c-f6bbcd12fa9f","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:27:31.716Z","level":"warn","msg":"request","id":"d45c9620-ff5e-4933-9b72-a6c839114be0","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:27:56.145Z","level":"warn","msg":"request","id":"11fbf9d0-9303-4277-9875-85e5299472e9","method":"GET","path":"/api/auth/me","status":401,"ms":2}
{"time":"2026-12-06T14:27:56.147Z","level":"warn","msg":"request","id":"81418db3-e46d-4104-86b8-ab86f531891f","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:28:41.167Z","level":"warn","msg":"request","id":"b4707041-82fc-483f-b0ba-385e61fb0cb3","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:28:42.092Z","level":"error","msg":"unhandled error","id":"4f34ceba-b645-4da1-82bf-059fc15c881e","path":"/api/push/config","error":"Cannot read properties of undefined (reading 'generateVAPIDKeys')","stack":"TypeError: Cannot read properties of undefined (reading 'generateVAPIDKeys')\n    at build (file:///home/runner/work/Enoclave/Enoclave/server/src/utils/pushConfig.js:79:42)\n    at async startPushNotifier (file:///home/runner/work/Enoclave/Enoclave/server/src/jobs/pushNotifier.js:25:17)"}
{"time":"2026-12-06T14:28:42.094Z","level":"error","msg":"request","id":"4f34ceba-b645-4da1-82bf-059fc15c881e","method":"GET","path":"/api/push/config","status":500,"ms":5,"user":"49a8ead7-425e-49fa-a3d4-a2ec0490ef3a"}
{"time":"2026-12-06T14:28:42.342Z","level":"error","msg":"unhandled error","id":"ee08b9ce-3906-459f-b2f8-a858b5c48e65","path":"/api/push/config","error":"Cannot read properties of undefined (reading 'generateVAPIDKeys')","stack":"TypeError: Cannot read properties of undefined (reading 'generateVAPIDKeys')\n    at build (file:///home/runner/work/Enoclave/Enoclave/server/src/utils/pushConfig.js:79:42)\n    at async startPushNotifier (file:///home/runner/work/Enoclave/Enoclave/server/src/jobs/pushNotifier.js:25:17)"}
{"time":"2026-12-06T14:28:42.342Z","level":"error","msg":"request","id":"ee08b9ce-3906-459f-b2f8-a858b5c48e65","method":"GET","path":"/api/push/config","status":500,"ms":4,"user":"49a8ead7-425e-49fa-a3d4-a2ec0490ef3a"}
{"time":"2026-12-06T14:28:42.580Z","level":"error","msg":"unhandled error","id":"cd868168-a6a8-497d-bac7-9e429c6ec1ee","path":"/api/push/config","error":"Cannot read properties of undefined (reading 'generateVAPIDKeys')","stack":"TypeError: Cannot read properties of undefined (reading 'generateVAPIDKeys')\n    at build (file:///home/runner/work/Enoclave/Enoclave/server/src/utils/pushConfig.js:79:42)\n    at async startPushNotifier (file:///home/runner/work/Enoclave/Enoclave/server/src/jobs/pushNotifier.js:25:17)"}
{"time":"2026-12-06T14:28:42.581Z","level":"error","msg":"request","id":"cd868168-a6a8-497d-bac7-9e429c6ec1ee","method":"GET","path":"/api/push/config","status":500,"ms":4,"user":"49a8ead7-425e-49fa-a3d4-a2ec0490ef3a"}
{"time":"2026-12-06T14:29:04.131Z","level":"warn","msg":"request","id":"8ae0639b-a6db-416d-a9fd-d793302c1086","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:29:04.135Z","level":"warn","msg":"request","id":"5c770064-d7e5-4775-8872-45df11bdf43d","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:29:05.073Z","level":"error","msg":"unhandled error","id":"b534ac23-e89f-441e-814f-c4cf3d9e9fe5","path":"/api/push/config","error":"Cannot read properties of undefined (reading 'generateVAPIDKeys')","stack":"TypeError: Cannot read properties of undefined (reading 'generateVAPIDKeys')\n    at build (file:///home/runner/work/Enoclave/Enoclave/server/src/utils/pushConfig.js:79:42)\n    at async startPushNotifier (file:///home/runner/work/Enoclave/Enoclave/server/src/jobs/pushNotifier.js:25:17)"}
{"time":"2026-12-06T14:29:05.074Z","level":"error","msg":"request","id":"b534ac23-e89f-441e-814f-c4cf3d9e9fe5","method":"GET","path":"/api/push/config","status":500,"ms":4,"user":"33339778-3426-4dd2-8464-c66c89870ba3"}
{"time":"2026-12-06T14:29:26.906Z","level":"warn","msg":"request","id":"3ff1802a-2b5d-4df1-9cef-9692db363ce5","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:29:26.936Z","level":"warn","msg":"request","id":"55e4f95f-e0b6-48ca-8b29-5ad0e781d8e6","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:29:26.937Z","level":"warn","msg":"request","id":"e6a0f0f2-ee38-43b9-9e6e-6b43887ad8c5","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:29:50.896Z","level":"warn","msg":"request","id":"73b4683d-3c82-41e7-8504-5951ff2054a5","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:29:50.929Z","level":"warn","msg":"request","id":"8b477cb1-cdba-48a6-a0f7-a3a468b4b16d","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:29:57.966Z","level":"warn","msg":"request","id":"017bbaee-79db-4333-a062-c4cb3841be01","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:29:58.904Z","level":"error","msg":"unhandled error","id":"a6c7fb02-70bf-4431-87f6-3be4f404e0f4","path":"/api/push/config","error":"Cannot read properties of undefined (reading 'generateVAPIDKeys')","stack":"TypeError: Cannot read properties of undefined (reading 'generateVAPIDKeys')\n    at build (file:///home/runner/work/Enoclave/Enoclave/server/src/utils/pushConfig.js:79:42)\n    at async startPushNotifier (file:///home/runner/work/Enoclave/Enoclave/server/src/jobs/pushNotifier.js:25:17)"}
{"time":"2026-12-06T14:29:58.905Z","level":"error","msg":"request","id":"a6c7fb02-70bf-4431-87f6-3be4f404e0f4","method":"GET","path":"/api/push/config","status":500,"ms":4,"user":"7f17e370-b7ef-4b31-8650-558b770ef42e"}

Problems found. Share this RECAP (screenshots are in client/e2e/artifacts, the full output in client/e2e/last-run.log).
```
