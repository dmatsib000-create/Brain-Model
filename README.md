# Brain-Model

An interactive, well-cited teaching model of the brain in ADHD for two audiences: advanced parents (for example, physicians whose children have ADHD) and medical students and residents.

## What is here

- `docs/PLAN.md`: the design plan (audiences, learning design, module outline, 3D approach, citations, tech stack) and the decisions that need an owner.
- `docs/3D-SOURCES.md`: open 3D brain atlases and their licences, with what can and cannot be shipped.
- `content/references.json`: the citation registry. Every claim in the app points to an entry here, with DOI, PMID and an evidence badge.
- `prototype/index.html`: a single-file prototype of three levels (networks, circuits, structure) with a Parent/Trainee toggle, predict-then-reveal questions, misconception cards and an effect-size overlap widget. Brain shapes are placeholders; the full build will use the Allen-based HuBMAP 3D brain (CC BY 4.0).

## Running the prototype

Open `prototype/index.html` in a modern browser with an internet connection (three.js loads from jsDelivr). No build step.

## Licence and credits

Code: MIT (`LICENSE`). Teaching content: CC BY-NC 4.0 (`LICENSE-CONTENT.md`). Concept and clinical direction by David; 3D atlas and other credits in `CREDITS.md`.

## Live site

Once the repo is public and GitHub Pages is set to deploy from GitHub Actions, the site publishes from `main` automatically.

## Important caveat

Findings shown are group-level averages with small effect sizes. Nothing in this model is diagnostic for an individual child.
