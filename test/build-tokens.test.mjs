import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  THEMES,
  resolveTheme,
  renderCoreCss,
  renderThemeCss,
  renderTailwindPreset,
  contrastRatio,
} from '../scripts/build-tokens.mjs';

const componentsCss = readFileSync(new URL('../src/styles/components.css', import.meta.url), 'utf8');

// Text/background pairs every theme must render. Each entry: [text, background].
const TEXT_PAIRS = [
  ['structure', 'foundation'],
  ['structure', 'foundation-deep'],
  ['structure', 'surface'],
  ['muted', 'foundation'],
  ['muted', 'foundation-deep'],
  ['muted', 'surface'],
  ['link', 'foundation'],
  ['link', 'surface'],
  ['link-hover', 'foundation'],
  ['label-accent', 'foundation'],
  ['on-accent', 'accent-deep'],
  ['on-accent', 'accent-hover'],
];

// Pairs the brand source defines that fail WCAG AA (4.5:1). Kept, not hidden:
// each needs a brand decision. The test fails if one starts passing, so the
// list cannot go stale.
const KNOWN_FAILURES = {
  'chris-krough': [
    'muted/surface',
    'link-hover/foundation',
    'label-accent/foundation',
    'on-accent/accent-hover',
  ],
  backchain: ['on-accent/accent-hover'],
};

test('core CSS carries the palette from the brand token file', () => {
  const css = renderCoreCss();
  assert.match(css, /--color-cream: #F5F0E8;/);
  assert.match(css, /--color-slate: #2F455B;/);
  assert.match(css, /--color-coral-deep: #A35945;/);
  assert.match(css, /--space-md: 1\.5rem;/);
  assert.match(css, /--text-display: clamp\(/);
});

test('both themes define the same semantic color names', () => {
  const [a, b] = THEMES.map((t) => Object.keys(resolveTheme(t).color).sort());
  assert.deepEqual(a, b);
});

test('theme aliases resolve to hex, and alpha aliases to rgba', () => {
  const ck = resolveTheme('chris-krough').color;
  assert.equal(ck.foundation, '#2F455B');
  assert.equal(ck['border-subtle'], 'rgba(245, 240, 232, 0.1)');
  const bc = resolveTheme('backchain').color;
  assert.equal(bc.foundation, '#F5F0E8');
  assert.equal(bc['border-subtle'], 'rgba(65, 66, 61, 0.1)');
});

test('every custom property the components use is defined in each theme', () => {
  const used = new Set([...componentsCss.matchAll(/var\((--[a-z0-9-]+)/g)].map((m) => m[1]));
  for (const theme of THEMES) {
    const defined = renderCoreCss() + renderThemeCss(theme, ':root');
    const missing = [...used].filter((name) => !defined.includes(`${name}:`));
    assert.deepEqual(missing, [], `${theme} is missing ${missing.join(', ')}`);
  }
});

test('component CSS holds no literal colors', () => {
  const literals = componentsCss.match(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/g) ?? [];
  assert.deepEqual(literals, []);
});

test('theme CSS scopes to the selector it is given', () => {
  const css = renderThemeCss('backchain', '[data-brand="backchain"]');
  assert.match(css, /^\[data-brand="backchain"\] \{/m);
  assert.match(css, /color-scheme: light;/);
  assert.match(css, /--color-foundation: #F5F0E8;/);
});

for (const theme of THEMES) {
  test(`${theme}: text pairs meet WCAG AA except the documented failures`, () => {
    const c = resolveTheme(theme).color;
    const failing = TEXT_PAIRS.filter(([fg, bg]) => contrastRatio(c[fg], c[bg]) < 4.5).map(
      ([fg, bg]) => `${fg}/${bg}`,
    );
    assert.deepEqual(failing.sort(), [...KNOWN_FAILURES[theme]].sort());
  });
}

test('Tailwind preset exposes palette and theme colors as literal values', async () => {
  const src = renderTailwindPreset('chris-krough');
  const mod = await import(`data:text/javascript,${encodeURIComponent(src)}`);
  const colors = mod.default.theme.extend.colors;
  assert.equal(colors.cream, '#F5F0E8');
  assert.equal(colors.foundation, '#2F455B');
  assert.equal(colors['border-subtle'], 'rgba(245, 240, 232, 0.1)');
  assert.equal(mod.default.theme.extend.spacing['space-md'], '1.5rem');
  assert.equal(mod.default.theme.extend.spacing.md, '1.5rem');
});

test('brand bundle combines core, theme, base, and component CSS in cascade order', async () => {
  const { renderBundle } = await import('../scripts/build-tokens.mjs');
  const css = renderBundle('chris-krough');
  const order = ['--color-cream:', '--color-foundation: #2F455B', 'html body {', '.ck-btn {'].map((s) => css.indexOf(s));
  assert.ok(order.every((i) => i >= 0), `missing a layer: ${order}`);
  assert.deepEqual([...order].sort((a, b) => a - b), order);
});
