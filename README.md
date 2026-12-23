# design-system

One design system for three surfaces: [backchain.ai](https://backchain.ai), [dev.krough.org](https://dev.krough.org), and the [ckrough GitHub profile](https://github.com/ckrough). A brand change is made here once and reaches each surface through a reviewed version bump.

## How it is put together

| Layer | What it holds | Where |
|---|---|---|
| Core | Palette, type scale, spacing, radius, shadow, motion, z-index, layout widths | `tokens/core.json` |
| Theme | Semantic color names (`foundation`, `structure`, `muted`, `link`, `border-subtle`, ...) mapped onto the palette | `tokens/themes/*.json` |
| Components | `ck-*` styles that read only token custom properties, with Astro and React markup over the same classes | `src/styles/components.css`, `src/astro/`, `src/react/` |

Two themes ship:

- **`backchain`**: near-black canvas (`night`), cream headings, silver body text, coral accents. Cards sit on `night-light`.
- **`chris-krough`**: dark slate canvas, cream text, coral accents. Cards sit on `slate-deep`.

Both are dark, and both use the same fonts and components. Accent text (link hover, section labels) is `coral-light` so it meets WCAG AA, and error messages use `error-text`, never `error`, which is too dark for either canvas.

On these canvases use a `-cream` mark, which has a transparent background:

- `backchain-lockup-horizontal-tagline-knockout-cream.png`: wolf, wordmark, and tagline
- `backchain-lockup-horizontal-plain-knockout-cream.png`: wolf and wordmark, no tagline
- `backchain-logomark-knockout-cream.png`: wolf only
- `backchain-wordmark-plain-cream.png`: wordmark only

The `-light` marks and the other `-knockout` marks are for light backgrounds.

Fonts are Inter (text), Outfit (wordmark only), and JetBrains Mono (code), loaded from Google Fonts.

## Using it in a site

Install a tagged release straight from GitHub:

```bash
npm install github:backchainai/design-system#v3.2.0
```

Load the brand fonts from Google Fonts by placing the `GoogleFonts` component in `<head>`:

```astro
---
import GoogleFonts from '@backchain/design-system/astro/GoogleFonts.astro';
---
<head>
  <GoogleFonts />
</head>
```

Import one brand stylesheet:

```css
@import '@backchain/design-system/chris-krough.css';
```

Use the matching Tailwind v3 preset for layout utilities:

```js
import brand from '@backchain/design-system/tailwind/chris-krough';
export default { presets: [brand], content: ['./src/**/*.{astro,html,ts}'] };
```

Use the components in Astro:

```astro
---
import Hero from '@backchain/design-system/astro/Hero.astro';
---
<Hero headline="Discover Where AI Works" ctaText="Talk to us" ctaLink="/contact/" />
```

React consumers import from `@backchain/design-system/react`.

## Exports

| Path | Contents |
|---|---|
| `./backchain.css`, `./chris-krough.css` | Core tokens, the theme on `:root`, base element styles, and component styles in one file |
| `./css/core.css`, `./css/theme-<name>.css`, `./css/themes.css`, `./css/base.css`, `./css/components.css` | The same layers separately; `themes.css` scopes both themes by `[data-brand="<name>"]` |
| `./fonts.css` | One `@import` of the Google Fonts stylesheet, for a page that links it directly, such as a design preview. Do not bundle it into a site stylesheet: browsers ignore an `@import` that follows other rules. |
| `./tailwind/<name>` | Tailwind v3 preset: the palette, the theme's semantic colors, and namespaced scales (see below) |
| `./tokens/<name>.json` | Resolved token values for tooling |
| `./astro/<Component>.astro` | Astro components |
| `./react` | React components and their types |
| `./assets/*` | Brand marks |
| `ds-audit` (bin) | The design audit, below |

## Tailwind preset names

The preset only adds utilities; it never replaces a Tailwind default, so `text-sm`, `leading-relaxed`, and `rounded-md` keep their stock values. A test fails if a key collides with a default.

| Family | Keys | Example utility |
|---|---|---|
| Colors | palette (`cream`, `slate`, `coral-deep`, ...) and semantic (`foundation`, `structure`, `muted`, `link`, ...) | `bg-foundation`, `text-coral-deep` |
| Font family | `brand` (Outfit), `content`, `heading`, `body`, `mono` | `font-content` |
| Font size | `display`, `h1`–`h4`, each with its line height | `text-h2` |
| Letter spacing | `brand-tight`, `brand-wide` | `tracking-brand-wide` |
| Spacing | `space-xs` … `space-3xl` | `py-space-xl` |
| Radius | `radius-sm`, `radius-md`, `radius-lg`, `pill` | `rounded-radius-sm` |
| Shadow | `elevation-sm` … `elevation-xl` | `shadow-elevation-md` |
| Motion | durations `fast`, `default`, `slow`, `xslow`; easings `brand-out`, `brand-in-out` | `duration-default` |
| Layout | max widths `content`, `layout`; heights `header-sm`, `header-lg`; `touch` min size | `max-w-layout` |

## Checking a site against the system

`ds-audit` checks source files against the tokens of the installed version and prints a markdown report:

```bash
npx ds-audit --theme backchain          # scans src/ and public/
npx ds-audit --theme chris-krough README.md assets
```

| Rule | Fails on |
|---|---|
| `hex` | A color literal that is not a palette value |
| `badge` | A shields.io badge color that is not a palette value |
| `font` | A font family outside the font tokens (generic fallbacks pass) |
| `contrast` | A text and background pair on one element under WCAG AA 4.5:1, unless the tokens document it (`--theme` adds semantic names) |
| `logo` | A logo file that is not a byte-identical copy, under `public/`, of a mark in `assets/logos/` |

It exits 1 on any finding, so a pull-request check can fail on it. Each site runs it as a GitHub Actions job:

```yaml
- run: npx ds-audit --theme backchain --github
```

`--github` prints error annotations on the diff and writes the report to the job summary. A `ds-audit-ignore` comment on a line suppresses that line. `ds-audit --help` lists every option.

## Claude Code plugin

This repository is also a Claude Code plugin marketplace. Its `design-system` plugin carries two skills:

- `design-audit` runs `ds-audit` and explains how to fix each finding.
- `github-profile` edits the ckrough GitHub profile README within GitHub's HTML limits and the `chris-krough` palette.

```text
/plugin marketplace add backchainai/design-system
/plugin install design-system@backchain-design-system
```

## Changing the system

1. Edit `tokens/core.json`, a theme file, or `src/styles/components.css`. Components never carry a literal color: add a semantic token to both themes instead.
2. Run `npm test`. The tests check that every token a component uses exists in both themes, that no literal colors crept in, and that text pairs meet WCAG AA.
3. Open a pull request. After merge, tag a release; each site picks it up through a Dependabot pull request.

## Known contrast gaps

One pair falls below WCAG AA (4.5:1). The tests list it so it does not go unnoticed, and fail if it is fixed without updating the list.

| Theme | Text on background | Ratio | Where it shows |
|---|---|---|---|
| both | `on-accent` on `accent-hover` | 3.75 | Primary button text while hovered |

## What does not belong here

This repository is public. Brand strategy (positioning, audience, voice guides) stays out of it.

## Development

```bash
npm install     # also builds dist/
npm test        # token and contrast tests
npm run typecheck
npm run build   # dist/: CSS, Tailwind presets, token JSON, React bundle
```

## License

Apache License 2.0. See [LICENSE](LICENSE) for the full text.

Copyright (C) 2026 Backchain LLC

Inter, Outfit, and JetBrains Mono are served by Google Fonts under the SIL Open Font License; this repository does not redistribute them. The brand marks in `assets/` are trademarks of Backchain LLC; per section 6 of the license, it grants no rights to use them.
