#!/usr/bin/env node
// ds-audit: checks a site or README against @backchain/design-system.
// Node built-ins only. Run `ds-audit --help` or `ds-audit --llms`.

import { appendFileSync, readFileSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import {
  THEMES,
  TEXT_PAIRS,
  KNOWN_CONTRAST_FAILURES,
  resolveTheme,
  contrastRatio,
} from './build-tokens.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LOGO_DIR = join(ROOT, 'assets', 'logos');
const core = JSON.parse(readFileSync(join(ROOT, 'tokens', 'core.json'), 'utf8'));
const VERSION = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version;

const HELP = `ds-audit ${VERSION}: check files against @backchain/design-system tokens.

Usage: ds-audit [options] [path ...]
       ds-audit [options] -          read one file's text from stdin

Paths default to src/ and public/ where they exist, else the current directory.

Options:
  --theme <name>   backchain | chris-krough. Enables contrast checks on
                   semantic color pairs (text-structure bg-surface).
  --github         Print GitHub Actions error annotations instead of markdown,
                   and append the markdown report to $GITHUB_STEP_SUMMARY.
  --llms           Describe this tool for an LLM deciding whether to use it.
  --help           Show this help.

Rules: hex (color literal not in the palette), badge (shields.io color not in
the palette), font (family not in the font tokens), contrast (text/background
pair under WCAG AA 4.5:1 that the tokens do not document), logo (logo file
that is not an exact copy, under public/, of a mark in assets/logos/).

Suppress one line with a "ds-audit-ignore" comment on it.

Exit codes: 0 no findings, 1 findings, 2 usage error.`;

const LLMS = `# ds-audit

Checks website source or a README against the @backchain/design-system tokens
(the one design system behind backchain.ai, dev.krough.org, and the ckrough
GitHub profile). Use it before merging design changes, or to find off-brand
values in a page.

- Input: file or directory paths, or \`-\` for stdin. Scans .astro, .css,
  .scss, .html, .md, .mdx, .js, .jsx, .ts, .tsx, .mjs, .cjs, .svg, .vue, and
  checks image files for logo copies.
- Output: markdown on stdout. A \`## Findings\` table with columns File, Line,
  Rule, Message; or the line "No findings." Diagnostics go to stderr.
- Rules: \`hex\`, \`badge\`, \`font\`, \`contrast\` (needs \`--theme\`), \`logo\`.
  A logo file outside the package passes only as a byte-identical copy under
  a \`public/\` directory.
- Exit codes: 0 clean, 1 findings, 2 usage error.
- Version: ${VERSION}. A site checks against the version it has installed.`;

// ---------------------------------------------------------------- vocabulary

const normHex = (h) => {
  let x = h.replace('#', '').toUpperCase();
  if (x.length === 3 || x.length === 4) x = [...x].map((c) => c + c).join('');
  return `#${x.slice(0, 6)}`;
};

/** Palette name -> hex, from tokens/core.json. */
const PALETTE = Object.fromEntries(Object.entries(core.color).map(([k, v]) => [k, normHex(v.$value)]));
const PALETTE_HEX = new Set(Object.values(PALETTE));

const familyName = (stack) => stack.split(',')[0].trim().replace(/^['"]|['"]$/g, '');
const TOKEN_FAMILIES = new Set(Object.values(core.font.family).map((t) => familyName(t.$value).toLowerCase()));
const GENERIC_FAMILIES = new Set(
  [
    'serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif',
    'ui-monospace', 'ui-rounded', 'emoji', 'math', 'fangsong', '-apple-system', 'blinkmacsystemfont',
    'inherit', 'initial', 'unset', 'revert', 'revert-layer',
  ],
);

const TEXT_EXT = new Set(['.astro', '.css', '.scss', '.html', '.md', '.mdx', '.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.svg', '.vue']);
const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.avif']);
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', '.astro', '.venv', '.claude', '.wrangler', 'coverage', '.vercel', '.netlify']);
const LOGO_NAME = /(logo|logomark|wordmark|lockup)/i;

const sha = (buf) => createHash('sha256').update(buf).digest('hex');
let logoHashes;
function packageLogoHashes() {
  if (logoHashes) return logoHashes;
  logoHashes = new Map();
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else logoHashes.set(sha(readFileSync(p)), relative(ROOT, p));
    }
  };
  walk(LOGO_DIR);
  return logoHashes;
}

// ---------------------------------------------------------------- rules

/** 1-based line and column of an index in text. */
function position(text, index) {
  const before = text.slice(0, index);
  const line = before.split('\n').length;
  return { line, col: index - before.lastIndexOf('\n') };
}

const lineAt = (text, index) => {
  const start = text.lastIndexOf('\n', index - 1) + 1;
  const end = text.indexOf('\n', index);
  return text.slice(start, end === -1 ? undefined : end);
};

const HEX = /(?<![&\w#])#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g;

function checkHex(text, report) {
  for (const m of text.matchAll(HEX)) {
    const before = text.slice(Math.max(0, m.index - 6), m.index);
    // Anchors: href="#add", markdown ](#fade).
    if (/(href=["']|\]\()$/.test(before)) continue;
    if (!PALETTE_HEX.has(normHex(m[0]))) report(m.index, 'hex', `${m[0]} is not a palette color`);
  }
}

const NAMED_SHIELD_COLORS = /^[a-z]+$/i;

function checkBadges(text, report) {
  for (const m of text.matchAll(/https?:\/\/img\.shields\.io\/[^\s"'`)<>]+/g)) {
    const url = m[0].replace(/[.,;:!?]+$/, '');
    const colors = [];
    const [path, query = ''] = url.split('?');
    const badge = /\/badge\/(.+)$/.exec(path);
    if (badge) {
      // Static badge: label-message-color, with "--" an escaped dash.
      const parts = badge[1].replace(/--/g, '\u0000').split('-');
      if (parts.length >= 2) colors.push(parts.at(-1).replace(/\.(svg|png)$/, ''));
    }
    for (const [k, v] of new URLSearchParams(query.replace(/&amp;/g, '&'))) {
      if (k === 'color' || k === 'labelColor') colors.push(v);
    }
    for (const c of colors) {
      const hex = /^#?([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(c) ? normHex(c) : null;
      if (hex && PALETTE_HEX.has(hex)) continue;
      const what = hex ? `#${c.replace('#', '')}` : NAMED_SHIELD_COLORS.test(c) ? `named color "${c}"` : `"${c}"`;
      report(m.index, 'badge', `badge color ${what} is not a palette color`);
    }
  }
}

function checkFamilies(stack, index, report) {
  if (/var\(/.test(stack)) return;
  for (const raw of stack.split(',')) {
    const name = raw.trim().replace(/^['"]|['"]$/g, '').replace(/\s*!important$/, '');
    if (!name) continue;
    const key = name.toLowerCase();
    if (!TOKEN_FAMILIES.has(key) && !GENERIC_FAMILIES.has(key)) {
      report(index, 'font', `font family "${name}" is not a font token`);
    }
  }
}

function checkFonts(text, report) {
  for (const m of text.matchAll(/font-family\s*:\s*([^;}"\n]+)/gi)) checkFamilies(m[1], m.index, report);
  // SVG and HTML attribute form: font-family="Georgia, serif".
  for (const m of text.matchAll(/font-family\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) checkFamilies(m[1] ?? m[2], m.index, report);
  for (const m of text.matchAll(/\bfont-\[([^\]]+)\]/g)) checkFamilies(m[1].replace(/_/g, ' '), m.index, report);
  for (const m of text.matchAll(/fonts\.googleapis\.com\/css2?\?[^\s"')]+/g)) {
    const query = m[0].split('?')[1].replace(/&amp;/g, '&');
    for (const [k, v] of new URLSearchParams(query)) {
      if (k === 'family') checkFamilies(v.split(':')[0], m.index, report);
    }
  }
}

/** Color name (semantic for the theme, then palette) -> opaque hex, or null. */
function colorLookup(theme) {
  const semantic = theme ? resolveTheme(theme).color : {};
  return (name) => {
    const v = semantic[name] ?? PALETTE[name];
    return v && /^#[0-9a-fA-F]{6}$/.test(v) ? normHex(v) : null;
  };
}

function judgePair(fg, bg, lookup, theme, index, report) {
  const a = lookup(fg);
  const b = lookup(bg);
  if (!a || !b) return;
  const pair = `${fg}/${bg}`;
  if (theme && KNOWN_CONTRAST_FAILURES[theme].includes(pair)) return;
  const ratio = contrastRatio(a, b);
  if (ratio < 4.5) report(index, 'contrast', `${pair} is ${ratio.toFixed(2)}:1, under WCAG AA 4.5:1`);
}

function checkContrast(text, theme, report) {
  const lookup = colorLookup(theme);
  // Tailwind classes on one element, grouped by variant prefix (hover:, md:).
  for (const m of text.matchAll(/\bclass(?:Name)?\s*=\s*(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\})/g)) {
    const groups = new Map();
    for (const cls of (m[1] ?? m[2] ?? m[3]).split(/\s+/)) {
      const i = cls.lastIndexOf(':');
      const variant = cls.slice(0, i + 1);
      const util = cls.slice(i + 1);
      const c = /^(text|bg)-([a-z][a-z0-9-]*)$/.exec(util);
      if (!c) continue;
      const g = groups.get(variant) ?? {};
      g[c[1]] = c[2];
      groups.set(variant, g);
    }
    for (const g of groups.values()) if (g.text && g.bg) judgePair(g.text, g.bg, lookup, theme, m.index, report);
  }
  // CSS rules setting both color and background from tokens.
  for (const m of text.matchAll(/\{([^{}]*)\}/g)) {
    const fg = /(?<![-\w])color\s*:\s*var\(--color-([a-z0-9-]+)\)/.exec(m[1]);
    const bg = /background(?:-color)?\s*:\s*var\(--color-([a-z0-9-]+)\)/.exec(m[1]);
    if (fg && bg) judgePair(fg[1], bg[1], lookup, theme, m.index + fg.index + 1, report);
  }
}

/** Every finding in one text. */
export function auditText(text, file, { theme } = {}) {
  const findings = [];
  const report = (index, rule, message) => {
    if (lineAt(text, index).includes('ds-audit-ignore')) return;
    findings.push({ file, ...position(text, index), rule, message });
  };
  checkHex(text, report);
  checkBadges(text, report);
  checkFonts(text, report);
  checkContrast(text, theme, report);
  return findings;
}

// A logo file outside the package passes only as an exact copy under public/,
// where favicons and share images need stable URLs. A hash match catches drift.
function auditLogo(path, file) {
  if (resolve(path).startsWith(LOGO_DIR + sep)) return [];
  const finding = (message) => [{ file, line: 1, col: 1, rule: 'logo', message }];
  const known = packageLogoHashes().get(sha(readFileSync(path)));
  const inPublic = file.split(sep).includes('public');
  if (known) return inPublic ? [] : finding(`copy of ${known} outside public/; import it from @backchain/design-system/assets/logos/`);
  if (LOGO_NAME.test(path.split(sep).at(-1))) {
    return finding('logo file that is not an exact copy of a mark in @backchain/design-system/assets/logos/');
  }
  return [];
}

function* walk(path) {
  const st = statSync(path);
  if (!st.isDirectory()) return yield path;
  for (const name of readdirSync(path).sort()) {
    if (SKIP_DIRS.has(name)) continue;
    yield* walk(join(path, name));
  }
}

/** Audit files and directories. Returns findings sorted by file and line. */
export function audit(paths, { theme, cwd = process.cwd() } = {}) {
  if (theme && !THEMES.includes(theme)) throw new Error(`Unknown theme ${theme}; use ${THEMES.join(' or ')}`);
  const findings = [];
  for (const p of paths) {
    for (const file of walk(resolve(cwd, p))) {
      const ext = extname(file).toLowerCase();
      const rel = relative(cwd, file) || file;
      if (IMAGE_EXT.has(ext)) findings.push(...auditLogo(file, rel));
      if (TEXT_EXT.has(ext)) findings.push(...auditText(readFileSync(file, 'utf8'), rel, { theme }));
    }
  }
  return findings.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.col - b.col);
}

// ---------------------------------------------------------------- output

const cell = (s) => String(s).replace(/[\r\n]+/g, ' ').replace(/\|/g, '\\|').replace(/</g, '&lt;');

export function toMarkdown(findings, { theme } = {}) {
  const head = `# ds-audit\n\nChecked against @backchain/design-system ${VERSION}${theme ? `, ${theme} theme` : ''}.\n\n`;
  if (!findings.length) return `${head}No findings.\n`;
  const rows = findings.map((f) => `| ${cell(f.file)} | ${f.line} | ${f.rule} | ${cell(f.message)} |`);
  return `${head}## Findings\n\n| File | Line | Rule | Message |\n|---|---|---|---|\n${rows.join('\n')}\n\n${findings.length} finding${findings.length === 1 ? '' : 's'}.\n`;
}

// Escape as @actions/core does: messages carry text from scanned files, and an
// unescaped newline would let that text issue its own workflow commands.
const escData = (v) => String(v).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
const escProp = (v) => escData(v).replace(/:/g, '%3A').replace(/,/g, '%2C');
const annotate = (f) =>
  `::error file=${escProp(f.file)},line=${f.line},col=${f.col},title=${escProp(`ds-audit ${f.rule}`)}::${escData(f.message)}`;

function main(argv) {
  const opts = { theme: undefined, github: false };
  const paths = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') return (console.log(HELP), 0);
    if (a === '--llms') return (console.log(LLMS), 0);
    if (a === '--github') opts.github = true;
    else if (a === '--theme') opts.theme = argv[++i];
    else if (a.startsWith('--theme=')) opts.theme = a.slice(8);
    else if (a.startsWith('-') && a !== '-') return (console.error(`ds-audit: unknown option ${a}\n\n${HELP}`), 2);
    else paths.push(a);
  }
  if (opts.theme && !THEMES.includes(opts.theme)) {
    console.error(`ds-audit: unknown theme ${opts.theme}; use ${THEMES.join(' or ')}`);
    return 2;
  }
  let findings;
  try {
    if (paths.includes('-')) {
      findings = auditText(readFileSync(0, 'utf8'), '<stdin>', opts);
      findings.push(...audit(paths.filter((p) => p !== '-'), opts));
    } else {
      const targets = paths.length ? paths : ['src', 'public'].filter((d) => { try { return statSync(d).isDirectory(); } catch { return false; } });
      findings = audit(targets.length ? targets : ['.'], opts);
    }
  } catch (err) {
    console.error(`ds-audit: ${err.message}`);
    return 2;
  }
  const md = toMarkdown(findings, opts);
  if (opts.github) {
    for (const f of findings) console.log(annotate(f));
    if (process.env.GITHUB_STEP_SUMMARY) {
      try { appendFileSync(process.env.GITHUB_STEP_SUMMARY, md); } catch (err) { console.error(`ds-audit: step summary: ${err.message}`); }
    }
    console.error(findings.length ? `ds-audit: ${findings.length} finding(s)` : 'ds-audit: no findings');
  } else {
    process.stdout.write(md);
  }
  return findings.length ? 1 : 0;
}

// npm runs bins through a .bin symlink, so compare real paths.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
