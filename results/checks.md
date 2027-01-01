# checks

- commit: aa22883aef94b07dd70924b7210a6c1e5cbfc120 (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/53116858964
- time: 2027-01-01T09:17:47Z

```
File and import check: success
Install the client dependencies: success
App icons: success
Unit tests: success
Production build: success

== File and import check (full output) ==
Checked 561 files.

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
✓ 350 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   2.01 kB │ gzip:   0.90 kB
dist/assets/index-C7YIJ_C2.css   25.97 kB │ gzip:   5.91 kB
dist/assets/index-C0LbuUEY.js   513.25 kB │ gzip: 156.84 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 185ms
```
