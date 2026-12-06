# e2e-production-build

- commit: 13713dc3bad1ace59a403e94177d7a7d76585fd4 (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/47660832459
- time: 2026-12-06T14:30:17Z

```
Install the server dependencies: success
Install the client dependencies: success
Install the browser: success
App icons: success
Run the browser tests (production-build): failure

================ E2E RECAP ================
PASS  auth         9 passed
FAIL  direct       7 passed, 1 failed, 7 skipped
FAIL  group        8 passed, 1 failed, 3 skipped
FAIL  files        6 passed, 1 failed, 1 skipped
FAIL  account      5 passed, 1 failed, 5 skipped
FAIL  requests     3 passed, 1 failed, 3 skipped
FAIL  moderation   8 passed, 1 failed, 2 skipped
PASS  calls        6 passed
PASS  pwa          5 passed

Failures:
  [direct] Bob reacts with a thumbs-up and Alice sees it
      locator.waitFor: Timeout 20000ms exceeded. Call log: - waiting for locator('.messages .msg').filter({ hasText: 'hello-28470' }).first().locator('.chip') to be visible
      alice: http://localhost:5173/#/chat/70baa3c0-4425-43a4-aa45-ef2deb2d27e6
        page text: Skip to the conversation E2 @e2e_alice_28470 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bob_28470 E2 @e2e_bob_28470 End-to-end encrypted 🔒 Security ⋯ e2e_bob_28470: reply-28470 hello-28470 02:26 PM✓✓ ⋯ reply-28470 02:26 PM ⋯ 📎 🎤 🕒 📞 📹 Normal message Disappears after 1 hour Disappears after 24 hours Burns 10 s after it is read Burns 1 min after
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
      bob: http://localhost:5173/#/chat/a9cc6778-25e0-40ee-a1b7-c919daf2f909
        page text: Skip to the conversation E2 @e2e_bob_28470 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_alice_28470 E2 @e2e_alice_28470 End-to-end encrypted 🔒 Security ⋯ hello-28470 02:26 PM 👍 1 ⋯ reply-28470 02:26 PM✓✓ ⋯ 📎 🎤 🕒 📞 📹 Normal message Disappears after 1 hour Disappears after 24 hours Burns 10 s after it is read Burns 1 min after it is read Send
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
  [group] Bob votes and the live count updates for Alice
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for locator('.polls-bar .pins-head')
      alice: http://localhost:5173/?#/group/af291d25-27ce-4d75-b86e-5874062d615f
        page text: Skip to the conversation E2 @e2e_alice_41507 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ TE Team-41507 No chats yet. Search for a username above. TE Team-41507 3 members ℹ️ Info g1-41507 02:27 PM✓ ⋯ @e2e_bob_41507 g2-41507 02:27 PM ⋯ g3-41507 02:27 PM✓ ⋯ 📎 🎤 📊 Normal message Disappears after 1 hour Disappears after 24 hours Send
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
      bob: http://localhost:5173/#/group/af291d25-27ce-4d75-b86e-5874062d615f
        page text: Skip to the conversation E2 @e2e_bob_41507 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ TE Team-41507 No chats yet. Search for a username above. TE Team-41507 3 members ℹ️ Info e2e_alice_41507: g3-41507 @e2e_alice_41507 g1-41507 02:27 PM ⋯ g2-41507 02:27 PM✓ ⋯ @e2e_alice_41507 g3-41507 02:27 PM ⋯ 📎 🎤 📊 Normal message Disappears after 1 hour Disappears after 24 hours Send
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
      carol: http://localhost:5173/#/group/af291d25-27ce-4d75-b86e-5874062d615f
        page text: Skip to the conversation E2 @e2e_carol_41507 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ TE Team-41507 No chats yet. Search for a username above. TE Team-41507 3 members ℹ️ Info e2e_alice_41507: g3-41507 @e2e_alice_41507 g3-41507 02:27 PM ⋯ 📎 🎤 📊 Normal message Disappears after 1 hour Disappears after 24 hours Send
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
  [files] Alice schedules a message 90 seconds ahead
      locator.waitFor: Timeout 20000ms exceeded. Call log: - waiting for getByText(/Scheduled for/).first() to be visible
      alice: http://localhost:5173/?#/chat/18a2b978-9ca8-49d2-9982-525309df915f
        page text: Skip to the conversation E2 @e2e_alice_10425 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bob_10425 E2 @e2e_bob_10425 End-to-end encrypted 🔒 Security ⋯ opener-10425 02:27 PM✓✓ ⋯ 📎 notes-10425.txt 31 B Download 02:27 PM✓✓ ⋯ 🎤 Voice message · 0:03 ▶ Play 02:27 PM✓✓ ⋯ 📎 🎤 🕒 📞 📹 Normal message Disappears after 1 hour Disappears after 24 hours Burn
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
      bob: http://localhost:5173/#/chat/5e1be0fd-3aaa-40e1-a33b-82c04c852aa2
        page text: Skip to the conversation E2 @e2e_bob_10425 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_alice_10425 E2 @e2e_alice_10425 End-to-end encrypted 🔒 Security ⋯ e2e_alice_10425: 🎤 Voice message (0:03) opener-10425 02:27 PM ⋯ 📎 notes-10425.txt 31 B Download 02:27 PM ⋯ 🎤 Voice message · 0:03 02:27 PM ⋯ 📎 🎤 🕒 📞 📹 Normal message Disappears after 1 hour 
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
  [account] the username can be changed
      locator.waitFor: Timeout 20000ms exceeded. Call log: - waiting for locator('section.card-section').filter({ has: getByRole('heading', { name: 'Username', exact: true }) }).getByText(/Your username is now @e2e_alice_83026_b/) to be visible
      alice: http://localhost:5173/#/security
        page text: Skip to the conversation E2 @e2e_alice_83026_b online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. No chats yet. Search for a username above. Security Security checkup 85 / 100 good ⚠ Two-factor authentication is off Turn it on so a stolen passphrase is not enough to sign in. ✓ Signed-in devices 1 device(s) signed in. ✓ Failed logins No unusual failed login activity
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
        page text: Skip to the conversation E2 @e2e_bob_65204 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_carol_65204 1 Settings Activity These work both ways: if you turn one off you also stop seeing it from other people. Show when I am online Only mutual contacts can see it. Typing indicators Delivery and read receipts Turning this off deletes the read marks the serv
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        http: 500 GET /api/push/config
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
      carol: http://localhost:5173/#/chat/8a9c2fba-425c-40b6-ae61-60e3e611ceb3
        page text: Skip to the conversation E2 @e2e_carol_65204 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bob_65204 E2 @e2e_bob_65204 End-to-end encrypted 🔒 Security ⋯ stranger-65204 02:28 PM✓ ⋯ 📎 🎤 🕒 📞 📹 Normal message Disappears after 1 hour Disappears after 24 hours Burns 10 s after it is read Burns 1 min after it is read Send
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
  [moderation] the moderator suspends Bad and Bad is signed out live
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for locator('.report-row').filter({ hasText: '@e2e_bad_97894' }).first()
      mod: http://localhost:5173/#/admin
        page text: Skip to the conversation E2 @e2e_mod_97894 online ⋯ Chats Contacts Starred Scheduled Security Settings Admin GROUPS ＋ No groups yet. No chats yet. Search for a username above. Admin console Overview Reports Users Audit trail Reports Open Actioned Dismissed All Flagged only Refresh No reports match.
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
      rep: http://localhost:5173/#/chat/73ee0212-e844-4d44-ba93-57ce4476f16b
        page text: Skip to the conversation E2 @e2e_rep_97894 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bad_97894 E2 @e2e_bad_97894 End-to-end encrypted 🔒 Security ⋯ rude-97894 02:28 PM ⋯ 📎 🎤 🕒 📞 📹 Normal message Disappears after 1 hour Disappears after 24 hours Burns 10 s after it is read Burns 1 min after it is read Send
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
      bad: http://localhost:5173/#/chat/da6d9eb0-cf00-4a05-ba75-83e6b6981b99
        page text: Skip to the conversation E2 @e2e_bad_97894 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_rep_97894 E2 @e2e_rep_97894 End-to-end encrypted 🔒 Security ⋯ rude-97894 02:28 PM✓✓ ⋯ 📎 🎤 🕒 📞 📹 Normal message Disappears after 1 hour Disappears after 24 hours Burns 10 s after it is read Burns 1 min after it is read Send
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)

API warnings and errors during the run:
{"time":"2026-12-06T14:26:55.837Z","level":"warn","msg":"request","id":"94e73ab0-2145-4236-b53e-b8b0b7513d7e","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:27:18.092Z","level":"warn","msg":"request","id":"3997e5d5-3920-4840-920a-ef4475641ef2","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:27:18.115Z","level":"warn","msg":"request","id":"5626d684-877a-4165-b1af-7410abf8670a","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:27:18.125Z","level":"warn","msg":"request","id":"2bc523e7-2680-479d-8db3-f802f2b2a739","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:27:41.481Z","level":"warn","msg":"request","id":"9b003c4d-9933-4390-a90e-82dabb2286ad","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:27:41.486Z","level":"warn","msg":"request","id":"8694197b-b534-4c61-bc31-e480dda44b42","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:28:06.492Z","level":"warn","msg":"request","id":"0ae23cd0-a001-4af2-99ed-433446cd141b","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:28:06.892Z","level":"error","msg":"unhandled error","id":"37db3e39-22e7-4b92-adad-cf619919c02d","path":"/api/push/config","error":"Cannot read properties of undefined (reading 'generateVAPIDKeys')","stack":"TypeError: Cannot read properties of undefined (reading 'generateVAPIDKeys')\n    at build (file:///home/runner/work/Enoclave/Enoclave/server/src/utils/pushConfig.js:79:42)\n    at async startPushNotifier (file:///home/runner/work/Enoclave/Enoclave/server/src/jobs/pushNotifier.js:25:17)"}
{"time":"2026-12-06T14:28:06.892Z","level":"error","msg":"request","id":"37db3e39-22e7-4b92-adad-cf619919c02d","method":"GET","path":"/api/push/config","status":500,"ms":5,"user":"f2744b68-75d8-409d-937d-d2c4dbab17ad"}
{"time":"2026-12-06T14:28:07.038Z","level":"error","msg":"unhandled error","id":"6a50c69a-29be-4581-8678-885adf14a371","path":"/api/push/config","error":"Cannot read properties of undefined (reading 'generateVAPIDKeys')","stack":"TypeError: Cannot read properties of undefined (reading 'generateVAPIDKeys')\n    at build (file:///home/runner/work/Enoclave/Enoclave/server/src/utils/pushConfig.js:79:42)\n    at async startPushNotifier (file:///home/runner/work/Enoclave/Enoclave/server/src/jobs/pushNotifier.js:25:17)"}
{"time":"2026-12-06T14:28:07.038Z","level":"error","msg":"request","id":"6a50c69a-29be-4581-8678-885adf14a371","method":"GET","path":"/api/push/config","status":500,"ms":4,"user":"f2744b68-75d8-409d-937d-d2c4dbab17ad"}
{"time":"2026-12-06T14:28:07.136Z","level":"error","msg":"unhandled error","id":"c19e123d-f966-494f-a87d-fb98f94c8ded","path":"/api/push/config","error":"Cannot read properties of undefined (reading 'generateVAPIDKeys')","stack":"TypeError: Cannot read properties of undefined (reading 'generateVAPIDKeys')\n    at build (file:///home/runner/work/Enoclave/Enoclave/server/src/utils/pushConfig.js:79:42)\n    at async startPushNotifier (file:///home/runner/work/Enoclave/Enoclave/server/src/jobs/pushNotifier.js:25:17)"}
{"time":"2026-12-06T14:28:07.137Z","level":"error","msg":"request","id":"c19e123d-f966-494f-a87d-fb98f94c8ded","method":"GET","path":"/api/push/config","status":500,"ms":3,"user":"f2744b68-75d8-409d-937d-d2c4dbab17ad"}
{"time":"2026-12-06T14:28:28.295Z","level":"warn","msg":"request","id":"94cbd186-3c41-49e7-a588-ba8a58a32f7e","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:28:28.297Z","level":"warn","msg":"request","id":"26a568d0-3368-4702-8c2b-b82d887267b0","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:28:29.222Z","level":"error","msg":"unhandled error","id":"7feb6387-aa6c-43c7-9d17-d5b868192ee2","path":"/api/push/config","error":"Cannot read properties of undefined (reading 'generateVAPIDKeys')","stack":"TypeError: Cannot read properties of undefined (reading 'generateVAPIDKeys')\n    at build (file:///home/runner/work/Enoclave/Enoclave/server/src/utils/pushConfig.js:79:42)\n    at async startPushNotifier (file:///home/runner/work/Enoclave/Enoclave/server/src/jobs/pushNotifier.js:25:17)"}
{"time":"2026-12-06T14:28:29.222Z","level":"error","msg":"request","id":"7feb6387-aa6c-43c7-9d17-d5b868192ee2","method":"GET","path":"/api/push/config","status":500,"ms":2,"user":"8a9c2fba-425c-40b6-ae61-60e3e611ceb3"}
{"time":"2026-12-06T14:28:50.490Z","level":"warn","msg":"request","id":"55c380c8-05ac-467b-95a7-9bd7bc778b66","method":"GET","path":"/api/auth/me","status":401,"ms":3}
{"time":"2026-12-06T14:28:50.491Z","level":"warn","msg":"request","id":"75b628f1-21e7-4556-a2f9-ae5339fa2901","method":"GET","path":"/api/auth/me","status":401,"ms":0}
{"time":"2026-12-06T14:28:50.501Z","level":"warn","msg":"request","id":"8c88ec79-5b01-4039-84c5-396961ea8947","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:29:13.292Z","level":"warn","msg":"request","id":"7358538c-31ee-492f-969d-da0814aed387","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:29:13.312Z","level":"warn","msg":"request","id":"83a717f3-19fa-42de-a8c0-98286ae3062b","method":"GET","path":"/api/auth/me","status":401,"ms":4}
{"time":"2026-12-06T14:29:20.165Z","level":"warn","msg":"request","id":"2558fdd0-a394-4a06-af57-9a9135463fde","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-06T14:29:20.603Z","level":"error","msg":"unhandled error","id":"580d5299-2a09-4025-a621-2310f894f667","path":"/api/push/config","error":"Cannot read properties of undefined (reading 'generateVAPIDKeys')","stack":"TypeError: Cannot read properties of undefined (reading 'generateVAPIDKeys')\n    at build (file:///home/runner/work/Enoclave/Enoclave/server/src/utils/pushConfig.js:79:42)\n    at async startPushNotifier (file:///home/runner/work/Enoclave/Enoclave/server/src/jobs/pushNotifier.js:25:17)"}
{"time":"2026-12-06T14:29:20.603Z","level":"error","msg":"request","id":"580d5299-2a09-4025-a621-2310f894f667","method":"GET","path":"/api/push/config","status":500,"ms":2,"user":"c3577d14-6d26-4c92-a430-b21c435d15d5"}

Problems found. Share this RECAP (screenshots are in client/e2e/artifacts, the full output in client/e2e/last-run.log).
```
