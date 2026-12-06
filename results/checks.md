# checks

- commit: 13713dc3bad1ace59a403e94177d7a7d76585fd4 (master)
- run: https://github.com/Enos2/Enoclave/actions/runs/47660832459
- time: 2026-12-06T14:30:17Z

```
File and import check: failure
Install the client dependencies: success
App icons: success
Unit tests: failure
Production build: success

End of the output of the checks:
  ...
# Subtest: group keys survive wrapping, also for oneself, and a third party cannot open them
ok 17 - group keys survive wrapping, also for oneself, and a third party cannot open them
  ---
  duration_ms: 15.09042
  type: 'test'
  ...
# Subtest: a message key cannot open a wrapped group key (domain separation)
ok 18 - a message key cannot open a wrapped group key (domain separation)
  ---
  duration_ms: 4.294948
  type: 'test'
  ...
# Subtest: safety numbers are identical on both sides and well formed
ok 19 - safety numbers are identical on both sides and well formed
  ---
  duration_ms: 4.451155
  type: 'test'
  ...
# Subtest: one-time codes match the official RFC 6238 vectors
ok 20 - one-time codes match the official RFC 6238 vectors
  ---
  duration_ms: 2.93745
  type: 'test'
  ...
# Subtest: Base32 decoding handles the RFC secret and rejects bad input
ok 21 - Base32 decoding handles the RFC secret and rejects bad input
  ---
  duration_ms: 0.636289
  type: 'test'
  ...
# Subtest: generated usernames are always valid and unique per tag
ok 22 - generated usernames are always valid and unique per tag
  ---
  duration_ms: 0.615575
  type: 'test'
  ...
# Subtest: until waits for the first truthy answer and explains a timeout
ok 23 - until waits for the first truthy answer and explains a timeout
  ---
  duration_ms: 316.003681
  type: 'test'
  ...
# Subtest: report text is readable and colour codes can be removed
ok 24 - report text is readable and colour codes can be removed
  ---
  duration_ms: 0.565775
  type: 'test'
  ...
# Subtest: files of any size round trip and respect the server size rules
ok 25 - files of any size round trip and respect the server size rules
  ---
  duration_ms: 64.368901
  type: 'test'
  ...
# Subtest: wrong keys, tampering and truncation are rejected
ok 26 - wrong keys, tampering and truncation are rejected
  ---
  duration_ms: 2.898327
  type: 'test'
  ...
# Subtest: every file gets a fresh key, IV and ciphertext
ok 27 - every file gets a fresh key, IV and ciphertext
  ---
  duration_ms: 1.552871
  type: 'test'
  ...
# [keystore] using temporary memory storage: IndexedDB is unavailable
# Subtest: group keys travel through envelopes, survive rekeys and stay private
ok 28 - group keys travel through envelopes, survive rekeys and stay private
  ---
  duration_ms: 19.544225
  type: 'test'
  ...
# [keystore] using temporary memory storage: IndexedDB is unavailable
# Subtest: history stays readable when either side replaces their key
ok 29 - history stays readable when either side replaces their key
  ---
  duration_ms: 20.598736
  type: 'test'
  ...
# Subtest: plain text stays plain
ok 30 - plain text stays plain
  ---
  duration_ms: 1.56442
  type: 'test'
  ...
# Subtest: attachments survive encode and decode
ok 31 - attachments survive encode and decode
  ---
  duration_ms: 0.868424
  type: 'test'
  ...
# Subtest: anything malformed becomes unknown
ok 32 - anything malformed becomes unknown
  ---
  duration_ms: 0.423725
  type: 'test'
  ...
# Subtest: names, types and the marker are cleaned
ok 33 - names, types and the marker are cleaned
  ---
  duration_ms: 0.331957
  type: 'test'
  ...
# Subtest: previews and sizes read well
ok 34 - previews and sizes read well
  ---
  duration_ms: 0.378032
  type: 'test'
  ...
# Subtest: the VAPID key converts from URL-safe base64
ok 35 - the VAPID key converts from URL-safe base64
  ---
  duration_ms: 2.305698
  type: 'test'
  ...
# Subtest: byte arrays compare correctly
ok 36 - byte arrays compare correctly
  ---
  duration_ms: 0.292823
  type: 'test'
  ...
# Subtest: only plain in-app addresses are followed
ok 37 - only plain in-app addresses are followed
  ---
  duration_ms: 0.342984
  type: 'test'
  ...
# Subtest: notification text is fixed per type and built from safe values
ok 38 - notification text is fixed per type and built from safe values
  ---
  duration_ms: 0.65564
  type: 'test'
  ...
# Subtest: anything unexpected falls back safely
ok 39 - anything unexpected falls back safely
  ---
  duration_ms: 0.516395
  type: 'test'
  ...
# Subtest: router: match extracts, decodes and rejects
ok 40 - router: match extracts, decodes and rejects
  ---
  duration_ms: 1.992953
  type: 'test'
  ...
# Subtest: store: slices, patches, functions and reset
ok 41 - store: slices, patches, functions and reset
  ---
  duration_ms: 0.47021
  type: 'test'
  ...
# Subtest: icons are drawn where expected
ok 42 - icons are drawn where expected
  ---
  duration_ms: 143.570719
  type: 'test'
  ...
# Subtest: the PNG encoding is a valid file
ok 43 - the PNG encoding is a valid file
  ---
  duration_ms: 4.29813
  type: 'test'
  ...
# Subtest: the policy lists exactly the app and the API
ok 44 - the policy lists exactly the app and the API
  ---
  duration_ms: 0.638843
  type: 'test'
  ...
# Subtest: malformed addresses are refused
ok 45 - malformed addresses are refused
  ---
  duration_ms: 0.546695
  type: 'test'
  ...
1..45
# tests 45
# suites 0
# pass 44
# fail 1
# cancelled 0
# skipped 0
# todo 0
# duration_ms 590.672292

> enoclave-client@1.0.0 build
> vite build

vite v8.4.1 building client environment for production...
transforming...
✓ 205 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   2.01 kB │ gzip:   0.90 kB
dist/assets/index-Baex8Kbw.css   19.08 kB │ gzip:   4.60 kB
dist/assets/index-m4whFvxP.js   446.64 kB │ gzip: 135.92 kB

✓ built in 199ms
```
