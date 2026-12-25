# e2e-production-build

- commit: 27cf872785150222959d9c1ec893fef2627a0396 (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/51835780284
- time: 2026-12-25T19:29:18Z

```
Install the server dependencies: success
Install the client dependencies: success
Install the browser: success
App icons: success
Run the browser tests (production-build): failure

No RECAP was produced. End of the log:
Starting the API in test mode (this can take up to a minute while the database wakes up)...
API ready after 1 seconds.
Building the production bundle...

The production build failed:
vite v8.4.1 building client environment for production...
transforming...
✓ 253 modules transformed.
✗ Build failed in 57ms
error during build:
Build failed with 2 errors:

[UNRESOLVED_IMPORT] Could not resolve '../lib/unsaved.js' in src/sidebar/98-unsaved.jsx
   ╭─[ src/sidebar/98-unsaved.jsx:3:28 ]
   │
 3 │ import { hasUnsaved } from "../lib/unsaved.js";
   │                            ─────────┬─────────  
   │                                     ╰─────────── Module not found.
   │ 
   │ Help: 'src/sidebar/98-unsaved.jsx' is imported by the following path:
   │         - src/sidebar/98-unsaved.jsx
   │         - src/lib/registry.js
   │         - src/components/Shell.jsx
   │         - src/App.jsx
   │         - src/main.jsx
   │         - index.html
───╯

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
   │         - src/components/Shell.jsx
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
