# design-sync notes

Repo-specific facts for `/design-sync` runs against `@backchain/design-system`.

## Build

- Package shape (no Storybook). The React entry is `dist/react/index.js`, so the driver runs with `--entry ./dist/react/index.js --node-modules ./node_modules`.
- `package.json` carries `"types": "./dist/react/index.d.ts"` only so the converter finds component types: it reads `types`/`typings`, not `exports["./react"].types`. Removing it drops discovery to 0 components (`[ZERO_MATCH]`).
- `buildCmd` runs `.design-sync/build-css.mjs` after `npm run build`. It writes `dist/design-sync.css`, the `cssEntry`: the Google Fonts `@import`, `dist/backchain.css` (backchain on `:root`), and `dist/css/themes.css` with each `[data-brand="x"]` also matching `[data-theme="x"]`, so the artifact lists both themes.
- Install with `npm ci --cache "$TMPDIR/npm-cache"`. In `.ds-sync/`, install `playwright@1.63.0`: it pins chromium build 1243, which is cached in `~/Library/Caches/ms-playwright/`.
- The render check and capture listen on a local port, which the Bash sandbox refuses (`listen EPERM`). Run the driver with the sandbox off, or allow local binding.
- Headless chromium's Google Fonts requests fail intermittently here (`net::ERR_INVALID_HANDLE`). That makes `page.goto` time out on `networkidle` for some cards. A rerun clears it; it's not a fault of the design system.

## Previews

- First sync (2026-12-21) scope was "placeholders only", by the operator's choice. Only AccentBar and SectionLabel have authored previews, because their floor cards rendered as near-blank (`[RENDER_BLANK]`). The other 12 ship the floor card and can be authored on any later sync.

## Known render warns

- `[RENDER_THIN]` on ExperienceItem, ProjectCard, Stat: their floor-card render fills required string props with the component name. Expected until their previews are authored.

## Re-sync risks

- `dist/design-sync.css` inlines `fonts/fonts.css`'s `@import` by regex. If that file stops having one `@import url(...)`, the script throws.
- `build-css.mjs` assumes themes are scoped as `[data-brand="<name>"]` in `dist/css/themes.css`. If `scripts/build-tokens.mjs` changes that selector, the artifact loses its theme list silently: check the layout line `theme(s): backchain, chris-krough`.
- `.design-sync/conventions.md` names tokens and props by hand. Revalidate it against `ds-bundle/_ds_bundle.css` and `components/index.d.ts` after any token or prop rename.
