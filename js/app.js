import * as W from "./widgets.js";

/* ---------- storage (learner's browser only) ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem("abm:" + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("abm:" + k, JSON.stringify(v)); } catch { /* private mode */ } },
};

/* ---------- state ---------- */
let REFS = {}, INDEX = [], MODS = {}, NAMES = {};
let mode = store.get("mode", "parent");
let view = store.get("view", "reading");
let viewer = null, sceneState = {};
const card = document.getElementById("card");
const $ = s => document.querySelector(s);

const BADGE = { review: "expert review", meta: "meta-analysis", nma: "network meta-analysis", registry: "registry study", cohort: "cohort study", gwas: "genome-wide study", theory: "hypothesis", atlas: "atlas", learning: "education research" };
const NETS = {
  fpn: { name: "Frontoparietal", col: "#d28e05", hex: 0xd28e05, regions: ["mfg", "ifg", "supramarginal"], what: "Flexible, moment-to-moment control" },
  con: { name: "Cingulo-opercular", col: "#9887ef", hex: 0x9887ef, regions: ["acc", "insula", "fop"], what: "Keeping the task set in place" },
  dmn: { name: "Default mode", col: "#00a888", hex: 0x00a888, regions: ["pcc", "precuneus", "angular", "ofc"], what: "Mind-wandering, self-referential thought" },
  dan: { name: "Dorsal attention", col: "#338ced", hex: 0x338ced, regions: ["spl", "precentral"], what: "Directing attention to the outside world" },
};
const netOn = { fpn: true, con: true, dmn: false, dan: false };

/* ---------- citations ---------- */
const citeLabel = r => `${r.short.split(/ et al|,| &/)[0]} ${r.year}`;
const citeHTML = k => REFS[k] ? `<button class="cite" data-ref="${k}" aria-label="Reference: ${REFS[k].short}">${citeLabel(REFS[k])}</button>` : `<span class="cite missing">${k}</span>`;
const cites = s => String(s).replace(/\s*\[@(\w+)\]/g, (_, k) => " " + citeHTML(k));
const refsIn = html => [...new Set([...html.matchAll(/data-ref="(\w+)"/g)].map(m => m[1]))];
function refItem(k) {
  const r = REFS[k];
  const link = r.doi ? `https://doi.org/${r.doi}` : r.pmid ? `https://pubmed.ncbi.nlm.nih.gov/${r.pmid}/` : null;
  const txt = `${r.short}. ${r.title}. <em>${r.journal}</em>${r.volume ? " " + r.volume : ""}${r.pages ? ":" + r.pages : ""}.`;
  return `<li id="r-${k}">${link ? `<a href="${link}" target="_blank" rel="noopener">${txt}</a>` : txt}<span class="badge">${BADGE[r.type] || r.type}</span></li>`;
}

/* ---------- spaced review ---------- */
const DAYS = [0, 1, 3, 7, 21, 60];
const qid = (m, i) => `${m}:${i}`;
function record(id, correct) {
  const r = store.get("rv:" + id, { box: 0 });
  r.box = correct ? Math.min(r.box + 1, DAYS.length - 1) : 0;
  r.due = Date.now() + (correct ? DAYS[r.box] * 864e5 : 10 * 60e3);
  store.set("rv:" + id, r); updateReviewCount();
}
function dueItems() {
  const out = [];
  for (const m of Object.values(MODS)) m.quiz.forEach((q, i) => { const r = store.get("rv:" + qid(m.id, i), null); if (r && r.due <= Date.now()) out.push({ m, q, i }); });
  return out;
}
function updateReviewCount() { const n = dueItems().length; $("#reviewBtn").textContent = n ? `Review (${n})` : "Review"; }

/* ---------- rendering ---------- */
function renderNav() {
  $("#levels").innerHTML = INDEX.map(e => {
    const done = MODS[e.id] && MODS[e.id].quiz.every((_, i) => store.get("q:" + qid(e.id, i), null) !== null);
    return `<li><button ${e.file ? `data-view="${e.id}"` : "disabled"} aria-current="${e.id === view}"><span class="num">${e.num}</span><span class="nm">${e.short}${e.file ? (done ? `<small class="ok">completed</small>` : "") : "<small>coming</small>"}</span></button></li>`;
  }).join("");
}

function text(sec) { return (mode === "parent" ? sec.parent : sec.trainee).map(p => `<p>${cites(p)}</p>`).join(""); }
function optButtons(q, ans, cls, extra = "") {
  return `<div class="opts">${q.opts.map((o, i) => `<button class="opt ${cls} ${ans !== null ? (i === q.a ? "right" : (i === ans ? "wrong" : "")) : ""}" data-i="${i}" ${extra} ${ans !== null ? 'aria-disabled="true"' : ""}>${o}${ans !== null && i === q.a ? '<span class="sr"> (correct answer)</span>' : ""}</button>`).join("")}</div>`;
}

function renderCard() {
  const m = MODS[view];
  if (!m) return;
  const done = store.get("pred:" + m.id, null);
  const mounts = [];
  const wctx = { setScene, netOn, cx: sceneState.cx || "sub" };
  const widget = spec => {
    let w = null;
    if (spec.type === "overlap") w = W.overlap({ d: spec.d });
    if (spec.type === "subcortical") w = W.subcortical(m.data, wctx);
    if (spec.type === "maturation") w = W.maturation();
    if (spec.type === "networks") w = W.networks(NETS, wctx);
    if (spec.type === "cortexmap") w = W.cortexmap(wctx);
    if (spec.type === "synapse") w = W.synapse(wctx);
    if (spec.type === "dotci") {
      const d = m.data[spec.data];
      const isIRR = spec.data === "outcomes";
      w = W.dotci(isIRR
        ? { title: d.title, rows: d.rows, min: 0.7, max: 1.1, ref: 1, refLabel: "no difference", axisLabel: "Incidence rate ratio", note: cites(d.note), better: { side: "left", text: "← lower with medication" } }
        : { title: d.title, rows: d.rows, min: -0.7, max: 1.3, ref: 0, refLabel: "placebo", axisLabel: "Standardized mean difference", note: cites(m.data.efficacyNote + " [@cortese2018]"), better: { side: "right", text: "more improvement →" } });
    }
    if (!w) return "";
    if (w.mount) mounts.push(w.mount);
    return w.html;
  };
  let h = `<p class="kicker">Module ${m.num} · ${m.level} · about ${m.minutes} min</p><h2>${m.title}</h2>
    <div class="predict"><p><span class="tag">Predict first</span> ${m.predict.q}</p>${optButtons(m.predict, done, "pr")}
    <p class="fb ${done === null ? "hidden" : ""}">${m.predict.fb}</p></div>
    <div id="body" class="${done === null ? "locked" : ""}">`;
  if (done === null) h += `<p class="fb">Make a prediction to open the module. Committing to a guess first helps the answer stick.</p>`;
  else {
    for (const s of m.sections) {
      h += `<section><h3>${s.h}</h3><div class="prose">${text(s)}</div>`;
      for (const spec of [s.widget, ...(s.widgets || [])].filter(Boolean)) h += widget(spec);
      h += `</section>`;
    }
    h += `<h3>Common beliefs, checked</h3>` + m.myths.map(x => `<div class="myth"><p><strong>Common belief:</strong> ${x.belief}</p><p><strong>What the evidence shows:</strong> ${cites(x.evidence)}</p></div>`).join("");
    h += `<h3>Check yourself</h3>` + m.quiz.map((q, i) => {
      const ans = store.get("q:" + qid(m.id, i), null);
      return `<div class="predict"><p>${q.q}</p>${optButtons(q, ans, "qz", `data-q="${i}"`)}<p class="fb ${ans === null ? "hidden" : ""}">${ans === q.a ? "Correct. " : ans === null ? "" : "Not quite. "}${cites(q.why)}</p></div>`;
    }).join("");
    h += `<p class="fb">Answers stay in this browser only. Questions come back for review after a day, then at growing intervals.</p>`;
  }
  const refs = refsIn(h);
  if (refs.length) h += `<h3>References in this module</h3><ol class="refs">${refs.map(refItem).join("")}</ol>`;
  h += `</div>`;
  card.innerHTML = h; card.scrollTop = 0;
  mounts.forEach(f => f(card));
  sceneState = { ...(m.scene || {}), cx: "sub", dset: "all", drug: "none" };
  if (m.scene && m.scene.nets) Object.assign(netOn, m.scene.nets);
  card.querySelectorAll("[data-net]").forEach(b => b.setAttribute("aria-pressed", netOn[b.dataset.net]));
  applyScene();
}

/* ---------- scene presets ---------- */
const lerp = (a, b, t) => { t = Math.max(0, Math.min(1, t)); const c = (x, s) => x >> s & 255; return [16, 8, 0].reduce((acc, s) => acc | Math.round(c(a, s) + (c(b, s) - c(a, s)) * t) << s, 0); };
function setScene(patch) { Object.assign(sceneState, patch); applyScene(); }
function applyScene() {
  const m = MODS[view]; if (!viewer || !m) return;
  const p = sceneState.preset;
  let preset = { camera: "oblique", labels: [], colors: {} };
  let legend = "";
  if (p === "overview") {
    preset = { camera: "oblique", colors: { caudate: 0xb9c9cc, putamen: 0xb9c9cc, thalamus: 0xb9c9cc, amygdala: 0xe4572e }, labels: ["amygdala", "thalamus", "caudate"] };
    legend = "Grey: deep structures inside a see-through cortex · Coral: amygdala, the example in this module";
  }
  if (p === "structure") {
    const set = sceneState.dset || "all";
    const D = m.data.d[set];
    if (sceneState.cx === "sa" || sceneState.cx === "th") {
      const regs = sceneState.cx === "sa" ? ["sfg", "mfg", "ifg", "ofc", "acc", "pcc", "temporal"] : ["fusiform", "temporal"];
      preset = { camera: sceneState.cx === "sa" ? "left" : "below", cortex: "glass", colors: Object.fromEntries(regs.map(r => [r, 0xe4572e])), labels: sceneState.cx === "sa" ? ["mfg", "acc", "temporal"] : ["fusiform", "temporal"] };
      legend = sceneState.cx === "sa" ? "Coral: frontal, cingulate and temporal regions where children with ADHD had less surface area on average" : "Coral: fusiform and temporal regions; thinner cortex on average in children with ADHD (temporal pole within the temporal colour)";
    } else {
      const colors = {}, labelText = {};
      for (const [k, d] of Object.entries(D)) { colors[k] = d === null ? 0x7f9196 : lerp(0xf0b49e, 0xc8371a, (Math.abs(d) - 0.1) / 0.1); labelText[k] = `${m.data.names[k]}: ${d === null ? "n.s." : "d " + d.toFixed(2).replace("-", "−")}`; }
      preset = { camera: "oblique", colors, labels: Object.keys(D), labelText, hindbrain: "glass" };
      legend = `<span class="legend">smaller difference <i></i> larger · grey: no difference</span>`;
    }
  }
  if (p === "networks") {
    const colors = {};
    for (const [k, n] of Object.entries(NETS)) if (netOn[k]) n.regions.forEach(r => colors[r] = n.hex);
    preset = { camera: "left", cortex: "glass", colors, labels: [], hindbrain: "glass" };
    legend = Object.entries(NETS).filter(([k]) => netOn[k]).map(([, n]) => `<span><i class="sw" style="background:${n.col}"></i>${n.name}</span>`).join("") || "No networks selected";
  }
  if (p === "circuits") {
    preset = { camera: "oblique", overlay: true, dimOthers: true, colors: { caudate: 0xd28e05, putamen: 0xd28e05, pallidum: 0xb57a10, thalamus: 0x338ced, accumbens: 0xe76624, mfg: 0xd28e05, acc: 0xe76624 }, labels: ["caudate", "pallidum", "thalamus", "accumbens", "vta", "mfg", "acc"] };
    legend = `<span><i class="sw" style="background:#d28e05"></i>Fronto-striatal loop</span><span><i class="sw" style="background:#e76624"></i>Dopamine reward pathway</span>`;
  }
  if (p === "meds") {
    const drug = sceneState.drug || "none";
    const pfc = { mfg: 0xe4572e, ifg: 0xe4572e, ofc: 0xe4572e, acc: 0xe4572e };
    const striatum = { caudate: 0xd28e05, putamen: 0xd28e05, accumbens: 0xd28e05 };
    const colors = drug === "gfc" || drug === "atx" ? pfc : drug === "none" ? { ...pfc, ...striatum } : { ...pfc, ...striatum };
    preset = { camera: "oblique", colors, labels: drug === "gfc" || drug === "atx" ? ["mfg", "acc"] : ["mfg", "caudate", "accumbens"], dimOthers: true };
    legend = drug === "gfc" ? "Coral: prefrontal cortex, where alpha-2A receptors on dendritic spines are the main target"
      : drug === "atx" ? "Coral: prefrontal cortex, where NET blockade raises both noradrenaline and dopamine"
      : `<span><i class="sw" style="background:#e4572e"></i>Prefrontal cortex</span><span><i class="sw" style="background:#d28e05"></i>Striatum, where DAT is dense</span>`;
  }
  viewer.apply(preset);
  $("#legend").innerHTML = legend;
  $("#sceneText").textContent = `Model view: ${m.title}. ${legend.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")}`;
}

/* ---------- events ---------- */
card.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  const m = MODS[view];
  if (b.classList.contains("pr")) { if (store.get("pred:" + m.id, null) === null) { store.set("pred:" + m.id, +b.dataset.i); renderCard(); card.querySelector("#body h3")?.scrollIntoView({ block: "start", behavior: "smooth" }); } return; }
  if (b.classList.contains("qz")) {
    const i = +b.dataset.q, k = "q:" + qid(m.id, i);
    if (store.get(k, null) === null) { const a = +b.dataset.i; store.set(k, a); record(qid(m.id, i), a === m.quiz[i].a); const y = card.scrollTop; renderCard(); card.scrollTop = y; renderNav(); }
    return;
  }
  if (b.dataset.select) { selectKey(b.dataset.select); return; }
  if (b.dataset.ref) { flashRef(card, b.dataset.ref); return; }
});
function flashRef(root, k) {
  const li = root.querySelector("#r-" + k);
  if (li) { li.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); li.classList.add("flash"); setTimeout(() => li.classList.remove("flash"), 1600); }
}
function selectKey(k) { if (!viewer) return; viewer.stopSpin(); viewer.select(viewer.selected === k ? null : k); }

$("#levels").addEventListener("click", e => {
  const b = e.target.closest("button[data-view]"); if (!b) return;
  view = b.dataset.view; store.set("view", view); if (viewer) viewer.select(null); renderNav(); renderCard();
});
const setMode = md => { mode = md; store.set("mode", md); $("#mParent").setAttribute("aria-pressed", md === "parent"); $("#mTrainee").setAttribute("aria-pressed", md === "trainee"); const y = card.scrollTop; renderCard(); card.scrollTop = y; };
$("#mParent").onclick = () => setMode("parent");
$("#mTrainee").onclick = () => setMode("trainee");

/* review dialog */
const dlg = $("#review");
$("#reviewBtn").onclick = () => { renderReview(); dlg.showModal(); };
function renderReview() {
  const items = dueItems();
  const body = dlg.querySelector(".rbody");
  if (!items.length) { body.innerHTML = `<p>Nothing is due for review. Questions you answer come back after a day, then after 3, 7, 21 and 60 days if you keep getting them right.</p>`; return; }
  const { m, q, i } = items[0];
  body.innerHTML = `<p class="kicker">From Module ${m.num}: ${m.title} · ${items.length} due</p><p class="q">${q.q}</p>${optButtons(q, null, "rq", `data-m="${m.id}" data-q="${i}"`)}<p class="fb hidden"></p>`;
}
dlg.addEventListener("click", e => {
  const b = e.target.closest("button.rq"); if (!b || b.getAttribute("aria-disabled")) return;
  const m = MODS[b.dataset.m], i = +b.dataset.q, q = m.quiz[i], a = +b.dataset.i;
  record(qid(m.id, i), a === q.a);
  dlg.querySelectorAll("button.rq").forEach((x, j) => { x.setAttribute("aria-disabled", "true"); if (j === q.a) x.classList.add("right"); else if (j === a) x.classList.add("wrong"); });
  const fb = dlg.querySelector(".rbody .fb"); fb.classList.remove("hidden");
  fb.innerHTML = `${a === q.a ? "Correct. " : "Not quite. "}${cites(q.why)} <button class="chipb next">Next</button>`;
});
dlg.addEventListener("click", e => { if (e.target.closest(".next")) renderReview(); if (e.target.closest(".cite")) { const k = e.target.closest(".cite").dataset.ref; dlg.querySelector(".rbody").insertAdjacentHTML("beforeend", `<ol class="refs">${refItem(k)}</ol>`); } });

/* about dialog */
$("#aboutBtn").onclick = () => $("#about").showModal();
document.querySelectorAll("dialog .close").forEach(b => b.onclick = () => b.closest("dialog").close());

/* ---------- boot ---------- */
async function boot() {
  $("#mParent").setAttribute("aria-pressed", mode === "parent"); $("#mTrainee").setAttribute("aria-pressed", mode === "trainee");
  const [refs, idx] = await Promise.all([fetch("content/references.json").then(r => r.json()), fetch("content/modules/index.json").then(r => r.json())]);
  for (const r of refs.refs) REFS[r.id] = r;
  INDEX = idx.modules;
  const loaded = await Promise.all(INDEX.filter(e => e.file).map(e => fetch("content/modules/" + e.file).then(r => r.json())));
  for (const m of loaded) MODS[m.id] = m;
  if (!MODS[view]) view = "reading";
  renderNav(); renderCard(); updateReviewCount();
  try {
    const vm = await import("./viewer.js"); const createViewer = vm.createViewer; NAMES = vm.NAMES;
    viewer = await createViewer($("#stage"), {
      glbUrl: "assets/brain/allen-brain.glb",
      onProgress: f => { $("#load").textContent = `Loading the 3D brain… ${Math.round(f * 100)}%`; },
      onPick: info => {
        const chip = $("#picked");
        if (!info) { viewer.select(null); chip.hidden = true; return; }
        const k = info.region || info.group;
        viewer.select(["cortex", "white", "other"].includes(k) ? null : k);
        chip.hidden = false; chip.textContent = `${info.label}${info.side ? ` (${info.side})` : ""}`;
      },
    });
    $("#load").remove();
    applyScene();
  } catch (err) {
    console.error(err);
    const l = $("#load"); if (l) l.textContent = "The 3D model could not load in this browser. The text, figures and questions still work.";
  }
}
boot().catch(err => { console.error(err); card.innerHTML = `<p>Content failed to load. If you opened this file directly from disk, serve the folder over http instead (see README).</p>`; });
