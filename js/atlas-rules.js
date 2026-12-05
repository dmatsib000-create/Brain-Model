/* Atlas naming rules: which Allen/HRA mesh belongs to which deep structure or teaching region.
   Pure data and functions (no three.js), so tests can check every mesh name in the GLB. */
/* Mesh name -> group (deep structures and tissue classes). First match wins. */
export const GROUP_RULES = [
  /* Misplaced in this atlas release (centre 5 mm from the midline, inside white matter): hidden. */
  ["excluded", /posteroventral_putamen/],
  ["ventricle", /ventricle|aqueduct|central_canal/],
  ["brainstem", /peduncle|pons|pontine|medulla|inferior_olive|colliculus|pretectal/],
  ["sn", /substantia_nigra/],
  ["white", /white_matter|corpus_callosum|commissure|fornix|_tract_|tract_[LR]$|radiation|optic_chiasm/],
  ["hypothalamus", /HTH|hypothalamus|mammill|zona_incerta/],
  ["caudate", /caudate/],
  ["putamen", /putamen/],
  ["pallidum", /globus_pallidus/],
  ["accumbens", /nucleus_accumbens/],
  ["thalamus", /thalamus|geniculate|centromedian|parafascicular|ventral_posterior_(lateral|medial)_nucleus|pulvinar|habenular|midline_nuclear_complex/],
  ["amygdala", /amygdal|central_nuclear_group|_lateral_nucleus_|basolateral_nucleus|basomedial_nucleus|anterior_cortical_nucleus|posterior_cortical_nucleus|_medial_nucleus_/],
  ["hippocampus", /_of_hippocampus/],
  ["cerebellum", /cerebell|vermis/],
  ["cortex", /gyr|lobule|pole|operculum|cuneus|insul|cingul|piriform|planum|ambiens|parahippocampal|olfactory|rostral|perirhinal|agranular|limen/],
];
/* These labels sit in implausible places in this release (e.g. "frontal pole" at the back of
   the brain), so the meshes stay visible but get no region and no anatomical name. */
export const UNCERTAIN = /frontal_pole|frontomarginal|paracingulate|perirhinal|atrium_of_lateral_ventricle/;
/* Cortical mesh -> teaching region. First match wins. */
export const REGION_RULES = [
  ["mfg", /middle_frontal_gyrus/],
  ["sfg", /superior_frontal_gyrus/],
  ["ifg", /inferior_frontal_gyrus/],
  ["ofc", /orbital_gyrus|gyrus_rectus/],
  ["acc", /cingulate_gyrus_rostral_anterior/],
  ["pcc", /cingulate_gyrus_caudal_posterior|ingulo_parahippocampal_isthmus/],
  ["precuneus", /precuneus/],
  ["angular", /angular_gyrus/],
  ["supramarginal", /supramarginal/],
  ["spl", /supraparietal_lobule/],
  ["insula", /insular|limen_insula/],
  ["fop", /frontal_operculum/],
  ["precentral", /precentral_gyrus/],
  ["postcentral", /postcentral_gyrus|parietal_operculum|paracentral/],
  ["tpole", /temporal_pole/],
  ["mtg", /middle_temporal_gyrus/],
  ["temporal", /(?<!occipito)temporal_gyrus|planum|heschl|transverse_temporal/],
  ["fusiform", /fusiform/],
  ["parahippocampal", /parahippocampal_gyrus|ambiens|perirhinal/],
  ["occipital", /occipital|cuneus|lingual/],
];
export const NAMES = {
  caudate: "Caudate", putamen: "Putamen", pallidum: "Globus pallidus", accumbens: "Nucleus accumbens",
  thalamus: "Thalamus", amygdala: "Amygdala", hippocampus: "Hippocampus", cerebellum: "Cerebellum",
  sn: "Substantia nigra", vta: "Ventral tegmental area (approx.)", hypothalamus: "Hypothalamus", brainstem: "Brainstem",
  mfg: "Middle frontal gyrus (dorsolateral PFC)", sfg: "Superior frontal gyrus", ifg: "Inferior frontal gyrus",
  ofc: "Orbitofrontal cortex", acc: "Anterior cingulate", pcc: "Posterior cingulate", precuneus: "Precuneus",
  angular: "Angular gyrus", supramarginal: "Supramarginal gyrus", spl: "Superior parietal lobule", insula: "Insula",
  fop: "Frontal operculum", precentral: "Precentral gyrus", postcentral: "Postcentral and paracentral cortex",
  temporal: "Temporal cortex", tpole: "Temporal pole", mtg: "Middle temporal gyrus", fusiform: "Fusiform gyrus", parahippocampal: "Parahippocampal cortex", occipital: "Occipital cortex",
};
export const pretty = n => n.replace(/^Allen_|^VH_F_/, "").replace(/_[LR]$/, "").replace(/_/g, " ")
  .replace(/\bHTH\b/, "hypothalamus").replace(/^./, c => c.toUpperCase());
export const side = n => /_L$/.test(n) ? "left" : /_R$/.test(n) ? "right" : "";

/* Classify one mesh name: group, teaching region (cortex only) and a readable label. */
export function classify(name) {
  const group = (GROUP_RULES.find(([, r]) => r.test(name)) || ["other"])[0];
  const unsure = UNCERTAIN.test(name);
  const region = group === "cortex" && !unsure ? (REGION_RULES.find(([, re]) => re.test(name)) || [null])[0] : null;
  return { group, region, unsure, side: side(name), label: unsure ? "Unnamed part (label uncertain in this atlas)" : pretty(name) };
}
