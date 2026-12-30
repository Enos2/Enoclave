# checks

- commit: 3606578c11d6e8a59d796692fe28a827b52c71be (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/52744786303
- time: 2026-12-30T11:56:14Z

```
File and import check: success
Install the client dependencies: success
App icons: success
Unit tests: success
Production build: success

== File and import check (full output) ==
Checked 557 files.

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
✓ 348 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   2.01 kB │ gzip:   0.90 kB
dist/assets/index-B7VcOehd.css   25.83 kB │ gzip:   5.87 kB
dist/assets/index-Edlsf3Bg.js   513.69 kB │ gzip: 156.82 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 189ms
```
