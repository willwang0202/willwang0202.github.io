import test from 'node:test';
import assert from 'node:assert/strict';
import { PALETTES, DEFAULT_PALETTE, findPalette, hexToRgb } from '../src/palettes.js';

const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test('there are five schemes with unique ids', () => {
  assert.equal(PALETTES.length, 5);
  assert.equal(new Set(PALETTES.map((p) => p.id)).size, 5);
  assert.equal(findPalette('nope').id, DEFAULT_PALETTE);
});

test('every ramp runs from dark to light in five valid stops', () => {
  for (const palette of PALETTES) {
    assert.equal(palette.ramp.length, 5, palette.id);
    for (const hex of [...palette.ramp, palette.accent, palette.solid]) assert.match(hex, /^#[0-9a-f]{6}$/);
    const lum = palette.ramp.map(luminance);
    for (let i = 1; i < lum.length; i++) assert.ok(lum[i] > lum[i - 1], `${palette.id} stop ${i} is not lighter than stop ${i - 1}`);
  }
});

test('accents and white text stay legible on each scheme', () => {
  for (const palette of PALETTES) {
    assert.ok(contrast(palette.accent, palette.ramp[0]) >= 7, `${palette.id} accent on shadow`);
    assert.ok(contrast('#f2f4f6', palette.solid) >= 7, `${palette.id} text on the WebGL fallback colour`);
  }
});
