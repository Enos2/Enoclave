# checks

- commit: e13461a19ac3193f651b5958c03c450ce74adc08 (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/53202288244
- time: 2027-01-01T21:39:52Z

```
File and import check: success
Install the client dependencies: success
App icons: success
Unit tests: success
Production build: success

== File and import check (full output) ==
Checked 564 files.

All files are complete and every import resolves.

== Unit tests ==
# tests 131
# pass 131
# fail 0

== Production build (end of output) ==

> enoclave-client@1.0.0 build
> vite build

vite v8.4.6 building client environment for production...
transforming...
✓ 351 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   2.01 kB │ gzip:   0.90 kB
dist/assets/index-DpIALDe9.css   25.99 kB │ gzip:   5.92 kB
dist/assets/index-C8gSMYGa.js   515.19 kB │ gzip: 157.61 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 163ms
```
