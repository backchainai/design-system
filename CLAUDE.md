# CLAUDE.md

Guidance for Claude Code in this repository.

## What this is

`@backchain/design-system`: the one design system behind backchain.ai (`backchainai/backchain-ai`), dev.krough.org (`ckrough/dev-krough-org`), and the ckrough GitHub profile (`ckrough/ckrough`). Owned by Backchain LLC, public, Apache-2.0. The sites install it from GitHub at a release tag; they never copy token values.

## Layout

- `tokens/core.json`: palette and every scale. DTCG-style leaves (`{"$value": ...}`). Palette values must match `~/Documents/professional/brand/visual-identity/design_tokens.json`; entries tagged `"$extension": {"source": "dev-krough-org"}` were added from the dark component library dev.krough.org shipped, and those tagged `"backchain-ai"` from the backchain.ai landing page.
- `tokens/themes/{backchain,chris-krough}.json`: semantic color names. Values are aliases, `{color.name}` or `{color.name}/0.1` for alpha. Both themes define the same names.
- `scripts/build-tokens.mjs`: Node built-ins only. Writes `dist/` (CSS layers, one bundle per brand, Tailwind v3 presets, resolved JSON). `tsup` then builds `dist/react/`.
- `scripts/audit.mjs`: `ds-audit`, the package's one `bin`. Node built-ins only; it imports the token helpers from `build-tokens.mjs`, which is why `scripts` is in `files`. Markdown on stdout, `--github` for annotations, exit 1 on findings. Sites run it as a GitHub Actions PR check against the version they pin.
- `.claude-plugin/` and `skills/`: this repository is a Claude Code marketplace (`backchain-design-system`) whose one plugin, `design-system`, is the repository root. Skills: `design-audit` (runs `ds-audit`) and `github-profile` (the ckrough profile README; it never touches the hand-designed banner). Keep `plugin.json`'s `version` equal to `package.json`'s.
- `src/styles/components.css`: `ck-*` component styles. Only `var(--*)` references, never a literal color.
- `src/astro/`, `src/react/`: markup over the same `ck-*` classes. Keep the two in step: a prop or variant added to one goes in the other. Astro components ship as source (`./astro/*` export) and must not rely on Tailwind classes, since consuming sites only scan their own `src/`.
- Fonts come from Google Fonts, never from files in this repository. `src/astro/GoogleFonts.astro` emits the preconnects and stylesheet link for sites' `<head>`; `fonts/fonts.css` is the same URL as one `@import`, for pages that link it directly (React previews). The tests hold the two URLs equal and require every `font.family` token to be requested.
- `.design-sync/`: state for `/design-sync`. `artifact.json` names the target, `config.json` the build, `build-css.mjs` the stylesheet it publishes, `conventions.md` the usage notes shown on the artifact, `previews/` the hand-written component cards, and `NOTES.md` the quirks, including why `package.json` carries a top-level `types` field. `.design-sync/.cache/` and `.ds-sync/` are local scratch and gitignored.
- `assets/logos/`: Backchain marks copied from `~/Documents/professional/brand/assets/backchain/` (light, dark, knockout, cream). `backchain-wordmark-plain-cream.png` is the exception: the `-dark` wordmark with its slate background made transparent, letters unchanged. Never recolor or redraw a mark.

## Claude design system

This repository is the source of the **Backchain Design System** artifact on claude.ai (https://claude.ai/artifact/4KD38qyyRGeNmkkgBp1cr7, slug `1ad638c7-4434-4fd2-b584-47cdefae5b7c`). One artifact carries both themes: `backchain` is the default, and `chris-krough` applies with `data-theme="chris-krough"` on `<html>`. Design work for either surface starts from it. The artifact is generated, so its page is read-only: change this repository, then run `/design-sync` from its root. `/design-sync` is a built-in Claude Code command that only the operator can start; it runs the sandbox-off steps `NOTES.md` lists. The "Chris Krough Design System" artifact and the pinned September "Backchain Design System" are one-time exports from 2026-09-20 and are not synced.


- **Public repository.** Brand strategy never lands here: `brand_foundation.md`, `audience_strategy.md`, the voice guides, logo briefs, positioning notes.
- **Contrast.** `scripts/build-tokens.mjs` lists every text pair (`TEXT_PAIRS`) and the known WCAG AA failures (`KNOWN_CONTRAST_FAILURES`); the tests enforce both and `ds-audit` accepts them. A token change that alters a pair's pass/fail state must update that list and the README's "Known contrast gaps" table in the same commit.
- **Releases.** Bump `version` in `package.json` and `.claude-plugin/plugin.json`, merge, then tag `vX.Y.Z` on `main`. Sites move to a new tag through Dependabot pull requests. After a release that changes tokens, components, or fonts, run `/design-sync` so the artifact matches.
- **Voice.** README and docs here are Backchain-owned, so they follow `~/Documents/professional/brand/voice/business_voice-guide.md`.

## Commands

```bash
npm install --cache "$TMPDIR/npm-cache"   # the sandbox cannot write ~/.npm; install also runs the build
npm test
npm run typecheck
npm run build
```

`npm install` needs `registry.npmjs.org` in the command's allowed domains.

## Issue tracker

GitHub Issues on `backchainai/design-system`, with native issue types. Epic: #1 (unify brand surfaces on one design system). The dev.krough.org re-theme is `ckrough/dev-krough-org#25`, a child of #1.
