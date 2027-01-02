// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/appearance.test.mjs
// Purpose : Every accent colour must be readable on the theme's backgrounds (WCAG 2 AA).
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ACCENTS } from '../src/lib/appearance.js';

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};

test('accents reach 4.5 : 1 in both themes', () => {
  for (const [name, [light, dark]] of Object.entries(ACCENTS)) {
    for (const back of ['#ffffff', '#f5f6f8', '#d9f2ee']) assert.ok(contrast(light, back) >= 4.5, `${name} on ${back}`);
    for (const back of ['#0e1116', '#161b22']) assert.ok(contrast(dark, back) >= 4.5, `${name} on ${back}`);
  }
});

// File: client/tests/appearance.test.mjs
// End of file
