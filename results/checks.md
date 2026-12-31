# checks

- commit: c7d490da5065311dc0a4917548595c18a8b41a7a (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/52929784656
- time: 2026-12-31T08:26:56Z

```
File and import check: success
Install the client dependencies: success
App icons: success
Unit tests: success
Production build: success

== File and import check (full output) ==
Checked 559 files.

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
✓ 349 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   2.01 kB │ gzip:   0.90 kB
dist/assets/index-W0GklSvO.css   25.86 kB │ gzip:   5.88 kB
dist/assets/index-DjSD5SNH.js   513.30 kB │ gzip: 156.81 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 137ms
```
