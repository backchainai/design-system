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
  ['link-hover', 'surface'],
  ['label-accent', 'foundation'],
  ['label-accent', 'surface'],
  ['on-accent', 'accent-deep'],
  ['on-accent', 'accent-hover'],
];

// Pairs the brand source defines that fail WCAG AA (4.5:1). Kept, not hidden:
// each needs a brand decision. The test fails if one starts passing, so the
// list cannot go stale.
const KNOWN_FAILURES = {
  'chris-krough': ['on-accent/accent-hover'],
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

// List bullets are decorative glyphs, held to the 3:1 non-text threshold.
const ACCENT_GLYPH_SELECTORS = ['.ck-list__marker'];

test('component CSS never colors text with the decorative accent', () => {
  const offenders = [...componentsCss.matchAll(/([^{}]+)\{([^}]*)\}/g)]
    .filter(([, , body]) => /(?<![-\w])color:\s*var\(--color-accent\)/.test(body))
    .map(([, selector]) => selector.trim())
    .filter((selector) => !ACCENT_GLYPH_SELECTORS.includes(selector));
  assert.deepEqual(offenders, []);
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

const loadPreset = async (name) => {
  const mod = await import(`data:text/javascript,${encodeURIComponent(renderTailwindPreset(name))}`);
  return mod.default.theme.extend;
};

test('Tailwind preset exposes palette and theme colors as literal values', async () => {
  const ext = await loadPreset('chris-krough');
  assert.equal(ext.colors.cream, '#F5F0E8');
  assert.equal(ext.colors.foundation, '#2F455B');
  assert.equal(ext.colors['border-subtle'], 'rgba(245, 240, 232, 0.1)');
});

// Tailwind v3 default keys per theme family. A preset key that reuses one
// silently changes an existing utility (text-sm, leading-relaxed, rounded-md).
const TAILWIND_DEFAULT_KEYS = {
  fontSize: ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl', '7xl', '8xl', '9xl'],
  lineHeight: ['3', '4', '5', '6', '7', '8', '9', '10', 'none', 'tight', 'snug', 'normal', 'relaxed', 'loose'],
  letterSpacing: ['tighter', 'tight', 'normal', 'wide', 'wider', 'widest'],
  borderRadius: ['none', 'sm', 'DEFAULT', 'md', 'lg', 'xl', '2xl', '3xl', 'full'],
  boxShadow: ['sm', 'DEFAULT', 'md', 'lg', 'xl', '2xl', 'inner', 'none'],
  fontWeight: ['thin', 'extralight', 'light', 'normal', 'medium', 'semibold', 'bold', 'extrabold', 'black'],
  spacing: ['px', '0', '0.5', '1', '1.5', '2', '2.5', '3', '3.5', '4', '5', '6', '7', '8', '9', '10', '11', '12', '14', '16', '20', '24', '28', '32', '36', '40', '44', '48', '52', '56', '60', '64', '72', '80', '96'],
  maxWidth: ['none', '0', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl', '7xl', 'full', 'min', 'max', 'fit', 'prose'],
  height: ['auto', 'px', 'full', 'screen', 'svh', 'lvh', 'dvh', 'min', 'max', 'fit'],
  zIndex: ['0', '10', '20', '30', '40', '50', 'auto'],
  transitionDuration: ['0', '75', '100', '150', '200', '300', '500', '700', '1000', 'DEFAULT'],
  transitionTimingFunction: ['DEFAULT', 'linear', 'in', 'out', 'in-out'],
};

for (const theme of THEMES) {
  test(`${theme}: Tailwind preset adds keys without overriding Tailwind defaults`, async () => {
    const ext = await loadPreset(theme);
    const collisions = Object.entries(TAILWIND_DEFAULT_KEYS).flatMap(([family, defaults]) =>
      Object.keys(ext[family] ?? {})
        .filter((k) => defaults.includes(k))
        .map((k) => `${family}.${k}`),
    );
    assert.deepEqual(collisions, []);
  });
}

test('Tailwind preset uses the brand preset names that both sites consume', async () => {
  const ext = await loadPreset('backchain');
  assert.deepEqual(ext.fontSize.display, ['clamp(2.25rem, 1.5rem + 3.75vw, 3.75rem)', { lineHeight: '1.1' }]);
  assert.deepEqual(ext.fontSize.h2, ['clamp(1.5rem, 1.25rem + 1.25vw, 2rem)', { lineHeight: '1.25' }]);
  assert.deepEqual(ext.fontSize.h4, ['clamp(1.125rem, 1.0625rem + 0.3125vw, 1.25rem)', { lineHeight: '1.4' }]);
  assert.equal(ext.spacing['space-md'], '1.5rem');
  assert.equal(ext.borderRadius['radius-md'], '4px');
  assert.equal(ext.borderRadius.pill, '9999px');
  assert.equal(ext.boxShadow['elevation-md'], '0 2px 8px rgba(47, 69, 91, 0.08), 0 1px 2px rgba(47, 69, 91, 0.04)');
  assert.equal(ext.letterSpacing['brand-tight'], '-0.02em');
  assert.equal(ext.letterSpacing['brand-wide'], '0.05em');
  assert.deepEqual(ext.fontFamily.content, ['Inter', 'system-ui', 'sans-serif']);
  assert.deepEqual(ext.fontFamily.brand, ['Outfit', 'system-ui', 'sans-serif']);
  assert.equal(ext.height['header-sm'], '6rem');
  assert.equal(ext.height['header-lg'], '7rem');
  assert.equal(ext.maxWidth.layout, '72rem');
  assert.equal(ext.minHeight.touch, '48px');
  assert.equal(ext.transitionDuration.default, '200ms');
});

test('brand bundle combines core, theme, base, and component CSS in cascade order', async () => {
  const { renderBundle } = await import('../scripts/build-tokens.mjs');
  const css = renderBundle('chris-krough');
  const order = ['--color-cream:', '--color-foundation: #2F455B', 'html body {', '.ck-btn {'].map((s) => css.indexOf(s));
  assert.ok(order.every((i) => i >= 0), `missing a layer: ${order}`);
  assert.deepEqual([...order].sort((a, b) => a - b), order);
});

const fontsCss = readFileSync(new URL('../fonts/fonts.css', import.meta.url), 'utf8');
const googleFontsAstro = readFileSync(new URL('../src/astro/GoogleFonts.astro', import.meta.url), 'utf8');
const googleUrl = (src) => src.match(/https:\/\/fonts\.googleapis\.com\/css2\?[^'"\s)]+/)?.[0];

test('fonts.css and GoogleFonts.astro request the same Google Fonts URL', () => {
  assert.ok(googleUrl(fontsCss), 'fonts.css has no Google Fonts URL');
  assert.equal(googleUrl(googleFontsAstro), googleUrl(fontsCss));
});

test('every font family token is requested from Google Fonts', () => {
  const core = JSON.parse(readFileSync(new URL('../tokens/core.json', import.meta.url), 'utf8'));
  const requested = new URLSearchParams(googleUrl(fontsCss).split('?')[1])
    .getAll('family')
    .map((f) => f.split(':')[0]);
  const families = new Set(
    Object.values(core.font.family).map((t) => t.$value.split(',')[0].trim().replace(/'/g, '')),
  );
  for (const family of families) assert.ok(requested.includes(family), `${family} is not requested`);
});

