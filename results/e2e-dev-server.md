# e2e-dev-server

- commit: 27cf872785150222959d9c1ec893fef2627a0396 (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/51835780284
- time: 2026-12-25T19:29:18Z

```
Install the server dependencies: success
Install the client dependencies: success
Install the browser: success
App icons: success
Run the browser tests (dev-server): failure

================ E2E RECAP ================
FAIL  auth         0 passed, 1 failed, 8 skipped
FAIL  direct       0 passed, 1 failed, 14 skipped
FAIL  group        0 passed, 1 failed, 12 skipped
FAIL  files        0 passed, 1 failed, 7 skipped
FAIL  account      0 passed, 1 failed, 10 skipped
FAIL  requests     0 passed, 1 failed, 6 skipped
FAIL  moderation   0 passed, 1 failed, 10 skipped
FAIL  calls        0 passed, 1 failed, 5 skipped
FAIL  pwa          0 passed, 1 failed, 4 skipped
FAIL  features     0 passed, 1 failed, 9 skipped
FAIL  conversation 0 passed, 1 failed, 7 skipped
FAIL  groupextras  0 passed, 1 failed, 7 skipped
FAIL  trust        0 passed, 1 failed, 5 skipped
FAIL  details      0 passed, 1 failed, 1 skipped
FAIL  shortcuts    0 passed, 1 failed, 1 skipped
FAIL  unsaved      0 passed, 1 failed, 1 skipped

Failures:
  [auth] a new person registers and reaches the app
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByRole('button', { name: 'Need an account? Create one' })
      alice: http://localhost:5173/
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
  [direct] two people register
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByRole('button', { name: 'Need an account? Create one' })
      alice: http://localhost:5173/
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
      bob: http://localhost:5173/
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
  [group] three people register
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByRole('button', { name: 'Need an account? Create one' })
      alice: http://localhost:5173/
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
      bob: http://localhost:5173/
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
      carol: http://localhost:5173/
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
  [files] two people register and start a chat
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByRole('button', { name: 'Need an account? Create one' })
      alice: http://localhost:5173/
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
      bob: http://localhost:5173/
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
  [account] a person registers
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByRole('button', { name: 'Need an account? Create one' })
      alice: http://localhost:5173/
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
  [requests] two people register
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByRole('button', { name: 'Need an account? Create one' })
      bob: http://localhost:5173/
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
      carol: http://localhost:5173/
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
  [moderation] three people register
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByRole('button', { name: 'Need an account? Create one' })
      mod: http://localhost:5173/
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
      rep: http://localhost:5173/
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
      bad: http://localhost:5173/
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
  [calls] two people register and have a chat
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByRole('button', { name: 'Need an account? Create one' })
      alice: http://localhost:5173/
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
      bob: http://localhost:5173/
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
  [pwa] a person registers
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByRole('button', { name: 'Need an account? Create one' })
      alice: http://localhost:5173/
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
  [features] three people register
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByRole('button', { name: 'Need an account? Create one' })
      alice: http://localhost:5173/
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
      bob: http://localhost:5173/
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
      carol: http://localhost:5173/
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
  [conversation] three people register
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByRole('button', { name: 'Need an account? Create one' })
      alice: http://localhost:5173/
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
      bob: http://localhost:5173/
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
      carol: http://localhost:5173/
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
  [groupextras] three people register
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByRole('button', { name: 'Need an account? Create one' })
      alice: http://localhost:5173/
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
      bob: http://localhost:5173/
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
      carol: http://localhost:5173/
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
  [trust] two people register and Alice writes to Bob
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByRole('button', { name: 'Need an account? Create one' })
      alice: http://localhost:5173/
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
      bob: http://localhost:5173/
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
  [details] two people register and Alice writes to Bob
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByRole('button', { name: 'Need an account? Create one' })
      alice: http://localhost:5173/
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
      bob: http://localhost:5173/
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
  [shortcuts] two people register and Alice writes to Bob
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByRole('button', { name: 'Need an account? Create one' })
      alice: http://localhost:5173/
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
      bob: http://localhost:5173/
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
  [unsaved] two people register and Alice opens a chat
      locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByRole('button', { name: 'Need an account? Create one' })
      alice: http://localhost:5173/
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}
      bob: http://localhost:5173/
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/98-unsaved.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/98-unsaved.jsx net::ERR_ABORTED
        http: 500 GET /src/sidebar/99-shortcuts.jsx
        console.error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
        requestfailed: GET /src/sidebar/99-shortcuts.jsx net::ERR_ABORTED
        API /api/privacy: 401 {"error":"Unauthorized"}
        API /api/requests: 401 {"error":"Unauthorized"}

API warnings and errors during the run:
{"time":"2026-12-25T19:27:16.539Z","level":"warn","msg":"request","id":"5c1a838f-bf91-4422-b709-186082015ec4","method":"GET","path":"/api/requests","status":401,"ms":1}
{"time":"2026-12-25T19:27:16.771Z","level":"warn","msg":"request","id":"c2fc35af-cc81-4603-bdf7-814ac83495bd","method":"GET","path":"/api/privacy","status":401,"ms":1}
{"time":"2026-12-25T19:27:16.777Z","level":"warn","msg":"request","id":"7a657335-0548-4f01-882c-039c0eabd97f","method":"GET","path":"/api/requests","status":401,"ms":1}
{"time":"2026-12-25T19:27:37.293Z","level":"warn","msg":"request","id":"b0ee5ce6-ac05-4a20-bb7c-614250ed23f1","method":"GET","path":"/api/privacy","status":401,"ms":1}
{"time":"2026-12-25T19:27:37.298Z","level":"warn","msg":"request","id":"10bd7941-c021-4814-ad91-aef8b30bcb35","method":"GET","path":"/api/requests","status":401,"ms":1}
{"time":"2026-12-25T19:27:37.525Z","level":"warn","msg":"request","id":"eec64870-74f1-4650-ad7f-cf1a2be0b88f","method":"GET","path":"/api/privacy","status":401,"ms":1}
{"time":"2026-12-25T19:27:37.538Z","level":"warn","msg":"request","id":"86a025e3-8505-471f-a58e-ea19f6d22512","method":"GET","path":"/api/requests","status":401,"ms":1}
{"time":"2026-12-25T19:27:37.718Z","level":"warn","msg":"request","id":"1a6568d6-9d7e-4499-b9b4-4c67e23cbfee","method":"GET","path":"/api/privacy","status":401,"ms":4}
{"time":"2026-12-25T19:27:37.736Z","level":"warn","msg":"request","id":"ae1c5bc3-efac-49db-95a5-ce6a340a7f59","method":"GET","path":"/api/requests","status":401,"ms":3}
{"time":"2026-12-25T19:27:58.093Z","level":"warn","msg":"request","id":"c1f97bb8-8a2f-400d-9e62-2b98f09ca530","method":"GET","path":"/api/privacy","status":401,"ms":1}
{"time":"2026-12-25T19:27:58.097Z","level":"warn","msg":"request","id":"8f324ead-f9ad-407e-bfc0-80f265bf9f05","method":"GET","path":"/api/requests","status":401,"ms":1}
{"time":"2026-12-25T19:27:58.271Z","level":"warn","msg":"request","id":"d84ed9d9-21ab-410b-abf2-f906852b3fbe","method":"GET","path":"/api/privacy","status":401,"ms":1}
{"time":"2026-12-25T19:27:58.274Z","level":"warn","msg":"request","id":"a44a6984-4948-4502-bcd6-ce52e5517997","method":"GET","path":"/api/requests","status":401,"ms":1}
{"time":"2026-12-25T19:28:18.742Z","level":"warn","msg":"request","id":"0bb15df1-95c3-4edb-8237-04932e544e88","method":"GET","path":"/api/privacy","status":401,"ms":1}
{"time":"2026-12-25T19:28:18.744Z","level":"warn","msg":"request","id":"ce7e395a-718c-46b0-9cbc-d988cb2475f7","method":"GET","path":"/api/requests","status":401,"ms":1}
{"time":"2026-12-25T19:28:18.905Z","level":"warn","msg":"request","id":"528f2308-201c-4082-8cdc-3a6140b637ea","method":"GET","path":"/api/privacy","status":401,"ms":2}
{"time":"2026-12-25T19:28:18.910Z","level":"warn","msg":"request","id":"c35a6d6c-79c2-4879-bc6f-cd08d4f8eb64","method":"GET","path":"/api/requests","status":401,"ms":3}
{"time":"2026-12-25T19:28:39.289Z","level":"warn","msg":"request","id":"1bc1def4-213a-433d-a18d-786653988df2","method":"GET","path":"/api/privacy","status":401,"ms":1}
{"time":"2026-12-25T19:28:39.293Z","level":"warn","msg":"request","id":"50cf1ecc-20e2-4f64-8c13-2479957f2aa8","method":"GET","path":"/api/requests","status":401,"ms":1}
{"time":"2026-12-25T19:28:39.461Z","level":"warn","msg":"request","id":"12ac76b6-7afa-480d-897f-76970874b8d9","method":"GET","path":"/api/privacy","status":401,"ms":1}
{"time":"2026-12-25T19:28:39.464Z","level":"warn","msg":"request","id":"281bc284-0482-4cae-b5a3-b98d4d822bfa","method":"GET","path":"/api/requests","status":401,"ms":0}
{"time":"2026-12-25T19:28:59.800Z","level":"warn","msg":"request","id":"695b1084-1849-46ff-8b46-4479314a6882","method":"GET","path":"/api/privacy","status":401,"ms":1}
{"time":"2026-12-25T19:28:59.806Z","level":"warn","msg":"request","id":"c9728afe-3a7a-4488-8d3f-c4f0d70f9425","method":"GET","path":"/api/requests","status":401,"ms":2}
{"time":"2026-12-25T19:28:59.936Z","level":"warn","msg":"request","id":"f6409fd3-e172-4cc2-9b98-303ddc437c15","method":"GET","path":"/api/privacy","status":401,"ms":1}
{"time":"2026-12-25T19:28:59.938Z","level":"warn","msg":"request","id":"11d6f552-05cb-4a2c-82a5-46b5f7fc65c9","method":"GET","path":"/api/requests","status":401,"ms":0}

Problems found. Share this RECAP (screenshots are in client/e2e/artifacts, the full output in client/e2e/last-run.log).
```
