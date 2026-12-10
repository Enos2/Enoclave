# e2e-production-build

- commit: 441143429ab6cae82c3c14cd7a4f53b61ce4fb4f (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/48504790821
- time: 2026-12-10T08:33:45Z

```
Install the server dependencies: success
Install the client dependencies: success
Install the browser: success
App icons: success
Run the browser tests (production-build): failure

================ E2E RECAP ================
PASS  auth         9 passed
FAIL  direct       13 passed, 2 failed
FAIL  group        12 passed, 1 failed
FAIL  files        6 passed, 2 failed
PASS  account      11 passed
PASS  requests     7 passed
PASS  moderation   11 passed
PASS  calls        6 passed
PASS  pwa          5 passed

Failures:
  [direct] Bob reacts with a thumbs-up and Alice sees it live
      the reaction is stored on the server but Alice did not get the live update
      alice: http://localhost:5173/#/chat/058fe529-aab3-469e-a59a-4c60405a0049
        page text: Skip to the conversation E2 @e2e_alice_21411 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bob_21411 E2 @e2e_bob_21411 End-to-end encrypted 🔒 Security ⋯ hello-21411 08:28 AM✓✓ 👍 1 ⋯ reply-21411 08:28 AM ⋯ 📎 🎤 🕒 📞 📹 Normal message Disappears after 1 hour Disappears after 24 hours Burns 10 s after it is read Burns 1 min after it is read Send
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_alice_21411","connection":"online","chat":"058fe529","conversations":["e2e_bob_21411"],"messages":{"058fe529":2},"reactions":1,"requests":[],"groups":[],"polls":{},"call":"idle","eventsSeen":{"presence:snapshot":1}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
      bob: http://localhost:5173/#/chat/f1c27fab-d732-4f2d-a379-4d06deabf746
        page text: Skip to the conversation E2 @e2e_bob_21411 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_alice_21411 E2 @e2e_alice_21411 End-to-end encrypted 🔒 Security ⋯ hello-21411 08:28 AM 👍 1 ⋯ reply-21411 08:28 AM✓✓ ⋯ 📎 🎤 🕒 📞 📹 Normal message Disappears after 1 hour Disappears after 24 hours Burns 10 s after it is read Burns 1 min after it is read Send
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_bob_21411","connection":"online","chat":"f1c27fab","conversations":["e2e_alice_21411"],"messages":{"f1c27fab":2},"reactions":1,"requests":[],"groups":[],"polls":{},"call":"idle","eventsSeen":{"presence:snapshot":1,"message:new":2,"message:delivered":1,"receipt:read":1,"reaction:update":1}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
  [direct] Alice pins a message and the pinned bar shows for both
      locator.waitFor: Timeout 20000ms exceeded. Call log: - waiting for locator('.pins-bar') to be visible
      alice: http://localhost:5173/#/chat/058fe529-aab3-469e-a59a-4c60405a0049
        page text: Skip to the conversation E2 @e2e_alice_21411 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bob_21411 E2 @e2e_bob_21411 End-to-end encrypted 🔒 Security ⋯ 📌 hello-21411 1 pinned ▾ hello-21411 08:28 AM✓✓ �
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
      bob: http://localhost:5173/#/chat/f1c27fab-d732-4f2d-a379-4d06deabf746
        page text: Skip to the conversation E2 @e2e_bob_21411 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_alice_21411 E2 @e2e_alice_21411 End-to-end encrypted 🔒 Security ⋯ e2e_alice_21411: fixed-21411 hello-21411 08:28 A
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
  [group] announcement-only locks Carol's message box and can be turned off again
      locator.check: Clicking the checkbox did not change its state Call log: - waiting for getByLabel('Announcement-only') - locator resolved to <input type="checkbox"/> - attempting click action - waiting for element to be visible, enabled and stable - element is visible, enabled and stable - scrolling into view if needed - done scrolling - performing click action - click action done - waiting for scheduled navigations to finish - navigations have finished
      alice: http://localhost:5173/#/group/3ef8478a-f8b9-4abb-93a6-1ec7df6c649b
        page text: Skip to the conversation E2 @e2e_alice_82703 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ TE Team-82703 No chats yet. Search for a username above. TE Team-82703 3 members ℹ️ Info Rename MEMBERS (3) E2 @e2e_alice_82703 (you) admin E2 @e2e_bob_82703 member Make admin Remove E2 @e2e_carol_82703 member Make admin Remove ADD A MEMBER INVITE LINKS Valid for 1 hour Valid for 1 day
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_alice_82703","connection":"online","conversations":[],"messages":{},"reactions":0,"requests":[],"groups":["Team-82703"],"polls":{"3ef8478a":1},"call":"idle","eventsSeen":{"presence:snapshot":1,"group:updated":3,"group:message":3,"poll:new":1,"poll:updated":1}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
      bob: http://localhost:5173/#/group/3ef8478a-f8b9-4abb-93a6-1ec7df6c649b
        page text: Skip to the conversation E2 @e2e_bob_82703 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ TE Team-82703 No chats yet. Search for a username above. TE Team-82703 3 members · announcements ℹ️ Info 📊 Polls 1 open · 1 total ▴ Lunch-82703? Open · 1 vote ✓ Yes 1 · 100% No 0 · 0% e2e_alice_82703: g3-82703 Only admins can post in this group. @e2e_alice_82703 g1-82703 08:29 AM ⋯ g2-8
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_bob_82703","connection":"online","conversations":[],"messages":{},"reactions":0,"requests":[],"groups":["Team-82703"],"polls":{"3ef8478a":1},"call":"idle","eventsSeen":{"presence:snapshot":1,"group:updated":3,"group:message":3,"poll:new":1,"poll:updated":1}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
      carol: http://localhost:5173/#/group/3ef8478a-f8b9-4abb-93a6-1ec7df6c649b
        page text: Skip to the conversation E2 @e2e_carol_82703 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ TE Team-82703 No chats yet. Search for a username above. TE Team-82703 3 members · announcements ℹ️ Info 📊 Polls 1 open · 1 total ▾ e2e_alice_82703: g3-82703 Only admins can post in this group. @e2e_alice_82703 g3-82703 08:29 AM ⋯ 📎 🎤 📊 Normal message Disappears after 1 hour Disapp
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_carol_82703","connection":"online","conversations":[],"messages":{},"reactions":0,"requests":[],"groups":["Team-82703"],"polls":{"3ef8478a":1},"call":"idle","eventsSeen":{"presence:snapshot":1,"group:updated":2,"group:message":1,"poll:new":1,"poll:updated":1}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
  [files] Alice schedules a message 90 seconds ahead
      locator.waitFor: Timeout 20000ms exceeded. Call log: - waiting for getByText(/Scheduled for/).first() to be visible
      alice: http://localhost:5173/#/chat/39fdcc3a-22bb-4603-9010-4294d7ce03c3
        page text: Skip to the conversation E2 @e2e_alice_98103 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bob_98103 E2 @e2e_bob_98103 End-to-end encrypted 🔒 Security ⋯ Choose a time at least a minute from now. opener-98103 08:29 AM✓✓ ⋯ 📎 notes-98103.txt 31 B Download 08:29 AM✓✓ ⋯ 🎤 Voice message · 0:03 ▶ Play 08:29 AM✓✓ ⋯ 📎 🎤 🕒 Send this message later It is enc
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_alice_98103","connection":"online","chat":"39fdcc3a","conversations":["e2e_bob_98103"],"messages":{"39fdcc3a":3},"reactions":0,"requests":[],"groups":[],"polls":{},"call":"idle","eventsSeen":{"presence:snapshot":1,"message:new":3,"message:delivered":5,"receipt:read":2}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
      bob: http://localhost:5173/#/chat/9c8e8920-eff1-4bca-857d-938a106bb126
        page text: Skip to the conversation E2 @e2e_bob_98103 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_alice_98103 E2 @e2e_alice_98103 End-to-end encrypted 🔒 Security ⋯ e2e_alice_98103: 🎤 Voice message (0:03) opener-98103 08:29 AM ⋯ 📎 notes-98103.txt 31 B Download 08:29 AM ⋯ 🎤 Voice message · 0:03 08:29 AM ⋯ 📎 🎤 🕒 📞 📹 Normal message Disappears after 1 hour 
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_bob_98103","connection":"online","chat":"9c8e8920","conversations":["e2e_alice_98103"],"messages":{"9c8e8920":3},"reactions":0,"requests":[],"groups":[],"polls":{},"call":"idle","eventsSeen":{"presence:snapshot":1,"message:new":3,"typing:update":3}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
  [files] the server delivers it to Bob at that time
      locator.waitFor: Timeout 200000ms exceeded. Call log: - waiting for locator('.messages .bubble').filter({ hasText: 'later-98103' }).first() to be visible
      alice: http://localhost:5173/#/chat/39fdcc3a-22bb-4603-9010-4294d7ce03c3
        page text: Skip to the conversation E2 @e2e_alice_98103 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bob_98103 E2 @e2e_bob_98103 End-to-end encrypted 🔒 Security ⋯ Choose a time at least a minute from now. opener-9
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
      bob: http://localhost:5173/#/chat/9c8e8920-eff1-4bca-857d-938a106bb126
        page text: Skip to the conversation E2 @e2e_bob_98103 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_alice_98103 E2 @e2e_alice_98103 End-to-end encrypted 🔒 Security ⋯ e2e_alice_98103: 🎤 Voice message (0:03) opener-
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)

API warnings and errors during the run:
[jobs] started startScheduledDelivery
{"time":"2026-12-10T08:28:11.521Z","level":"warn","msg":"request","id":"168dbdd8-20e4-4301-8b86-5a6dfaff0aab","method":"GET","path":"/api/auth/me","status":401,"ms":6}
{"time":"2026-12-10T08:28:12.267Z","level":"warn","msg":"request","id":"f287288d-94da-49f4-9c99-b7f7b6986ce2","method":"POST","path":"/api/auth/login","status":401,"ms":209}
{"time":"2026-12-10T08:28:12.810Z","level":"warn","msg":"request","id":"acf287ac-69eb-4019-9dda-fc6751e33afe","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:28:14.195Z","level":"warn","msg":"request","id":"e90ead8c-d8cf-4b5d-a30a-1556cde4f6d5","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:28:14.207Z","level":"warn","msg":"request","id":"7c4fb1f7-5e7c-4b4b-9b35-f503fe4155ce","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:29:02.496Z","level":"warn","msg":"request","id":"32eadd08-a77f-47ac-9021-dfd9170f1e21","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:29:02.511Z","level":"warn","msg":"request","id":"a6bab95c-39df-4a13-8562-8b8437eb52f2","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:29:02.514Z","level":"warn","msg":"request","id":"c345a4da-5104-4981-8749-0aacb485bbfe","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:29:06.122Z","level":"warn","msg":"request","id":"6ad60082-e74e-444a-a70e-7335ceef4133","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:29:06.127Z","level":"warn","msg":"request","id":"b221c928-11c4-45c8-9bf7-0698de98fb5e","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:32:51.138Z","level":"warn","msg":"request","id":"fe38c372-caa8-4316-8866-b6243eba1d95","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:32:53.906Z","level":"warn","msg":"request","id":"b37b2227-af9f-4379-9dc6-08257e0fa81a","method":"POST","path":"/api/auth/login","status":401,"ms":209}
{"time":"2026-12-10T08:32:54.604Z","level":"warn","msg":"request","id":"042f1ea9-86ae-4f6c-9142-93b23fdbf3e1","method":"POST","path":"/api/auth/login","status":401,"ms":208}
{"time":"2026-12-10T08:32:54.924Z","level":"warn","msg":"request","id":"6b436294-b281-4ceb-b8f2-9797fc6159ef","method":"POST","path":"/api/auth/login","status":401,"ms":211}
{"time":"2026-12-10T08:32:56.205Z","level":"warn","msg":"request","id":"1fa7d551-2c1f-40d9-a1e2-000aedfc22b5","method":"POST","path":"/api/auth/login","status":401,"ms":210}
{"time":"2026-12-10T08:32:56.425Z","level":"warn","msg":"request","id":"a6818ab8-c3b9-4a64-bbef-48a3504f804f","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:32:56.427Z","level":"warn","msg":"request","id":"67ac4ae5-214c-42b9-9ae3-a297fc0d39d3","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:32:58.696Z","level":"warn","msg":"request","id":"09b8939c-e5a3-4922-a0ac-fb94ffe724a6","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:32:58.717Z","level":"warn","msg":"request","id":"751dc619-2777-40d3-9263-a8f5eec2a398","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:32:58.732Z","level":"warn","msg":"request","id":"0f682171-afab-477a-8710-32bfc0adc5a6","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:33:02.988Z","level":"warn","msg":"request","id":"74d87e1e-12d2-4169-8452-adf045812e77","method":"GET","path":"/api/auth/me","status":401,"ms":2}
{"time":"2026-12-10T08:33:03.509Z","level":"warn","msg":"request","id":"5b389659-8b20-44a7-90a7-273e64abb639","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:33:03.528Z","level":"warn","msg":"request","id":"0e32aa62-45b6-41af-95fe-661e56755e15","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:33:10.302Z","level":"warn","msg":"request","id":"0d8eb5f4-0a79-4bf6-b81f-0f651c87b0fe","method":"GET","path":"/api/auth/me","status":401,"ms":1}

Problems found. Share this RECAP (screenshots are in client/e2e/artifacts, the full output in client/e2e/last-run.log).
```
