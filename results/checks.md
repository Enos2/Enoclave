# checks

- commit: 91a69673caf77d4e6ae3cad19e3053e05568b76b (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/53332971255
- time: 2027-01-02T17:36:40Z

```
File and import check: success
Install the client dependencies: success
App icons: success
Unit tests: success
Production build: success

== File and import check (full output) ==
Checked 569 files.

All files are complete and every import resolves.

== Unit tests ==
# tests 135
# pass 135
# fail 0

== Production build (end of output) ==

> enoclave-client@1.0.0 build
> vite build

vite v8.4.6 building client environment for production...
transforming...
✓ 354 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   2.01 kB │ gzip:   0.90 kB
dist/assets/index-DJP0bpfT.css   26.17 kB │ gzip:   5.96 kB
dist/assets/index-CXw9bjGs.js   516.81 kB │ gzip: 158.24 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 156ms
```
