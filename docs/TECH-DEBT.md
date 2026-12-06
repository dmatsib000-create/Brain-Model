# Technical debt review, December 2026

Reviewed after the first six modules and the December accuracy review, before modules 5, 6 and 8 are built. Each item is scored as in the engineering tech-debt method: Impact and Risk from 1 to 5, Effort from 1 (small) to 5 (large), and Priority = (Impact + Risk) × (6 − Effort).

The project is small (about 700 lines of JavaScript and 600 lines of content JSON), so the debt is not in size. It is in what makes the next three modules safe to add: checks that catch a broken citation or a mislabelled brain part, and keeping the teaching words in the content files where a clinician reviewer can see them.

## Scored list

| # | Item | Type | Impact | Risk | Effort | Priority | Status |
|---|---|---|---|---|---|---|---|
| 1 | No automated tests; checks lived only in throwaway scripts | Test | 4 | 5 | 2 | 36 | Done |
| 2 | Teaching text and numbers inside JavaScript (drug mechanisms, maturation ages, figure notes, network definitions) where content review would miss them | Code | 4 | 4 | 2 | 32 | Done |
| 3 | No guide for adding content (schema, citation rules, house style, review checklist) | Documentation | 3 | 3 | 1 | 30 | Done |
| 4 | Chart axes and notes special-cased in app.js (a citation was appended in code; outcomes chart detected by name) | Code | 2 | 3 | 1 | 25 | Done |
| 5 | No real-browser check of the 3D view; jsdom cannot run WebGL | Test | 3 | 3 | 2 | 24 | Done in CI; first run to confirm |
| 6 | three.js and fonts load from third-party servers: Google Fonts sees visitors' IP addresses on a site that promises no tracking; no integrity hashes; site breaks if the CDN does | Dependency | 2 | 3 | 2 | 20 | Planned, phase 2 |
| 7 | Preview copy is patched by hand (the GLB as base64, one line of app.js changed) | Infrastructure | 2 | 2 | 1 | 20 | Retire once GitHub Pages is on |
| 8 | 3D scene presets and legends are code in `applyScene` rather than module data | Code | 3 | 3 | 3 | 18 | Partly done: modules 5, 6 and 8 use `scene.view` data; older modules still use code presets |
| 9 | Workflow actions on the retired Node 20 runtime | Infrastructure | 1 | 2 | 1 | 15 | Done |
| 10 | Stale `prototype/` folder still citing a source the review replaced | Code | 1 | 2 | 1 | 15 | Removed (kept in git history) |
| 11 | 3D view needs a mouse or touch; no keyboard way to rotate or pick parts | Accessibility | 2 | 2 | 3 | 12 | Planned, phase 3 (figures already let keyboard users select structures) |
| 12 | Reference tidy-up: 8 references not yet cited, title case varies, Braithwaite 2026 volume and pages pending | Documentation | 1 | 1 | 2 | 8 | Planned, phase 3 |

## What was done in phase 1

- **Tests** (`tests/`, run with `npm test`, 27 checks in about two seconds):
  - Content: every module is well formed, every `[@key]` resolves, every section and myth cites a source, every chart estimate sits inside its confidence interval, and no em dashes reach readers.
  - Atlas: all 283 parts of the Allen-based brain are classified with the viewer's own rules; every teaching region has parts on both sides; every structure or region the content or a 3D scene names exists in the model.
  - App: every module opens in both modes, figures render, quiz and spaced review work, and nothing logs an error.
  - Browser: Chromium on GitHub's runners loads the real 3D brain at desktop and phone sizes, clicks through everything, and saves screenshots.
- **CI**: a Tests workflow runs on every push and pull request. The publish workflow now runs the checks first and publishes only the site files, not tests or tooling.
- **Content out of code**: network definitions moved to `content/networks.json`; drug mechanisms, maturation ages and every figure note moved into the module files with citations; chart axes are data (`data.axes`); the validated cortical regions and their legends are data (`data.cortex`). `js/widgets.js` now only draws.
- **Atlas rules** split into `js/atlas-rules.js`, so they can be tested without a browser.
- **CONTRIBUTING.md** for authors and reviewers.

## Phased plan

**Phase 2, with modules 5, 6 and 8.** Move scene presets into module JSON as each new module is written (item 8), so new modules need no JavaScript. Self-host three.js and the two fonts with integrity hashes, which also removes the Google Fonts request (item 6). Retire the hand-patched preview once GitHub Pages is serving the site (item 7).

**Phase 3, before wider release.** Keyboard controls for the 3D view (arrow keys to rotate, a list to pick a structure) and a check with a screen reader (item 11). Reference tidy-up (item 12).

## Not debt, but open

- Three trainee sentences still need checking against full text (see `docs/REVIEW-2026-12.md`).
- GitHub Pages has to be switched on in the repository settings (Settings, Pages, Source: GitHub Actions) before the publish workflow can succeed.
