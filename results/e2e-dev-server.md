# e2e-dev-server

- commit: 441143429ab6cae82c3c14cd7a4f53b61ce4fb4f (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/48504790821
- time: 2026-12-10T08:33:45Z

```
Install the server dependencies: success
Install the client dependencies: success
Install the browser: success
App icons: success
Run the browser tests (dev-server): failure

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
      alice: http://localhost:5173/#/chat/81484d78-f9ba-4cb9-bb78-3b5188f6fbdf
        page text: Skip to the conversation E2 @e2e_alice_61042 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bob_61042 E2 @e2e_bob_61042 End-to-end encrypted 🔒 Security ⋯ hello-61042 08:28 AM✓✓ 👍 1 ⋯ reply-61042 08:28 AM ⋯ 📎 🎤 🕒 📞 📹 Normal message Disappears after 1 hour Disappears after 24 hours Burns 10 s after it is read Burns 1 min after it is read Send
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_alice_61042","connection":"online","chat":"81484d78","conversations":["e2e_bob_61042"],"messages":{"81484d78":2},"reactions":1,"requests":[],"groups":[],"polls":{},"call":"idle","eventsSeen":{"presence:snapshot":1}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
      bob: http://localhost:5173/#/chat/a21150f0-93fb-409e-ae72-afcd2374db47
        page text: Skip to the conversation E2 @e2e_bob_61042 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_alice_61042 E2 @e2e_alice_61042 End-to-end encrypted 🔒 Security ⋯ hello-61042 08:28 AM 👍 1 ⋯ reply-61042 08:28 AM✓✓ ⋯ 📎 🎤 🕒 📞 📹 Normal message Disappears after 1 hour Disappears after 24 hours Burns 10 s after it is read Burns 1 min after it is read Send
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_bob_61042","connection":"online","chat":"a21150f0","conversations":["e2e_alice_61042"],"messages":{"a21150f0":2},"reactions":1,"requests":[],"groups":[],"polls":{},"call":"idle","eventsSeen":{"presence:snapshot":1,"message:new":2,"message:delivered":1,"receipt:read":1,"reaction:update":1}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
  [direct] Alice pins a message and the pinned bar shows for both
      locator.waitFor: Timeout 20000ms exceeded. Call log: - waiting for locator('.pins-bar') to be visible
      alice: http://localhost:5173/#/chat/81484d78-f9ba-4cb9-bb78-3b5188f6fbdf
        page text: Skip to the conversation E2 @e2e_alice_61042 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bob_61042 E2 @e2e_bob_61042 End-to-end encrypted 🔒 Security ⋯ 📌 hello-61042 1 pinned ▾ hello-61042 08:28 AM✓✓ �
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
      bob: http://localhost:5173/#/chat/a21150f0-93fb-409e-ae72-afcd2374db47
        page text: Skip to the conversation E2 @e2e_bob_61042 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_alice_61042 E2 @e2e_alice_61042 End-to-end encrypted 🔒 Security ⋯ e2e_alice_61042: fixed-61042 hello-61042 08:28 A
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
  [group] announcement-only locks Carol's message box and can be turned off again
      locator.check: Clicking the checkbox did not change its state Call log: - waiting for getByLabel('Announcement-only') - locator resolved to <input type="checkbox"/> - attempting click action - waiting for element to be visible, enabled and stable - element is visible, enabled and stable - scrolling into view if needed - done scrolling - performing click action - click action done - waiting for scheduled navigations to finish - navigations have finished
      alice: http://localhost:5173/#/group/9a6d8805-a5e5-4184-8591-b63a392f9f19
        page text: Skip to the conversation E2 @e2e_alice_41877 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ TE Team-41877 No chats yet. Search for a username above. TE Team-41877 3 members ℹ️ Info Rename MEMBERS (3) E2 @e2e_alice_41877 (you) admin E2 @e2e_bob_41877 member Make admin Remove E2 @e2e_carol_41877 member Make admin Remove ADD A MEMBER INVITE LINKS Valid for 1 hour Valid for 1 day
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_alice_41877","connection":"online","conversations":[],"messages":{},"reactions":0,"requests":[],"groups":["Team-41877"],"polls":{"9a6d8805":1},"call":"idle","eventsSeen":{"presence:snapshot":1,"group:updated":3,"group:message":3,"poll:new":1,"poll:updated":1}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
      bob: http://localhost:5173/#/group/9a6d8805-a5e5-4184-8591-b63a392f9f19
        page text: Skip to the conversation E2 @e2e_bob_41877 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ TE Team-41877 No chats yet. Search for a username above. TE Team-41877 3 members · announcements ℹ️ Info 📊 Polls 1 open · 1 total ▴ Lunch-41877? Open · 1 vote ✓ Yes 1 · 100% No 0 · 0% e2e_alice_41877: g3-41877 Only admins can post in this group. @e2e_alice_41877 g1-41877 08:29 AM ⋯ g2-4
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_bob_41877","connection":"online","conversations":[],"messages":{},"reactions":0,"requests":[],"groups":["Team-41877"],"polls":{"9a6d8805":1},"call":"idle","eventsSeen":{"presence:snapshot":1,"group:updated":3,"group:message":3,"poll:new":1,"poll:updated":1}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
      carol: http://localhost:5173/#/group/9a6d8805-a5e5-4184-8591-b63a392f9f19
        page text: Skip to the conversation E2 @e2e_carol_41877 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ TE Team-41877 No chats yet. Search for a username above. TE Team-41877 3 members · announcements ℹ️ Info 📊 Polls 1 open · 1 total ▾ e2e_alice_41877: g3-41877 Only admins can post in this group. @e2e_alice_41877 g3-41877 08:29 AM ⋯ 📎 🎤 📊 Normal message Disappears after 1 hour Disapp
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_carol_41877","connection":"online","conversations":[],"messages":{},"reactions":0,"requests":[],"groups":["Team-41877"],"polls":{"9a6d8805":1},"call":"idle","eventsSeen":{"presence:snapshot":1,"group:updated":2,"group:message":1,"poll:new":1,"poll:updated":1}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
  [files] Alice schedules a message 90 seconds ahead
      locator.waitFor: Timeout 20000ms exceeded. Call log: - waiting for getByText(/Scheduled for/).first() to be visible
      alice: http://localhost:5173/#/chat/fc58b341-19ed-4cf6-85b7-a977f0c83497
        page text: Skip to the conversation E2 @e2e_alice_54532 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bob_54532 E2 @e2e_bob_54532 End-to-end encrypted 🔒 Security ⋯ Choose a time at least a minute from now. opener-54532 08:29 AM✓✓ ⋯ 📎 notes-54532.txt 31 B Download 08:29 AM✓✓ ⋯ 🎤 Voice message · 0:03 ▶ Play 08:29 AM✓✓ ⋯ 📎 🎤 🕒 Send this message later It is enc
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_alice_54532","connection":"online","chat":"fc58b341","conversations":["e2e_bob_54532"],"messages":{"fc58b341":3},"reactions":0,"requests":[],"groups":[],"polls":{},"call":"idle","eventsSeen":{"presence:snapshot":1,"message:new":3,"message:delivered":7,"receipt:read":3}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
      bob: http://localhost:5173/#/chat/af36565e-5ab2-4608-bccb-355b8c4b98a2
        page text: Skip to the conversation E2 @e2e_bob_54532 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_alice_54532 E2 @e2e_alice_54532 End-to-end encrypted 🔒 Security ⋯ e2e_alice_54532: 🎤 Voice message (0:03) opener-54532 08:29 AM ⋯ 📎 notes-54532.txt 31 B Download 08:29 AM ⋯ 🎤 Voice message · 0:03 08:29 AM ⋯ 📎 🎤 🕒 📞 📹 Normal message Disappears after 1 hour 
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
        state: {"phase":"ready","me":"e2e_bob_54532","connection":"online","chat":"af36565e","conversations":["e2e_alice_54532"],"messages":{"af36565e":3},"reactions":0,"requests":[],"groups":[],"polls":{},"call":"idle","eventsSeen":{"presence:snapshot":1,"message:new":3,"typing:update":3}}
        API /api/privacy: 200 {"privacy":{"whoCanMessage":"everyone","discoverable":true}}
        API /api/requests: 200 {"requests":[]}
  [files] the server delivers it to Bob at that time
      locator.waitFor: Timeout 200000ms exceeded. Call log: - waiting for locator('.messages .bubble').filter({ hasText: 'later-54532' }).first() to be visible
      alice: http://localhost:5173/#/chat/fc58b341-19ed-4cf6-85b7-a977f0c83497
        page text: Skip to the conversation E2 @e2e_alice_54532 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_bob_54532 E2 @e2e_bob_54532 End-to-end encrypted 🔒 Security ⋯ Choose a time at least a minute from now. opener-5
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)
      bob: http://localhost:5173/#/chat/af36565e-5ab2-4608-bccb-355b8c4b98a2
        page text: Skip to the conversation E2 @e2e_bob_54532 online ⋯ Chats Contacts Starred Scheduled Security Settings GROUPS ＋ No groups yet. E2 @e2e_alice_54532 E2 @e2e_alice_54532 End-to-end encrypted 🔒 Security ⋯ e2e_alice_54532: 🎤 Voice message (0:03) opener-
        console.error: Failed to load resource: the server responded with a status of 401 (Unauthorized)

API warnings and errors during the run:
[jobs] started startScheduledDelivery
{"time":"2026-12-10T08:28:17.962Z","level":"warn","msg":"request","id":"780b48c1-4efd-4548-b432-86f166e30607","method":"GET","path":"/api/auth/me","status":401,"ms":8}
{"time":"2026-12-10T08:28:19.295Z","level":"warn","msg":"request","id":"809a1515-98cf-4a7d-9e20-c3c239dd5f29","method":"POST","path":"/api/auth/login","status":401,"ms":303}
{"time":"2026-12-10T08:28:21.186Z","level":"warn","msg":"request","id":"c16c8bad-3b8a-4f78-b0af-04c76732e558","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:28:23.676Z","level":"warn","msg":"request","id":"90f02190-de65-456d-b927-9aaf88fef631","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:28:23.683Z","level":"warn","msg":"request","id":"3b0514b3-fd68-480d-a63d-7b89e4a90cac","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:29:13.084Z","level":"warn","msg":"request","id":"c28c86d2-7255-4cef-b161-4e129778785a","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:29:13.109Z","level":"warn","msg":"request","id":"d89f49d1-a7f2-4fa4-b0d9-dabeeb5b150f","method":"GET","path":"/api/auth/me","status":401,"ms":2}
{"time":"2026-12-10T08:29:13.128Z","level":"warn","msg":"request","id":"d7d2894f-9c1e-4ef5-bc0b-18130c7cbb64","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:29:18.175Z","level":"warn","msg":"request","id":"17fa8653-bc6e-4868-bd10-72cbd757c7fc","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:29:18.176Z","level":"warn","msg":"request","id":"e0446758-33d6-425d-9be3-c93d164d02ed","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:33:03.731Z","level":"warn","msg":"request","id":"ffdc97b8-6516-401c-b64e-2028c97a4d43","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:33:08.584Z","level":"warn","msg":"request","id":"37e92d36-94a7-4cac-95a3-565b31f8e13c","method":"POST","path":"/api/auth/login","status":401,"ms":304}
{"time":"2026-12-10T08:33:10.310Z","level":"warn","msg":"request","id":"22de6afa-e82e-4030-8fa1-8eb1d622375f","method":"POST","path":"/api/auth/login","status":401,"ms":299}
{"time":"2026-12-10T08:33:11.145Z","level":"warn","msg":"request","id":"4c5cc7f6-8b0b-4bbc-b7d7-0b5bcadf00b8","method":"POST","path":"/api/auth/login","status":401,"ms":300}
{"time":"2026-12-10T08:33:14.097Z","level":"warn","msg":"request","id":"30e9863c-cc64-4cbd-b89b-d578e02b5031","method":"POST","path":"/api/auth/login","status":401,"ms":300}
{"time":"2026-12-10T08:33:15.169Z","level":"warn","msg":"request","id":"edc5f325-bff7-45ba-9257-37e8c243264e","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:33:15.170Z","level":"warn","msg":"request","id":"33c5393f-3dfa-408f-b443-12d6dba686d1","method":"GET","path":"/api/auth/me","status":401,"ms":0}
{"time":"2026-12-10T08:33:18.243Z","level":"warn","msg":"request","id":"09dccdbc-57da-4beb-8db0-7bea7d0bd004","method":"GET","path":"/api/auth/me","status":401,"ms":2}
{"time":"2026-12-10T08:33:18.288Z","level":"warn","msg":"request","id":"1d9d85f9-296b-4b6d-864a-766a4dd5f7a0","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:33:18.302Z","level":"warn","msg":"request","id":"066b5305-30c1-4f53-bc3a-a7affab36ab2","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:33:23.709Z","level":"warn","msg":"request","id":"69148737-2608-4052-ac8f-58f7bb68381b","method":"GET","path":"/api/auth/me","status":401,"ms":2}
{"time":"2026-12-10T08:33:25.232Z","level":"warn","msg":"request","id":"acd9ba1b-276b-4b2b-85de-2da2c9069a32","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:33:25.244Z","level":"warn","msg":"request","id":"803577d1-650c-499b-a783-0b24ad2f6ec1","method":"GET","path":"/api/auth/me","status":401,"ms":1}
{"time":"2026-12-10T08:33:32.488Z","level":"warn","msg":"request","id":"7f8755ed-4fed-47ae-b136-6bcba9d80856","method":"GET","path":"/api/auth/me","status":401,"ms":1}

Problems found. Share this RECAP (screenshots are in client/e2e/artifacts, the full output in client/e2e/last-run.log).
```
