# Brain-Model

An interactive, well-cited teaching model of the brain in ADHD for two audiences: advanced parents (for example, physicians whose children have ADHD) and medical students and residents.

**Live site:** [dmatsib000-create.github.io/Brain-Model](https://dmatsib000-create.github.io/Brain-Model/)

## What is here

- `index.html`, `css/`, `js/`: the app. `js/viewer.js` is the 3D viewer, `js/atlas-rules.js` maps atlas part names to structures and regions, `js/widgets.js` draws the 2D teaching figures, `js/app.js` is the page logic.
- `content/modules/*.json`: the teaching text, predictions, myth cards and questions for each module, with Parent and Trainee versions, plus the data and wording of each figure. Edit these to change wording; citations are written as `[@key]`. `content/networks.json` holds the brain networks shared by several modules.
- `content/references.json`: the citation registry. Every `[@key]` resolves here, with DOI, PMID and an evidence type.
- `assets/brain/allen-brain.glb`: the 3D brain (283 labelled parts), from the HuBMAP Human Reference Atlas, derived from the Allen Human Reference Atlas 3D. CC BY 4.0; see `CREDITS.md`.
- `docs/PLAN.md`: the design plan and decisions. `docs/3D-SOURCES.md`: 3D atlas options and licences.
- `tests/`: automatic checks (see below). `CONTRIBUTING.md`: how to add or edit content. `docs/TECH-DEBT.md`: the maintenance plan.

## Modules in this draft

0 How to read brain findings · 1 Executive functions and networks · 2 Circuits and reward · 3 Attention lapses and the default mode · 4 Brain structure · 7 Medications in the brain. Modules 5, 6 and 8 are planned.

## Running it

The app loads its content with `fetch`, so it must be served over http rather than opened as a file:

```
npx http-server -c-1 .
```

Then open the address it prints. Once GitHub Pages is set to deploy from GitHub Actions, the site publishes automatically from `main`, but only after the checks pass.

## Checks

`npm install` then `npm test` runs three sets of checks in a few seconds: every module is well formed and every `[@key]` citation resolves (`tests/content.test.mjs`); every part of the 3D brain is sorted into the right structure and every region the content names exists in the model (`tests/atlas.test.mjs`); and every module opens, quizzes and reviews without errors (`tests/app.test.mjs`). GitHub also runs a real-browser test (`tests/browser.mjs`) on every push and keeps screenshots of each module as a download on the workflow run.

## Licence and credits

Code: MIT (`LICENSE`). Teaching content: CC BY-NC 4.0 (`LICENSE-CONTENT.md`). Concept and clinical direction by David Matsibekker, M.D., F.A.A.P.; 3D atlas and other credits in `CREDITS.md`.

## Important caveat

Findings shown are group-level averages with small effect sizes. Nothing in this model is diagnostic for an individual child.
