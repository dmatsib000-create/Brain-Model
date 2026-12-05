# ADHD Brain Model: design plan (draft for review)

Status: draft v0.1, 5 Dec 2026. Nothing beyond the small prototype in `prototype/` is built yet.

## 1. Goal

An interactive, well-cited 3D model of the brain in ADHD that teaches what the neuroscience does and does not show. Two audiences:

- **Advanced parents**, for example physicians whose children have ADHD. They want the real science, explained without jargon walls, and help answering "what is different about my child's brain?" honestly.
- **Medical students and residents** (pediatrics, psychiatry, DBP, family medicine). They need mechanism, pharmacology, how to read the imaging and genetics literature, and how to explain it to families.

The single most important teaching message: **ADHD findings are real but small, group-level, heterogeneous, and not diagnostic.** No scan, gene or EEG diagnoses ADHD in an individual (Faraone 2024). Every view in the app should make that visible rather than bury it in a disclaimer.

## 2. Conceptual spine: levels of analysis

Koirala et al. (Nat Rev Neurosci 2024), one of the papers in David's folder, organizes ADHD neurobiology by spatial scale. The app uses that as its navigation and as the camera's "zoom":

| Level | What the learner sees | Core sources |
|---|---|---|
| Behaviour and cognition | Executive functions (inhibition, working memory, shifting), reward/delay, arousal, attention lapses | Miyake 2000; Diamond 2013; Braithwaite 2026; Koirala 2024 |
| Brain-wide networks | Frontoparietal, cingulo-opercular, default mode, dorsal/ventral attention; DMN interference; the "global" view | Castellanos & Proal 2012; Sonuga-Barke & Castellanos 2007; Mooney 2024; Cortese 2021 |
| Circuits | Cortico-striato-thalamo-cortical loops; mesolimbic reward (VTA to accumbens) | Arnsten 2012; Koirala 2024 |
| Regions and structure | ENIGMA subcortical and cortical effect sizes; maturational delay | Hoogman 2017, 2019; Shaw 2007 |
| Synapse and neurochemistry | Dopamine and noradrenaline, inverted-U, signal/noise; medication targets | Arnsten 2012; Del Campo 2011; Faraone 2018 |
| Genes and environment | Heritability ~74-80%, polygenic (27 loci), CNVs, confounded environmental correlates | Faraone 2019, 2024; Demontis 2023 |
| Development and lifespan | Delayed cortical maturation; effects largest in children; persistence | Shaw 2007; Hoogman 2017, 2019 |
| Treatment | Mechanisms, efficacy, real-world outcomes, brain effects of medication | Cortese 2018; Zhang 2025; Faraone 2018, 2024 |

## 3. Learning design

Built on well-supported adult-learning and cognitive-science principles, each tied to a concrete feature:

- **Problem-centred and relevant** (adult learning). Each module opens with a question a parent or resident actually asks: "Is my child's brain smaller?", "Why does a stimulant calm a hyperactive child?", "Should we get an MRI?"
- **Predict, then reveal.** Learners commit to a prediction before the model shows the finding (e.g. "Which structure has the largest ENIGMA effect?"). Prediction and retrieval drive retention (Roediger & Karpicke 2006; Dunlosky 2013).
- **Retrieval practice and spacing.** 2-4 short questions with explanatory feedback after each module; a "revisit" queue that brings items back on later visits (Cepeda 2006). Stored only in the learner's browser.
- **Multimedia principles** (Mayer): one idea per view, the 3D highlight synced with the text that names it (signalling, spatial contiguity), narration-length text, no decorative clutter, segmented 5-10 minute modules.
- **Refutation of misconceptions.** Explicit "common belief / what the evidence shows" cards, for example "ADHD is a dopamine deficiency" or "stimulants shrink the brain".
- **Effect-size literacy.** A reusable widget that turns a Cohen's d into overlapping distributions and "the chance a random child with ADHD has a smaller structure than a random child without". This is the main guard against over-interpretation.
- **Two depths, one model.** A Parent / Trainee toggle changes text depth, adds pharmacology detail, primary-literature excerpts and board-style questions for trainees. Same 3D scene and citations for both.
- **3D where it earns its place.** 3D visualization improves spatial anatomy knowledge (Yammine & Violato 2015, d about 0.5 for spatial knowledge; Triepels 2020). Use it for spatial relationships (striatum, loops, networks); use 2D for distributions, timelines and synapses.

## 4. Module outline (first full version)

0. **How to read brain findings** (10 min). Group vs individual; effect sizes; why small studies mislead; why there is no diagnostic scan.
1. **Executive functions and their networks.** Unity and diversity of EF; frontoparietal and cingulo-opercular systems; early development (Fiske & Holmboe 2019); EF as cost-benefit control, linking to reward (Braithwaite 2026).
2. **Circuits: fronto-striatal loops and reward.** Animated CSTC loop; VTA to nucleus accumbens; delay aversion.
3. **Networks: attention lapses and the default mode.** DMN interference hypothesis; the null spatial-convergence meta-analyses; the newer whole-brain "polyneuro" view.
4. **Structure: what ENIGMA found.** Structures coloured by effect size, with child vs adult toggle; cortical surface area; maturational delay (Shaw 2007).
5. **Chemistry: dopamine and noradrenaline.** Inverted-U; signal vs noise; why the "deficiency" story is too simple.
6. **Genes and environment.** Twin heritability vs SNP heritability; 27 loci; CNVs; why maternal smoking dropped out in sibling designs.
7. **Medications in the brain.** Methylphenidate (DAT/NET blockade), amphetamine (plus VMAT2 and release), atomoxetine and viloxazine (NET), guanfacine and clonidine (alpha-2A). Efficacy and real-world outcomes; what is and is not known about medication and brain structure.
8. **Putting it together** (cases). A parent asks about an MRI; a resident explains a stimulant to a sceptical family; a teen asks whether ADHD is "real".

## 5. 3D approach

- **Engine:** three.js (MIT), loading GLB meshes; OrbitControls; picking to select structures; camera "zoom" between levels.
- **Primary anatomy:** HuBMAP Human Reference Atlas 3D brain (GLB, about 141 structures, built from the Allen Human Reference Atlas-3D, Ding 2016), **CC BY 4.0**, stated on the HRA library page and NIH 3D. Needs a check that caudate, putamen, accumbens, thalamus, amygdala, hippocampus and cerebellum are present as named nodes.
- **Gap fillers:** Allen HRA-3D 2020 annotation volume (CC BY 4.0) or Harvard-Oxford (CC BY-SA 4.0) to mesh anything missing, such as accumbens or VTA/substantia nigra.
- **Networks:** Schaefer 2018 parcellation (MIT licence) mapped to Yeo 7-network labels, projected onto a cortex mesh we are allowed to ship. Yeo 2011 licence still to confirm.
- **Avoid shipping:** FreeSurfer fsaverage (non-commercial, no redistribution), BigBrain (CC BY-NC-SA), Allen web-viewer content (non-commercial terms). These are linked as "go deeper" resources instead (EBRAINS siibra-explorer, Allen Brain Map, Open Anatomy).
- **Performance and access:** Draco-compressed meshes, target under 10 MB; keyboard navigation and text alternative for every 3D view; respects reduced motion; works on a phone.

The prototype uses simple placeholder shapes at approximate MNI coordinates because the sandbox could not download atlas files. The real atlas meshes are the first build step after approval.

## 6. Citation approach

- Every factual statement in the content carries a citation key that resolves to `content/references.json` (CSL-JSON style: authors, year, journal, DOI, PMID).
- Each citation shows an **evidence badge**: mega-/meta-analysis, RCT or network meta-analysis, large cohort or registry, single study, animal/mechanistic, or hypothesis/model. Learners see at a glance how solid a claim is.
- Numbers (effect sizes, heritability, SMDs) are stored as data with their source, not typed into prose, so one correction updates every view.
- Each module records "evidence last checked" and its reviewer. A yearly review is planned.
- References and DOIs are shown in a panel and exported as a bibliography page.

## 7. Tech stack

- Static site: plain HTML, CSS and ES modules, three.js pinned from a CDN or vendored. No backend, no accounts, no tracking. Progress and the spaced-review queue live in the learner's browser.
- Content in JSON/Markdown files per module, so you or co-authors can edit text and references without touching code.
- Build: none needed for the prototype; Vite later if the codebase grows.
- Hosting: options below. The repo is currently private.

## 8. Decisions for you

1. **Hosting and visibility.** GitHub Pages from a private repo needs a paid GitHub plan; alternatives are making the repo public, or Netlify / Cloudflare Pages (free, can deploy from a private repo). Who should be able to open it at first: you and your residents, or anyone?
2. **Content licence.** Suggest code under MIT and text under CC BY-NC 4.0 (keeps it free for education, attributable). Your call.
3. **Two tracks in one app** (Parent / Trainee toggle) vs two separate apps. I recommend one app with a toggle.
4. **Module priority.** Suggested first build: Module 0 (reading findings), 4 (structure), 1 (EF networks, given your folder's emphasis) and 7 (medications).
5. **Expert review and authorship.** Who reviews content before residents use it, and whether this is headed toward a publication or CME/curriculum evaluation (pre/post knowledge test).
6. **Atlas choice.** HRA/Allen GLB (CC BY 4.0, accurate, less polished look) vs BodyParts3D (CC BY 4.0, artist-style, no accumbens). I recommend HRA/Allen.

## 9. Next steps after approval

1. Pull the HRA brain GLB, confirm structure names, compress, wire into the viewer.
2. Build the content pipeline (module JSON, references, evidence badges).
3. Write Modules 0, 4, 1, 7 at both depths; draft question banks.
4. Pilot with a few residents; measure with a short pre/post retrieval quiz.

## 10. Sources consulted

See `content/references.json` for full citations. David's Drive folder "ADHD Journal Articles Oct-Nov 2026" supplied Faraone 2024, Koirala 2024, Braithwaite 2026, Fiske & Holmboe 2019, Miyake 2000, Diamond 2013 and Zhang 2025. Licence details for 3D sources were read on each source's own page on 5 Dec 2026 and are summarized in `docs/3D-SOURCES.md`.
