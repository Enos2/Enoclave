# checks

- commit: 7c5de070883c78de72dbd3ee419601087e2dc4f8 (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/52273709401
- time: 2026-12-28T10:26:05Z

```
File and import check: failure
Install the client dependencies: success
App icons: success
Unit tests: success
Production build: success

== File and import check (full output) ==
Checked 528 files.

Warnings (not blocking):
  client/src/messageExtras/19-speak.jsx: the header does not name this file

PROBLEMS:
  client/src/messageExtras/19-speak.jsx: the footer says "client/src/messageActions/19-speak.jsx" - this code was pasted into the wrong file

1 problem(s). Fix them, then run this again.

== Unit tests ==
# tests 123
# pass 123
# fail 0

== Production build (end of output) ==

> enoclave-client@1.0.0 build
> vite build

vite v8.4.6 building client environment for production...
transforming...
✓ 326 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   2.01 kB │ gzip:   0.90 kB
dist/assets/index-YJB2LNjA.css   25.09 kB │ gzip:   5.72 kB
dist/assets/index-BYveqPCU.js   505.49 kB │ gzip: 154.60 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 199ms
```
