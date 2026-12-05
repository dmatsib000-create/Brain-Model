# Brain-Model

An interactive, well-cited teaching model of the brain in ADHD for two audiences: advanced parents (for example, physicians whose children have ADHD) and medical students and residents.

## What is here

- `index.html`, `css/`, `js/`: the app. `js/viewer.js` is the 3D viewer, `js/widgets.js` the 2D teaching figures, `js/app.js` the page logic.
- `content/modules/*.json`: the teaching text, predictions, myth cards and questions for each module, with Parent and Trainee versions. Edit these to change wording; citations are written as `[@key]`.
- `content/references.json`: the citation registry. Every `[@key]` resolves here, with DOI, PMID and an evidence type.
- `assets/brain/allen-brain.glb`: the 3D brain (283 labelled parts), from the HuBMAP Human Reference Atlas, derived from the Allen Human Reference Atlas 3D. CC BY 4.0; see `CREDITS.md`.
- `docs/PLAN.md`: the design plan and decisions. `docs/3D-SOURCES.md`: 3D atlas options and licences.
- `prototype/`: the first single-file prototype, kept for reference.

## Modules in this draft

0 How to read brain findings · 1 Executive functions and networks · 2 Circuits and reward · 3 Attention lapses and the default mode · 4 Brain structure · 7 Medications in the brain. Modules 5, 6 and 8 are planned.

## Running it

The app loads its content with `fetch`, so it must be served over http rather than opened as a file:

```
npx http-server -c-1 .
```

Then open the address it prints. Once the repo is public and GitHub Pages is set to deploy from GitHub Actions, it publishes automatically from `main`.

## Licence and credits

Code: MIT (`LICENSE`). Teaching content: CC BY-NC 4.0 (`LICENSE-CONTENT.md`). Concept and clinical direction by David Matsibekker, M.D., F.A.A.P.; 3D atlas and other credits in `CREDITS.md`.

## Important caveat

Findings shown are group-level averages with small effect sizes. Nothing in this model is diagnostic for an individual child.
