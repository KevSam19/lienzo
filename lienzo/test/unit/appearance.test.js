// Lienzo v4's accent palette: six choices, every text pair meets WCAG AA in
// light and dark, and styles.css carries exactly the same colour values.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ACCENTS, ACCENT_IDS, normalizeAccent, applyAccentTo } from '../../src/app/appearance.js';

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lin = (c) => {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const lum = (h) => {
  const [r, g, b] = hex(h);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const contrast = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const LIGHT = { paper: '#f4f6fc', panel: '#ffffff', ink: '#0f172a', muted: '#566077' };
const DARK = { paper: '#090e1a', panel: '#121a2c', ink: '#eef2ff', muted: '#a7b4d0' };

test('six accents with unique ids, indigo first and default', () => {
  assert.equal(ACCENTS.length, 6);
  assert.deepEqual(ACCENT_IDS, ['indigo', 'teal', 'rose', 'amber', 'violet', 'forest']);
  assert.equal(new Set(ACCENT_IDS).size, ACCENTS.length);
  for (let i = 1; i < ACCENTS.length; i++) {
    assert.notEqual(ACCENTS[i].swatch, ACCENTS[i - 1].swatch, 'each swatch is its own colour');
  }
  assert.equal(normalizeAccent(undefined), 'indigo');
  assert.equal(normalizeAccent('teal'), 'teal');
  assert.equal(normalizeAccent('not-a-colour'), 'indigo');
  assert.equal(normalizeAccent('TEAL'), 'indigo');
});

test('applyAccentTo sets data-accent, and indigo (the default) clears it', () => {
  const el = { dataset: {} };
  assert.equal(applyAccentTo(el, 'rose'), 'rose');
  assert.equal(el.dataset.accent, 'rose');
  assert.equal(applyAccentTo(el, 'indigo'), 'indigo');
  assert.ok(!('accent' in el.dataset));
  assert.equal(applyAccentTo(el, 'nope'), 'indigo');
  assert.ok(!('accent' in el.dataset));
});

test('every accent meets WCAG AA for its text pairs, in light and dark', () => {
  for (const a of ACCENTS) {
    const L = a.light;
    const D = a.dark;
    // White words on accent buttons and on hover.
    assert.ok(contrast('#ffffff', L.strong) >= 4.5, `${a.id}: white on strong button (light)`);
    assert.ok(contrast('#ffffff', L.hover) >= 4.5, `${a.id}: white on hover button (light)`);
    // Accent text and links on the surfaces where they're used.
    assert.ok(contrast(L.strong, LIGHT.paper) >= 4.5, `${a.id}: strong on light paper`);
    assert.ok(contrast(L.strong, LIGHT.panel) >= 4.5, `${a.id}: strong on light panel`);
    assert.ok(contrast(L.strong, L.soft) >= 4.5, `${a.id}: strong on light soft`);
    assert.ok(contrast(LIGHT.muted, L.soft) >= 4.5, `${a.id}: muted on light soft`);
    assert.ok(contrast(D.link, D.soft) >= 4.5, `${a.id}: light accent on dark soft`);
    assert.ok(contrast(D.link, DARK.paper) >= 4.5, `${a.id}: link on dark paper`);
    assert.ok(contrast(D.link, DARK.panel) >= 4.5, `${a.id}: link on dark panel`);
    assert.ok(contrast(DARK.muted, D.soft) >= 4.5, `${a.id}: muted on dark soft`);
  }
});

test('styles.css defines the same accent colours as ACCENTS (light and dark)', () => {
  const css = readFileSync(new URL('../../src/app/styles.css', import.meta.url), 'utf8');
  for (const a of ACCENTS) {
    if (a.id === 'indigo') continue; // the base :root and dark blocks are indigo
    const lightLine = css.split('\n').find((l) => l.startsWith(`:root[data-accent="${a.id}"] {`));
    assert.ok(lightLine, `missing light accent block for ${a.id}`);
    for (const value of [a.light.strong, a.light.hover, a.light.vivid, a.light.soft]) {
      assert.ok(lightLine.includes(value), `${a.id} light block missing ${value}`);
    }
    const darkLine = css.split('\n').find((l) => l.startsWith(`:root[data-accent="${a.id}"][data-theme="dark"]`));
    assert.ok(darkLine, `missing dark accent block for ${a.id}`);
    for (const value of [a.dark.link, a.dark.vivid, a.dark.soft]) {
      assert.ok(darkLine.includes(value), `${a.id} dark block missing ${value}`);
    }
  }
  // And the baseline palette is "Studio indigo", no longer the warm paper.
  assert.ok(css.includes('--paper: #f4f6fc;'));
  assert.ok(css.includes('--accent: #4f46e5;'));
  assert.ok(!/--paper:\s*#f7f4ef/i.test(css));
  assert.ok(!/--accent:\s*#f25c2a/i.test(css));
});
