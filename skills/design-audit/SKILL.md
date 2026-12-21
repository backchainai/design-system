---
name: design-audit
description: Checks a website or README against the @backchain/design-system tokens and reports off-brand values. It flags hex colors outside the palette, shields.io badge colors, font families outside the font tokens, low-contrast text and background pairs the tokens don't document, and logo files that aren't exact copies of the package's marks. Use when changing styles, colors, fonts, images, or badges in backchain-ai, dev-krough-org, or the ckrough GitHub profile, before opening a design PR, when the "design-audit" PR check fails, or when asked whether a page is on-brand.
---

# design-audit

`ds-audit` is a Node script shipped with `@backchain/design-system`. It checks source files against the tokens of the package version it runs from. This skill says which version to run, how to read the report, and how to fix each kind of finding.

## Run it

| Where | Command |
|---|---|
| backchain-ai | `npx ds-audit --theme backchain` |
| dev-krough-org | `npx ds-audit --theme chris-krough` |
| ckrough-github-io (no `node_modules`) | `node "${CLAUDE_SKILL_DIR}/../../scripts/audit.mjs" --theme chris-krough README.md assets` |
| Any other file or pasted text | `node "${CLAUDE_SKILL_DIR}/../../scripts/audit.mjs" <path>`, or `-` to read stdin |

In the two sites, use `npx ds-audit`. It runs the package version the site pins in `package.json`, which is the version its pull-request check uses. The plugin's copy can be newer than that pin.

With no paths, it scans `src/` and `public/`. `--theme` enables contrast checks on semantic class pairs like `text-structure bg-surface`. `ds-audit --llms` describes the output, and `ds-audit --help` lists every option.

Exit codes: `0` means no findings, `1` means findings, `2` means a usage error. The report is markdown on stdout: a `## Findings` table with File, Line, Rule and Message columns.

## Fix findings by rule

| Rule | Fix |
|---|---|
| `hex` | Replace the literal with a token: a Tailwind class from the site's preset (`text-structure`, `bg-foundation`), or `var(--color-*)` in CSS. If no token fits, the design needs a new token in this package. Don't add a literal. |
| `badge` | Use a palette hex without the `#` in the shields.io URL. For the profile, use `labelColor=243848` (slate-deep) and `color=A35945` (coral-deep). |
| `font` | Use `var(--font-*)` or the font tokens' families: Inter for content, Outfit for the wordmark and logos, JetBrains Mono for code. Generic fallbacks such as `system-ui` and `sans-serif` are fine. |
| `contrast` | Use one of the pairs the tokens document: `TEXT_PAIRS` in `scripts/build-tokens.mjs`. The decorative accent (`accent`, `coral`) is never text. |
| `logo` | A mark outside the package passes only as a byte-identical copy under `public/`, where favicons and share images need fixed URLs. Copy the file from `@backchain/design-system/assets/logos/` again. If the mark is missing there, add it to the package from `~/Documents/professional/brand/assets/`. Never redraw or recolor a mark. |

A `ds-audit-ignore` comment on a line suppresses that line's findings. Add one only with the operator's approval, and say why in the comment.

## Generating on-brand pages

To design a new page rather than check one, read the "Backchain Design System" artifact (https://claude.ai/artifact/4KD38qyyRGeNmkkgBp1cr7). `/design-sync` generates it from this repository, and it carries both themes: `backchain` is the default, and `chris-krough` applies through `data-theme="chris-krough"`. Never design from the "Chris Krough Design System" artifact or from the pinned September "Backchain Design System". Both are stale exports.
