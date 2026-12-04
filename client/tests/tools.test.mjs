// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/tools.test.mjs
// Purpose : Automated tests for the two build tools in the tools folder, run in
//           Node:  npm test
//           tools/make-icons.mjs: a rendered icon has the right size, transparent
//           rounded corners (the maskable one is opaque edge to edge), the white
//           bubble and the teal keyhole at known positions, and the PNG encoding is
//           a valid file - correct signature, IHDR (size, 8-bit RGBA), a data chunk
//           that inflates to exactly height x (1 + width x 4) bytes with filter 0
//           everywhere, and the standard fixed IEND ending (whose CRC is a known
//           constant, an independent check of the CRC code).
//           tools/make-csp.mjs: the policy for an https API lists exactly the app
//           and the API plus its wss address, never allows inline scripts or
//           eval, forbids framing and plug-ins, works for http://localhost with ws,
//           and refuses malformed addresses, paths, credentials and plain http on a
//           real host.
// =============================================================================
import assert from 'node:assert/strict';
import test from 'node:test';
import zlib from 'node:zlib';
import { encodePng, renderIcon } from '../../tools/make-icons.mjs';
import { buildCsp } from '../../tools/make-csp.mjs';

const pixel = (data, size, x, y) => [...data.slice((y * size + x) * 4, (y * size + x) * 4 + 4)];

test('icons are drawn where expected', () => {
  const size = 200;
  const round = renderIcon(size, false);
  assert.equal(round.length, size * size * 4);
  assert.equal(pixel(round, size, 0, 0)[3], 0, 'rounded corner is transparent');
  assert.deepEqual(pixel(round, size, 100, 60), [255, 255, 255, 255], 'the bubble is white');
  assert.deepEqual(pixel(round, size, 100, 100), [31, 143, 132, 255], 'the keyhole is teal');

  const full = renderIcon(size, true);
  assert.deepEqual(pixel(full, size, 0, 0), [31, 143, 132, 255], 'the maskable icon is opaque to the corner');
  assert.deepEqual(pixel(full, size, size - 1, size - 1), [31, 143, 132, 255]);
});

test('the PNG encoding is a valid file', () => {
  const w = 40;
  const h = 24;
  const png = encodePng(w, h, renderIcon(40, false).slice(0, w * h * 4));
  assert.deepEqual([...png.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(png.subarray(12, 16).toString('ascii'), 'IHDR');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20), png[24], png[25]], [w, h, 8, 6]);

  const idatAt = png.indexOf('IDAT');
  const length = png.readUInt32BE(idatAt - 4);
  const raw = zlib.inflateSync(png.subarray(idatAt + 4, idatAt + 4 + length));
  assert.equal(raw.length, h * (1 + w * 4));
  for (let y = 0; y < h; y += 1) assert.equal(raw[y * (1 + w * 4)], 0, 'filter byte');

  assert.deepEqual([...png.subarray(png.length - 12)], [0, 0, 0, 0, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]);
});

test('the policy lists exactly the app and the API', () => {
  const csp = buildCsp('https://api.example.com');
  const dir = Object.fromEntries(csp.split('; ').map((d) => [d.split(' ')[0], d.split(' ').slice(1).join(' ')]));
  assert.equal(dir['default-src'], "'none'");
  assert.equal(dir['script-src'], "'self'");
  assert.equal(dir['connect-src'], "'self' https://api.example.com wss://api.example.com");
  assert.equal(dir['frame-ancestors'], "'none'");
  assert.equal(dir['object-src'], "'none'");
  assert.equal(dir['img-src'], "'self' data: blob:");
  assert.equal(dir['media-src'], "'self' blob:");
  assert.equal(dir['worker-src'], "'self'");
  assert.ok(!/unsafe-eval/.test(csp) && !/script-src[^;]*unsafe-inline/.test(csp));
  assert.equal(dir['style-src'], "'self'");
  assert.equal(dir['style-src-attr'], "'unsafe-inline'");

  const local = buildCsp('http://localhost:5000');
  assert.match(local, /connect-src 'self' http:\/\/localhost:5000 ws:\/\/localhost:5000/);
  assert.match(buildCsp('https://api.example.com:8443'), /wss:\/\/api\.example\.com:8443/);
});

test('malformed addresses are refused', () => {
  for (const bad of ['', 'api.example.com', 'ftp://api.example.com', 'https://api.example.com/v1', 'https://api.example.com/?a=1', 'https://user:pw@api.example.com', 'http://api.example.com', 'https://api.example.com#x']) {
    assert.throws(() => buildCsp(bad), Error, bad);
  }
});

// File: client/tests/tools.test.mjs
// End of file