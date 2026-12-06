# Contributing content and code

This app teaches clinicians-in-training and well-read parents. Every sentence a reader sees should be accurate, sourced and plainly written. This guide says where things live, how to write them, and what to check before a change goes in.

## Where things live

| What | File |
|---|---|
| Module order, and which modules are built | `content/modules/index.json` |
| A module's text, figures, myths and questions | `content/modules/NN-name.json` |
| Brain networks used by several modules | `content/networks.json` |
| Every reference | `content/references.json` |
| Which atlas part is which structure | `js/atlas-rules.js` |
| 3D scene for each module (camera, colours, legend) | `scene.view` in the module JSON (modules 5, 6 and 8); older presets in `applyScene` in `js/app.js` |
| How each figure is drawn | `js/widgets.js` (drawing only; its words and numbers come from the module JSON) |

## A module file

```jsonc
{
  "id": "structure",            // must match index.json
  "num": 4, "level": "Regions and structure", "title": "Is the ADHD brain smaller?", "minutes": 10,
  "scene": {"view": {"camera": "oblique", "colors": {"accumbens": "#e76624"}, "labels": ["accumbens"], "dimOthers": true, "legend": "Plain-language legend"}},
  "data": { ... figure data, with a "_source" note ... },
  "predict": {"q": "...", "opts": ["...", "..."], "a": 0, "fb": "..."},
  "sections": [
    {"h": "Heading", "parent": ["paragraph", "..."], "trainee": ["paragraph", "..."],
     "widget": {"type": "maturation", ...}}
  ],
  "myths": [{"belief": "...", "evidence": "... [@key]"}],
  "quiz": [{"q": "...", "opts": ["...", "..."], "a": 1, "why": "... [@key]"}]
}
```

- `a` is the index of the right option, counting from 0.
- Every section has both a `parent` and a `trainee` version. Parent text explains; trainee text gives the numbers, design and caveats.
- Figures (`widget` or `widgets`): `overlap`, `subcortical`, `maturation`, `networks`, `cortexmap`, `synapse`, `dotci`, `bars`, `invertedu` (schematic curve with a slider), `rttrace` (simulated reaction times). Look at an existing module for each one's fields. All words, ages, effect sizes and axis settings belong in the JSON, not in `widgets.js`.

## Citations

- Write `[@key]` straight after the claim it supports. The app turns it into a button and builds the module's reference list.
- Add new sources to `content/references.json` with `id`, `short`, `title`, `journal`, `year`, `volume`, `pages`, `doi` and `pmid` where they exist, and `type`, one of: `meta`, `mega`, `nma`, `registry`, `cohort`, `study`, `gwas`, `review`, `theory`, `atlas`, `learning`. The type shows as a badge, so pick the design of the paper itself.
- Check each number against the paper's own tables, not its abstract or a review that quotes it. If only the abstract was available, say so in `docs/REVIEW-*.md`.
- Every section's parent and trainee text, and every myth, needs at least one citation. The tests enforce this.

## House style

- Plain words first, the term second ("the brain's pumps, called transporters").
- Group findings are averages. Say how big a difference is, and never imply a scan or test diagnoses one child.
- Observational results are associations. Name the design ("a registry study", "a cross-sectional comparison").
- No em dashes and no double dashes. Use commas, colons, full stops or brackets. The tests check this.
- British or American spelling, but keep a module consistent with itself.
- Quiz questions test understanding, not recall of a number. Each `why` explains the answer and cites its source.

## Before you open a pull request

1. `npm install`, then `npm test`. All checks must pass.
2. Open the app (`python3 -m http.server 8000`, then http://localhost:8000) and read your module in both Parent and Trainee mode.
3. For a new or changed fact, note the source and the table or page in the pull request.
4. Content changes need a clinical reviewer's approval before merging.

GitHub runs the same checks plus a real-browser test on every push. Screenshots of each module are attached to the workflow run.

## Licences

Code you contribute is MIT licensed (`LICENSE`); teaching content is CC BY-NC 4.0 (`LICENSE-CONTENT.md`).
