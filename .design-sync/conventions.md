## Conventions for building with this system

### Themes: two brands, one component set

The stylesheet carries two themes over the same `ck-*` components:

- `backchain` (default, on `:root`): near-black canvas, cream text, coral accents. Use it for Backchain business pages.
- `chris-krough`: dark slate canvas, cream text, coral accents. Use it for the personal site.

To use `chris-krough`, put `data-theme="chris-krough"` (or `data-brand="chris-krough"`, as the live sites do) on `<html>`. Set it on `<html>`, not on an inner wrapper: `body` paints its background from the theme tokens, so a wrapper alone leaves a near-black page behind a slate block. Never mix the two brands on one page.

No provider or wrapper component is needed. Components only emit `ck-*` class markup, and all styling comes from the stylesheet.

### Styling idiom: semantic tokens through `var(--*)`

There are no utility classes in the artifact. For your own layout glue, use inline styles or your own CSS that reads these tokens. Never use literal hex colors.

| Family | Tokens |
|---|---|
| Semantic color (theme-aware: prefer these) | `--color-foundation` (page), `--color-surface`, `--color-structure` (headings and body text), `--color-muted`, `--color-accent`, `--color-accent-deep`, `--color-on-accent`, `--color-link`, `--color-link-hover`, `--color-label-accent`, `--color-error-text`, `--color-border`, `--color-border-subtle` |
| Type | `--font-heading`, `--font-body`, `--font-mono`, `--font-brand` (Outfit: wordmark only); sizes `--text-display`, `--text-h1`...`--text-h4`, `--text-body`, `--text-sm`, `--text-xs`; `--line-height-tight`, `--line-height-normal`, `--line-height-relaxed`; `--font-weight-regular`...`--font-weight-bold` |
| Space | `--space-xs`, `--space-sm`, `--space-md`, `--space-lg`, `--space-xl`, `--space-2xl`, `--space-3xl` |
| Shape and depth | `--radius-sm`, `--radius-md`, `--radius-lg`, `--radius-pill`; `--shadow-elevation-sm`...`--shadow-elevation-xl` |
| Layout | `--max-width-content`, `--max-width-layout`, `--header-height-sm`, `--min-touch-target` |

Palette tokens (`--color-cream`, `--color-slate`, `--color-coral`, ...) exist, but they do not switch with the theme. Reach for semantic names first. Coral (`--color-accent`) is decorative: use it for rules, bars, and borders, never for body text. Text accents use `--color-label-accent` or `--color-link-hover`.

### Where the truth lives

- `components/bundle.css`: every `ck-*` rule and both themes. Read it before styling around a component.
- `tokens.css` and `tokens.json`: every custom property.
- `components/index.d.ts`: the props of all 14 components. `components/<Name>/README.md` has each component's usage notes.

### Composition

Pages are built from `SiteHeader`, then `Hero`, then sections that each open with `SectionLabel` (an eyebrow plus a coral `AccentBar`), filled with `Card`, `ServiceCard`, `ProjectCard`, `StatGrid`, `ExperienceItem`, `StyledList`, `Badge`, and `Button`, and finally `SiteFooter`. Content is passed as props (`stats`, `items`, `navItems`, `links`, `outcomes`), not as children, except in `Card`, `Badge`, and `Button`.

```jsx
const { SiteHeader, Hero, SectionLabel, StatGrid, Button } = window.BackchainDesignSystem;

<>
  <SiteHeader brand="Backchain" navItems={[{ label: 'Services', href: '/services/', active: true }, { label: 'Contact', href: '/contact/' }]} />
  <Hero headline="Discover Where AI Works" subheadline="Assessments that end in a decision." ctaText="Talk to us" ctaLink="/contact/" />
  <section style={{ maxWidth: 'var(--max-width-layout)', margin: '0 auto', padding: 'var(--space-2xl) var(--space-lg)', display: 'grid', gap: 'var(--space-lg)' }}>
    <SectionLabel eyebrow="Results" />
    <StatGrid stats={[{ value: '12', label: 'Workflows assessed' }, { value: '4 wks', label: 'Typical engagement' }]} />
    <Button variant="primary" href="/contact/">Start a conversation</Button>
  </section>
</>
```
