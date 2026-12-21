import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { audit, auditText, toMarkdown } from '../scripts/audit.mjs';

const CLI = fileURLToPath(new URL('../scripts/audit.mjs', import.meta.url));
const LOGO = fileURLToPath(new URL('../assets/logos/backchain/backchain-wordmark-plain-light.png', import.meta.url));
const rules = (findings) => findings.map((f) => f.rule);

test('a hex value not in the palette fails', () => {
  const f = auditText('.x { color: #123456; }', 'a.css');
  assert.deepEqual(rules(f), ['hex']);
  assert.match(f[0].message, /#123456 is not a palette color/);
  assert.equal(f[0].line, 1);
});

test('palette hex values pass in any case and length', () => {
  assert.deepEqual(auditText('a { color: #f5f0e8; border-color: #2F455B; }', 'a.css'), []);
});

test('HTML entities and anchors are not hex colors', () => {
  const text = "x.replace(/'/g, '&#039;'); <a href=\"#add\">a</a> [b](#fade) {&#123;}";
  assert.deepEqual(auditText(text, 'a.astro'), []);
});

test('a ds-audit-ignore comment suppresses its line only', () => {
  const f = auditText('a { color: #123456; } /* ds-audit-ignore */\nb { color: #654321; }', 'a.css');
  assert.deepEqual(f.map((x) => x.line), [2]);
});

test('font families outside the tokens fail; token and generic families pass', () => {
  assert.deepEqual(auditText("body { font-family: 'Inter', system-ui, sans-serif; }", 'a.css'), []);
  assert.deepEqual(auditText('h1 { font-family: var(--font-heading); }', 'a.css'), []);
  const f = auditText('<text font-family="Georgia, serif">CK</text>', 'a.svg');
  assert.deepEqual(rules(f), ['font']);
  assert.match(f[0].message, /"Georgia"/);
});

test('Google Fonts requests outside the tokens fail', () => {
  const f = auditText('<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400&family=Roboto&display=swap">', 'a.astro');
  assert.deepEqual(f.map((x) => x.message), ['font family "Roboto" is not a font token']);
});

test('shields.io badge colors must be palette colors', () => {
  const ok = auditText('![x](https://img.shields.io/badge/Claude-Code-2F455B?labelColor=F5F0E8)', 'README.md');
  assert.deepEqual(ok, []);
  const bad = auditText('![x](https://img.shields.io/badge/build-passing-brightgreen) ![y](https://img.shields.io/github/stars/a/b?color=123456)', 'README.md');
  assert.deepEqual(bad.map((x) => x.message), [
    'badge color named color "brightgreen" is not a palette color',
    'badge color #123456 is not a palette color',
  ]);
});

test('a badge URL ends before trailing code ticks and punctuation', () => {
  assert.deepEqual(auditText('Example: `https://img.shields.io/badge/a-b-A35945?labelColor=243848`.', 'SKILL.md'), []);
  assert.deepEqual(auditText('See https://img.shields.io/badge/a-b-A35945?labelColor=243848.', 'README.md'), []);
});

test('contrast: an undocumented low-contrast pair fails, documented pairs pass', () => {
  // coral on cream: the decorative accent used as text.
  const f = auditText('<p class="text-coral bg-cream">x</p>', 'a.astro');
  assert.deepEqual(rules(f), ['contrast']);
  assert.match(f[0].message, /coral\/cream is \d\.\d\d:1/);
  assert.deepEqual(auditText('<p class="text-structure bg-surface">x</p>', 'a.astro', { theme: 'chris-krough' }), []);
  // A documented AA failure is a brand decision, not an audit finding.
  assert.deepEqual(auditText('<a class="text-on-accent bg-accent-hover">x</a>', 'a.astro', { theme: 'backchain' }), []);
});

test('contrast pairs only within one variant', () => {
  assert.deepEqual(auditText('<p class="text-coral hover:bg-cream">x</p>', 'a.astro'), []);
  assert.deepEqual(rules(auditText('<p class="hover:text-coral hover:bg-cream">x</p>', 'a.astro')), ['contrast']);
});

test('contrast in CSS rules that set both color and background from tokens', () => {
  const f = auditText('.x { color: var(--color-coral); background: var(--color-cream); }', 'a.css');
  assert.deepEqual(rules(f), ['contrast']);
});

test('logos: exact copies under public/ pass; elsewhere or altered they fail', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ds-audit-'));
  mkdirSync(join(dir, 'public', 'images'), { recursive: true });
  mkdirSync(join(dir, 'src'));
  copyFileSync(LOGO, join(dir, 'public', 'images', 'wordmark.png'));
  copyFileSync(LOGO, join(dir, 'src', 'mark.png'));
  writeFileSync(join(dir, 'public', 'images', 'backchain-logo-old.png'), 'not the mark');
  writeFileSync(join(dir, 'public', 'images', 'photo.png'), 'a photo');
  const f = audit(['.'], { cwd: dir });
  assert.deepEqual(
    f.map((x) => `${x.file} ${x.rule}`),
    [join('public', 'images', 'backchain-logo-old.png') + ' logo', join('src', 'mark.png') + ' logo'],
  );
});

test('markdown report names each finding or says there are none', () => {
  assert.match(toMarkdown([]), /No findings\./);
  const md = toMarkdown(auditText('a { color: #123456; }', 'a.css'));
  assert.match(md, /## Findings/);
  assert.match(md, /\| a\.css \| 1 \| hex \| #123456 is not a palette color \|/);
});

test('CLI: exit 1 with findings on stdout, 0 when clean, 2 on bad usage', () => {
  const run = (args, input) => spawnSync(process.execPath, [CLI, ...args], { input, encoding: 'utf8' });
  const bad = run(['-'], 'a { color: #123456; }');
  assert.equal(bad.status, 1);
  assert.match(bad.stdout, /&lt;stdin> \| 1 \| hex/);
  const ok = run(['-'], 'a { color: #F5F0E8; }');
  assert.equal(ok.status, 0);
  assert.match(ok.stdout, /No findings\./);
  assert.equal(run(['--theme', 'nope', '-'], '').status, 2);
  assert.equal(run(['--bogus']).status, 2);
  assert.match(run(['--llms']).stdout, /^# ds-audit/);
});

test('CLI --github prints annotations and keeps the report off stdout', () => {
  const r = spawnSync(process.execPath, [CLI, '--github', '-'], { input: 'a { color: #123456; }', encoding: 'utf8', env: { ...process.env, GITHUB_STEP_SUMMARY: '' } });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /^::error file=<stdin>,line=1,col=12,title=ds-audit hex::#123456 is not a palette color$/m);
  assert.doesNotMatch(r.stdout, /## Findings/);
});

test('the plugin version matches the package version', () => {
  const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
  assert.equal(read('../.claude-plugin/plugin.json').version, read('../package.json').version);
});

test('CLI --github escapes annotation values so file text cannot inject workflow commands', () => {
  const input = '<text font-family="Evil\n::warning::pwned">x</text>';
  const r = spawnSync(process.execPath, [CLI, '--github', '-'], { input, encoding: 'utf8', env: { ...process.env, GITHUB_STEP_SUMMARY: '' } });
  const lines = r.stdout.trim().split('\n');
  assert.equal(lines.length, 1);
  assert.match(lines[0], /^::error file=<stdin>,line=1,col=7,title=ds-audit font::font family "Evil%0A::warning::pwned" is not a font token$/);
});
