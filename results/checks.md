# checks

- commit: 0311be115f0dcb0f095712b2cea844b1a4e298a5 (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/51973234592
- time: 2026-12-26T16:17:57Z

```
File and import check: failure
Install the client dependencies: success
App icons: success
Unit tests: success
Production build: success

== File and import check (full output) ==
Checked 442 files.

Warnings (not blocking):
  client/src/messageExtras/17-copy.jsx: the header does not name this file

PROBLEMS:
  client/src/messageExtras/17-copy.jsx: the footer says "client/src/messageActions/17-copy.jsx" - this code was pasted into the wrong file

1 problem(s). Fix them, then run this again.

== Unit tests ==
# tests 92
# pass 92
# fail 0

== Production build (end of output) ==

> enoclave-client@1.0.0 build
> vite build

vite v8.4.1 building client environment for production...
transforming...
✓ 272 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   2.01 kB │ gzip:   0.90 kB
dist/assets/index-DsJ1ie6e.css   23.13 kB │ gzip:   5.28 kB
dist/assets/index-DNJZp2rG.js   490.28 kB │ gzip: 148.42 kB

✓ built in 210ms
```
