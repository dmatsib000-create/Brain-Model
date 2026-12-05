# 3D brain sources: licences and fit (checked 5 Dec 2026)

Each licence below was read on the source's own page. Items marked **unconfirmed** must be checked before anything from them is shipped.

## Can ship with attribution

| Source | Maintainer | Licence | Format | Fit for this app |
|---|---|---|---|---|
| HuBMAP Human Reference Atlas (HRA) 3D brain, male and female (v1.2-1.3) | HuBMAP / HRA; GLB conversion of the Allen Human Reference Atlas-3D (Ding et al., 2016) | CC BY 4.0 (HRA 3D reference library page and NIH 3D entry 20960). The per-organ HTML page also shows a generic "All rights reserved" site footer; treat as boilerplate but note it. | Ready-made GLB, ~141 structures | **Primary choice.** Loads straight into three.js. Structure names still to be confirmed by opening the file. No functional networks. |
| Allen Human Reference Atlas-3D 2020 | Allen Institute | CC BY 4.0 for this dataset (from 1 Sep 2022, per its README). The general Allen Terms of Use are non-commercial, so cite the dataset README, not brain-map.org. | NIfTI annotation volume, 141 structures, 0.5 mm, ICBM 2009b space | Source for meshing any structure missing from the GLB. |
| BodyParts3D | Database Center for Life Science (DBCLS), Japan | CC BY 4.0 since 27 Feb 2025 (older copies say CC BY-SA 2.1 JP). Attribution: "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International". | OBJ, one file per FMA structure | Nicer artist-style look. **No nucleus accumbens, VTA or substantia nigra**, which matter for ADHD reward circuitry. Fallback. |
| Harvard-Oxford atlases (FSL) | FMRIB / Harvard CMA | CC BY-SA 4.0 | NIfTI | Has accumbens. Share-alike would apply to meshes derived from it. |
| Schaefer 2018 parcellation | CBIG (Yeo lab) | MIT | NIfTI, annot | Network overlays (frontoparietal, default mode, attention) via its Yeo 7/17 labels. |
| MNI ICBM152 2009 | McGill BIC | Permissive, keep copyright notice, cite Fonov 2011 | NIfTI / MINC | Reference space only. |
| Brainder "Brain for Blender" | A. Winkler | CC BY-SA 3.0 | OBJ/PLY cortical surfaces with Desikan-Killiany, DKT, Destrieux labels | Possible cortex mesh for network overlays; share-alike applies. |
| Z-Anatomy | Z-Anatomy project | CC BY-SA 4.0; some referenced models NC | Blender | Derived from BodyParts3D; adds little. |

## Link to, do not ship

| Source | Why |
|---|---|
| FreeSurfer fsaverage | Licence limits use to internal non-commercial academic research and bars transfer to third parties. |
| BigBrain | CC BY-NC-SA 4.0. Link via EBRAINS siibra-explorer. |
| Julich-Brain | FSL copy not for commercial use; v3.1 licence on EBRAINS **unconfirmed**. Link via siibra-explorer. |
| HCP-MMP1.0 (Glasser) | HCP Open Access Data Use Terms rather than an open licence. |
| Allen Brain Map viewers and images | Non-commercial terms of use. Good "go deeper" link. |
| SPL/NAC Brain Atlas (Open Anatomy) | "3D Slicer License section B", terms **unconfirmed**. Good "go deeper" link. |
| NIH 3D FSL FIRST subcortical meshes (3DPX-001944) | CC BY-NC-SA 4.0. |
| Scalable Brain Atlas NMM1103 | Neuromorphometrics demo licence. |
| CIT168 subcortical atlas | Licence **unconfirmed**. |

## Web viewers

- three.js (MIT): chosen engine for custom teaching interactions.
- Niivue (BSD-2): strong for volumes and surfaces with overlays; consider for a trainee "real MRI" view later.
- siibra-explorer (Apache-2.0): link out for cytoarchitecture.
- BrainBrowser and Papaya: licence or maintenance status unclear; not planned.

## Still to check before shipping

1. Open the HRA brain GLB and list its node names (caudate, putamen, accumbens, thalamus, amygdala, hippocampus, cerebellum, midbrain).
2. Yeo 2011 network licence file in the CBIG repository.
3. Decide whether the app could ever be commercial; if so, avoid every NC source and weigh share-alike sources.

## Notes from integrating the HRA brain (5 Dec 2026)

- File used: `3d-vh-f-allen-brain.glb` from ccf-releases v2.0 (283 meshes, about 325,000 vertices, 12 MB). Compressed with glTF-Transform (meshopt + quantization) to 4.8 MB without simplifying geometry.
- Coordinates are metres with y up and +z anterior, but left-side structures sit at negative x, so the file is a mirror image of a right-handed anatomical frame. The viewer mirrors x so the subject's left is at +x.
- The two hemispheres are mirror copies.
- Present and usable: caudate (head, body, tail), putamen, nucleus accumbens, both pallidal segments, thalamus and its nuclei, amygdala nuclei, hippocampus, substantia nigra, cerebellum, and about 50 cortical gyri per side.
- Not present: ventral tegmental area. The viewer places a marker medial to the substantia nigra and labels it approximate.
- Label problems: `frontal_pole`, `frontomarginal_gyrus` and `paracingulate_gyrus` sit in anatomically implausible places in this release (for example, "frontal pole" lies posterior and lateral). The app does not use those three labels. Worth reporting to the HRA team.
