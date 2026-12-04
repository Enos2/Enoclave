// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : tools/make-icons.mjs
// Purpose : Draws the app icons and writes them as PNG files, with no image
//           library: a rounded teal square with a white speech bubble and a
//           keyhole (private chat), rendered by a small program with 4x4
//           supersampling for smooth edges and encoded as PNG by hand (a few
//           lines of zlib and CRC-32). Run it once from the client folder:
//             npm run icons
//           It writes client/public/icons/icon-192.png and icon-512.png (rounded,
//           transparent corners), icon-maskable-512.png (full-bleed with the
//           picture kept inside the "safe zone", as Android requires) and
//           apple-touch-icon.png (180 px, full-bleed: iOS rounds the corners
//           itself). Importing this file only gives the functions (renderIcon,
//           encodePng) - nothing is written unless it is run directly.
// =============================================================================
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import zlib from 'node:zlib';

const ACCENT = [31, 143, 132];
const WHITE = [255, 255, 255];
const SAMPLES = 4;

const dist = (u, v, cx, cy) => Math.hypot(u - cx, v - cy);

function inTriangle(u, v, a, b, c) {
  const sign = (p, q, r) => (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]);
  const p = [u, v];
  const d1 = sign(p, a, b);
  const d2 = sign(p, b, c);
  const d3 = sign(p, c, a);
  const neg = d1 < 0 || d2 < 0 || d3 < 0;
  const pos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(neg && pos);
}

function insideRoundRect(u, v, r) {
  const dx = Math.max(Math.abs(u - 0.5) - (0.5 - r), 0);
  const dy = Math.max(Math.abs(v - 0.5) - (0.5 - r), 0);
  return dx * dx + dy * dy <= r * r;
}

function sample(u, v, maskable) {
  if (!maskable && !insideRoundRect(u, v, 0.22)) return [0, 0, 0, 0];
  const s = maskable ? 0.78 : 1;
  const gu = (u - 0.5) / s + 0.5;
  const gv = (v - 0.5) / s + 0.5;
  let color = ACCENT;
  if (dist(gu, gv, 0.5, 0.46) <= 0.26 || inTriangle(gu, gv, [0.3, 0.6], [0.27, 0.8], [0.5, 0.7])) {
    color = WHITE;
    if (dist(gu, gv, 0.5, 0.43) <= 0.06 || (gu >= 0.485 && gu <= 0.515 && gv >= 0.43 && gv <= 0.57)) color = ACCENT;
  }
  return [color[0], color[1], color[2], 255];
}

export function renderIcon(size, maskable = false) {
  const out = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let sy = 0; sy < SAMPLES; sy += 1) {
        for (let sx = 0; sx < SAMPLES; sx += 1) {
          const c = sample((x + (sx + 0.5) / SAMPLES) / size, (y + (sy + 0.5) / SAMPLES) / size, maskable);
          r += c[0] * c[3];
          g += c[1] * c[3];
          b += c[2] * c[3];
          a += c[3];
        }
      }
      const i = (y * size + x) * 4;
      if (a > 0) {
        out[i] = Math.round(r / a);
        out[i + 1] = Math.round(g / a);
        out[i + 2] = Math.round(b / a);
      }
      out[i + 3] = Math.round(a / (SAMPLES * SAMPLES));
    }
  }
  return out;
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buf) {
  let c = 0xffffffff;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

export function encodePng(width, height, rgba) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // bit depth
  header[9] = 6; // RGBA
  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y += 1) {
    raw[y * (1 + width * 4)] = 0; // filter: none
    Buffer.from(rgba.buffer, rgba.byteOffset + y * width * 4, width * 4).copy(raw, y * (1 + width * 4) + 1);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'client', 'public', 'icons');
  mkdirSync(dir, { recursive: true });
  const files = [
    ['icon-192.png', 192, false],
    ['icon-512.png', 512, false],
    ['icon-maskable-512.png', 512, true],
    ['apple-touch-icon.png', 180, true],
  ];
  for (const [name, size, maskable] of files) {
    writeFileSync(path.join(dir, name), encodePng(size, size, renderIcon(size, maskable)));
    console.log(`wrote client/public/icons/${name}`);
  }
}

// File: tools/make-icons.mjs
// End of file