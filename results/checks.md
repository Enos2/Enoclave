# checks

- commit: f70c09c99ffcb9e4deb45b1a8822bdaff90a96d8 (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/52520263781
- time: 2026-12-29T12:26:43Z

```
File and import check: success
Install the client dependencies: success
App icons: success
Unit tests: success
Production build: success

== File and import check (full output) ==
Checked 553 files.

All files are complete and every import resolves.

== Unit tests ==
# tests 128
# pass 128
# fail 0

== Production build (end of output) ==

> enoclave-client@1.0.0 build
> vite build

vite v8.4.6 building client environment for production...
transforming...
✓ 345 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   2.01 kB │ gzip:   0.90 kB
dist/assets/index-FFAkmv5A.css   25.52 kB │ gzip:   5.80 kB
dist/assets/index-DpgagPxW.js   513.29 kB │ gzip: 156.77 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 156ms
```
