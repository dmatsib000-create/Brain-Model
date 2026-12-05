/* 3D viewer: loads the Allen-based HRA brain (CC BY 4.0) and applies teaching "presets".
   Frame after loading: +x = subject's left, +y = superior, +z = anterior (right-handed),
   units = millimetres, origin at the brain's bounding-box centre. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { CSS2DRenderer, CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;

/* Mesh name -> group (deep structures and tissue classes). First match wins. */
const GROUP_RULES = [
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
const UNCERTAIN = /frontal_pole|frontomarginal|paracingulate|perirhinal|atrium_of_lateral_ventricle/;
/* Cortical mesh -> teaching region. First match wins. */
const REGION_RULES = [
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
const pretty = n => n.replace(/^Allen_|^VH_F_/, "").replace(/_[LR]$/, "").replace(/_/g, " ")
  .replace(/\bHTH\b/, "hypothalamus").replace(/^./, c => c.toUpperCase());
const side = n => /_L$/.test(n) ? "left" : /_R$/.test(n) ? "right" : "";

const CAMS = {
  oblique: [230, 120, 250], left: [400, 40, 10], front: [0, 40, 400], top: [0, 410, 10], back: [-60, 90, -390], below: [160, -260, 200],
};

export async function createViewer(stage, { onPick, onProgress, glbUrl }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 1, 4000);
  camera.position.set(...CAMS.oblique);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  stage.appendChild(renderer.domElement);
  renderer.domElement.setAttribute("aria-hidden", "true");
  const lblR = new CSS2DRenderer();
  lblR.domElement.style.cssText = "position:absolute;inset:0;pointer-events:none";
  stage.appendChild(lblR.domElement);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.minDistance = 120; controls.maxDistance = 900;
  controls.autoRotate = !reduce; controls.autoRotateSpeed = 0.5;
  controls.addEventListener("start", () => { controls.autoRotate = false; tween = null; });

  scene.add(new THREE.HemisphereLight(0xf2fbfb, 0x16323a, 1.5));
  const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(200, 300, 260); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fd8e0, 0.8); rim.position.set(-250, 80, -300); scene.add(rim);

  /* ---- load atlas ---- */
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(glbUrl, e => { if (e.lengthComputable && onProgress) onProgress(e.loaded / e.total); });
  const holder = new THREE.Group(); holder.scale.set(-1000, 1000, 1000); /* metres -> mm, and mirror so the frame is right-handed */
  holder.add(gltf.scene); scene.add(holder); holder.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(holder); const c = box.getCenter(new THREE.Vector3());
  holder.position.sub(c); holder.updateMatrixWorld(true);

  const parts = []; const groups = {}; const regions = {};
  const glass = new THREE.MeshStandardMaterial({ color: 0xd5e9eb, transparent: true, opacity: 0.1, roughness: 0.7, depthWrite: false });
  gltf.scene.traverse(o => {
    if (!o.isMesh) return;
    const name = o.name || o.parent?.name || "";
    const g = (GROUP_RULES.find(([, r]) => r.test(name)) || ["other"])[0];
    const unsure = UNCERTAIN.test(name);
    const r = g === "cortex" && !unsure ? (REGION_RULES.find(([, re]) => re.test(name)) || [null])[0] : null;
    o.material = new THREE.MeshStandardMaterial({ color: 0x9fb4b8, roughness: 0.55, metalness: 0.02 });
    o.userData = { name, group: g, region: r, side: side(name), solid: o.material,
      label: unsure ? "Unnamed part (label uncertain in this atlas)" : pretty(name) };
    if (g === "excluded") { o.visible = false; return; }
    const wb = new THREE.Box3().setFromObject(o); o.userData.center = wb.getCenter(new THREE.Vector3());
    parts.push(o);
    (groups[g] ||= []).push(o); if (r) (regions[r] ||= []).push(o);
  });
  /* left-hemisphere centre of each group/region, for labels and pathways */
  const centreOf = list => { const b = new THREE.Box3(); list.forEach(m => b.expandByObject(m)); return b.getCenter(new THREE.Vector3()); };
  const centres = {};
  for (const [k, list] of [...Object.entries(groups), ...Object.entries(regions)]) {
    const left = list.filter(m => m.userData.side === "left");
    centres[k] = centreOf(left.length ? left : list);
  }
  /* VTA is not a separate structure in this atlas: place a marker medial to the left substantia nigra */
  if (centres.sn) { centres.vta = centres.sn.clone(); centres.vta.x *= 0.35; centres.vta.y -= 1; }
  const vta = new THREE.Mesh(new THREE.SphereGeometry(3.2, 24, 16), new THREE.MeshStandardMaterial({ color: 0xe76624, emissive: 0xe76624, emissiveIntensity: 0.4 }));
  vta.position.copy(centres.vta || new THREE.Vector3()); vta.userData = { group: "vta", label: NAMES.vta, side: "left", name: "vta" }; vta.visible = false; scene.add(vta);

  /* ---- labels ---- */
  const labels = {};
  const makeLabel = k => {
    const el = document.createElement("div"); el.className = "lbl"; el.textContent = NAMES[k] || k;
    const o = new CSS2DObject(el); o.position.copy(centres[k]); o.visible = false; scene.add(o); labels[k] = o; return o;
  };

  /* ---- circuit overlay (left hemisphere) ---- */
  const overlay = new THREE.Group(); scene.add(overlay); const particles = [];
  const path = (keys, col, closed, lift = 0) => {
    const pts = keys.map(k => centres[k].clone().add(new THREE.Vector3(0, lift, 0)));
    const curve = new THREE.CatmullRomCurve3(pts, closed, "centripetal");
    overlay.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 1.2, 10, closed), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85, depthTest: false })));
    for (let i = 0; i < 7; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(2, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false }));
      m.renderOrder = 10; m.userData = { curve, t: i / 7 }; overlay.add(m); particles.push(m);
    }
  };
  if (centres.mfg && centres.caudate) {
    path(["mfg", "caudate", "pallidum", "thalamus"], 0xd28e05, true);
    path(["vta", "accumbens"], 0xe76624, false);
    path(["vta", "acc"], 0xe76624, false);
  }
  overlay.children.forEach(o => o.renderOrder = 9); overlay.visible = false;

  /* ---- presets ---- */
  let current = {}, selected = null;
  const BASE = 0x9fb4b8;
  function apply(p = current) {
    current = p;
    const colors = p.colors || {}; const dimOthers = p.dimOthers;
    for (const m of parts) {
      const { group, region } = m.userData;
      const key = region && colors[region] !== undefined ? region : group;
      let col = colors[key];
      const isCortex = group === "cortex";
      let mode = "solid";
      if (group === "white" || group === "ventricle") mode = p.showWhite ? "glass" : "hidden";
      else if (isCortex) mode = col !== undefined ? "solid" : (p.cortex || "glass");
      else if (group === "cerebellum" || group === "brainstem") mode = col !== undefined ? "solid" : (p.hindbrain || "glass");
      else if (dimOthers && col === undefined) mode = "faint";
      const hot = selected && (selected === region || selected === group);
      m.visible = mode !== "hidden";
      if (mode === "glass") { m.material = glass; m.renderOrder = 2; continue; }
      m.material = m.userData.solid;
      m.renderOrder = 0;
      m.material.color.setHex(col !== undefined ? col : BASE);
      m.material.transparent = mode === "faint"; m.material.opacity = mode === "faint" ? 0.35 : 1; m.material.depthWrite = mode !== "faint";
      m.material.emissive.setHex(hot ? 0xffffff : 0x000000); m.material.emissiveIntensity = hot ? 0.28 : 0;
    }
    vta.visible = !!p.overlay;
    overlay.visible = !!p.overlay;
    for (const k of Object.keys(labels)) labels[k].visible = false;
    const show = new Set([...(p.labels || []), ...(selected ? [selected] : [])]);
    for (const k of show) { if (!centres[k]) continue; const l = labels[k] || makeLabel(k); l.visible = true; l.element.classList.toggle("hot", k === selected); l.element.textContent = (p.labelText && p.labelText[k]) || NAMES[k] || k; }
    if (p.camera && p.camera !== appliedCam) { fly(p.camera); appliedCam = p.camera; }
  }
  let appliedCam = "oblique";

  /* ---- camera fly ---- */
  let tween = null;
  function fly(name) {
    const to = new THREE.Vector3(...(CAMS[name] || CAMS.oblique));
    if (reduce) { camera.position.copy(to); controls.target.set(0, 0, 0); return; }
    tween = { from: camera.position.clone(), to, t: 0, tf: controls.target.clone() };
  }

  /* ---- picking ---- */
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(); let down = null;
  renderer.domElement.addEventListener("pointerdown", e => down = [e.clientX, e.clientY]);
  renderer.domElement.addEventListener("pointerup", e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
    const r = renderer.domElement.getBoundingClientRect();
    mouse.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(mouse, camera);
    const pickable = [...parts.filter(m => m.visible && m.material !== glass), ...(vta.visible ? [vta] : [])];
    const hit = ray.intersectObjects(pickable, false)[0];
    onPick && onPick(hit ? hit.object.userData : null);
  });

  /* ---- loop ---- */
  const size = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); lblR.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(stage); size();
  const clock = new THREE.Clock();
  let onScreen = true;
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(stage);
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.1);
    if (!onScreen || document.hidden) return;
    if (tween) {
      tween.t = Math.min(1, tween.t + dt / 1.1); const k = tween.t < .5 ? 2 * tween.t * tween.t : 1 - Math.pow(-2 * tween.t + 2, 2) / 2;
      camera.position.lerpVectors(tween.from, tween.to, k); controls.target.lerpVectors(tween.tf, new THREE.Vector3(), k);
      if (tween.t >= 1) tween = null;
    }
    controls.update();
    if (overlay.visible) particles.forEach(p => { if (!reduce) p.userData.t = (p.userData.t + dt * 0.1) % 1; p.position.copy(p.userData.curve.getPointAt(p.userData.t)); });
    renderer.render(scene, camera); lblR.render(scene, camera);
  });

  return {
    apply,
    select(k) { selected = k; apply(); },
    get selected() { return selected; },
    fly, has: k => !!centres[k],
    stopSpin() { controls.autoRotate = false; },
    structureCount: parts.length,
  };
}
