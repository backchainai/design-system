---
name: github-profile
description: Edits the ckrough GitHub profile README (the ckrough-github-io project, remote ckrough/ckrough) within GitHub's markdown limits and the chris-krough theme. It covers the HTML GitHub allows, badge and shield colors from the palette, image sizing and light and dark rendering, the personal voice, and an audit before the PR. Use when changing the profile's copy, sections, badges, links, or images, or when asked how something will render on github.com/ckrough.
---

# github-profile

The profile is `README.md` in `~/Code/public-presence/ckrough-github-io/`, plus `assets/`. Merging to `main` publishes it immediately to github.com/ckrough, so every change lands through a PR from an `issue-<id>` worktree, as that project's CLAUDE.md says.

## The banner is not yours to change

The operator designed and placed `assets/banner.jpg`, its caption, and its position at the top of the README. Leave all three as they are: don't regenerate, recolor, crop, or replace the banner, and don't wrap it in `<picture>`. If a request seems to need a banner change, ask first.

## What GitHub renders

GitHub sanitizes README HTML. Write markdown, and use only the HTML it keeps:

- **Kept:** `<a>`, `<img>` (`src`, `alt`, `width`, `height`, `align`), `<picture>` and `<source>` (`media`, `srcset`), `<p align>`, `<div align>`, `<br>`, `<sub>`, `<sup>`, `<details>`, `<summary>`, `<table>` and its children, `<kbd>`.
- **Stripped:** `<style>`, `style=""`, `class`, `id`, `<script>`, `<iframe>`, and all CSS. Color, font, and spacing can't be set, so the design system reaches the page only through images and badge colors.

The profile renders in both of GitHub's themes, light and dark. A new image with transparency or dark detail needs a `<picture>` element with a `prefers-color-scheme: dark` source, or a background that reads in both themes. Check the rendered branch in both before merging.

## Images

- Store images in `assets/` and reference them by relative path. GitHub proxies external images, which can then go stale or break.
- Size an image with the `width` attribute, not by resizing it in CSS. Export at twice the displayed width so it stays sharp on high-density screens.
- Keep every file small enough to load fast, ideally well under 1 MB, and give every image `alt` text that says what it shows.

## Badges and shields

Badges are the one place the theme's colors show. Use shields.io with palette hex values, without the `#`:

| Part | Token | Hex |
|---|---|---|
| Label (left side) | `slate-deep` | `243848` |
| Message (right side) | `coral-deep` | `A35945` |
| Alternate message | `slate` | `2F455B` |

Example: `https://img.shields.io/badge/Claude_Code-plugins-A35945?labelColor=243848`. Shields picks white text on these, which passes contrast. Don't use named colors (`blue`, `brightgreen`) or the decorative `coral` (`E07A5F`).

## Voice and facts

- The profile speaks in the Chris Krough voice, first person. Read `~/Documents/professional/brand/voice/personal_voice-guide.md` before drafting any copy, and don't rely on memory for it.
- Take proof points and role history from `~/Documents/professional/.claude/standards/brand-reference.md` and `brand/channels/github_optimization.md`, and keep them consistent with dev.krough.org.

## Before the PR

Run the `design-audit` skill against the README and assets:

```bash
node "${CLAUDE_SKILL_DIR}/../../scripts/audit.mjs" --theme chris-krough README.md assets
```

Fix every finding, then open the PR and check the rendered README on the branch in both light and dark themes.
