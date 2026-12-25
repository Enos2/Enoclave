# checks

- commit: 27cf872785150222959d9c1ec893fef2627a0396 (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/51835780284
- time: 2026-12-25T19:29:18Z

```
File and import check: failure
Install the client dependencies: success
App icons: success
Unit tests: failure
Production build: failure

== File and import check (full output) ==
Checked 411 files.

Warnings (not blocking):
  client/e2e/lib/chatnav.js: the header does not name this file
  client/e2e/lib/unsaved.js: the header does not name this file

PROBLEMS:
  client/e2e/lib/chatnav.js: the footer says "client/src/lib/chatnav.js" - this code was pasted into the wrong file
  client/e2e/lib/unsaved.js: the footer says "client/src/lib/unsaved.js" - this code was pasted into the wrong file
  client/src/sidebar/98-unsaved.jsx: imports "../lib/unsaved.js" but that file does not exist
  client/src/sidebar/99-shortcuts.jsx: imports "../lib/chatnav.js" but that file does not exist
  client/tests/chatnav.test.mjs: imports "../src/lib/chatnav.js" but that file does not exist
  client/tests/unsaved.test.mjs: imports "../src/lib/unsaved.js" but that file does not exist

6 problem(s). Fix them, then run this again.

== Unit tests ==
# tests 77
# pass 75
# fail 2

== Production build (end of output) ==
[UNRESOLVED_IMPORT] Could not resolve '../lib/chatnav.js' in src/sidebar/99-shortcuts.jsx
   ╭─[ src/sidebar/99-shortcuts.jsx:2:27 ]
   │
 2 │ import { neighbour } from "../lib/chatnav.js";
   │                           ─────────┬─────────  
   │                                    ╰─────────── Module not found.
   │ 
   │ Help: 'src/sidebar/99-shortcuts.jsx' is imported by the following path:
   │         - src/sidebar/99-shortcuts.jsx
   │         - src/lib/registry.js
   │         - src/actions/session.js
   │         - src/App.jsx
   │         - src/main.jsx
   │         - index.html
───╯

    at aggregateBindingErrorsIntoJsError (file:///home/runner/work/Enoclave/Enoclave/client/node_modules/rolldown/dist/shared/error-z4CTM_u3.mjs:110:18)
    at unwrapBindingResult (file:///home/runner/work/Enoclave/Enoclave/client/node_modules/rolldown/dist/shared/error-z4CTM_u3.mjs:78:128)
    at #build (file:///home/runner/work/Enoclave/Enoclave/client/node_modules/rolldown/dist/shared/rolldown-CiTwiklC.mjs:121:26)
    at async buildEnvironment (file:///home/runner/work/Enoclave/Enoclave/client/node_modules/vite/dist/node/chunks/node.js:35240:66)
    at async Object.build (file:///home/runner/work/Enoclave/Enoclave/client/node_modules/vite/dist/node/chunks/node.js:35680:19)
    at async Object.buildApp (file:///home/runner/work/Enoclave/Enoclave/client/node_modules/vite/dist/node/chunks/node.js:35677:153)
    at async CAC.<anonymous> (file:///home/runner/work/Enoclave/Enoclave/client/node_modules/vite/dist/node/cli.js:1032:3) {
  errors: [Getter/Setter]
}
```
