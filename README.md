# design-system

One design system for three surfaces: [backchain.ai](https://backchain.ai), [dev.krough.org](https://dev.krough.org), and the [ckrough GitHub profile](https://github.com/ckrough). A brand change is made here once and reaches each surface through a reviewed version bump.

## How it is put together

| Layer | What it holds | Where |
|---|---|---|
| Core | Palette, type scale, spacing, radius, shadow, motion, z-index, layout widths | `tokens/core.json` |
| Theme | Semantic color names (`foundation`, `structure`, `muted`, `link`, `border-subtle`, ...) mapped onto the palette | `tokens/themes/*.json` |
| Components | `ck-*` styles that read only token custom properties, with Astro and React markup over the same classes | `src/styles/components.css`, `src/astro/`, `src/react/` |

Two themes ship:

- **`backchain`**: cream canvas, charcoal headings, gray body text, coral accents.
- **`chris-krough`**: dark slate canvas, cream text, coral accents. The chromatic inverse of `backchain`: same palette, same fonts, same components.

Fonts are Inter (text), Outfit (wordmark only), and JetBrains Mono (code), all self-hosted under the SIL Open Font License.

## Using it in a site

Install a tagged release straight from GitHub:

```bash
npm install github:backchainai/design-system#v1.0.1
```

Import the fonts and one brand stylesheet:

```css
@import '@backchain/design-system/fonts.css';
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
| `./fonts.css`, `./fonts/*` | Font faces and files |
| `./tailwind/<name>` | Tailwind v3 preset: the palette, the theme's semantic colors, and namespaced scales (see below) |
| `./tokens/<name>.json` | Resolved token values for tooling |
| `./astro/<Component>.astro` | Astro components |
| `./react` | React components and their types |
| `./assets/*` | Brand marks |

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

## Changing the system

1. Edit `tokens/core.json`, a theme file, or `src/styles/components.css`. Components never carry a literal color: add a semantic token to both themes instead.
2. Run `npm test`. The tests check that every token a component uses exists in both themes, that no literal colors crept in, and that text pairs meet WCAG AA.
3. Open a pull request. After merge, tag a release; each site picks it up through a Dependabot pull request.

## Known contrast gaps

These pairs come from the brand source and fall below WCAG AA (4.5:1). The tests list them so none goes unnoticed, and fail if one is fixed without updating the list.

| Theme | Text on background | Ratio | Where it shows |
|---|---|---|---|
| `chris-krough` | `link-hover` (deep coral) on `foundation` | 1.92 | Link hover text |
| `chris-krough` | `label-accent` (deep coral) on `foundation` | 1.92 | Section-label accent text |
| `chris-krough` | `muted` on `surface` | 3.31 | Secondary text inside cards |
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

The fonts in `fonts/` are third-party works under the SIL Open Font License; see the `OFL-*.txt` files beside them. The brand marks in `assets/` are trademarks of Backchain LLC; per section 6 of the license, it grants no rights to use them.
