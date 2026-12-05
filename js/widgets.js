/* 2D teaching widgets. Each widget returns HTML and optionally a mount(el, ctx) function. */
const erf = x => { const t = 1 / (1 + 0.3275911 * Math.abs(x)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
export const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
export const ovl = d => 2 * Phi(-Math.abs(d) / 2);
export const ps = d => Phi(Math.abs(d) / Math.SQRT2);
const pct = x => Math.round(x * 100) + "%";
const fmt = (x, n = 2) => (x < 0 ? "−" : "") + Math.abs(x).toFixed(n);

/* ---------- effect size overlap ---------- */
export function overlap({ d = 0.19, label = "How big is a difference of", groups = ["ADHD group", "Comparison group"], note = "" } = {}) {
  const id = "ov" + Math.random().toString(36).slice(2, 7);
  return {
    html: `<figure class="widget" id="${id}">
      <figcaption>${label} d = <output class="dv">${d.toFixed(2)}</output>?</figcaption>
      <input type="range" min="0.05" max="1.5" step="0.01" value="${d}" aria-label="Effect size, Cohen's d">
      <div class="fig"><svg role="img" aria-label="Two overlapping bell curves showing the chosen effect size"></svg></div>
      <div class="stat"><span><b class="o1"></b>of the two distributions overlap</span><span><b class="o2"></b>chance a randomly chosen member of the first group scores lower than one from the second</span></div>
      ${note ? `<p class="fb">${note}</p>` : ""}</figure>`,
    mount(root) {
      const el = root.querySelector("#" + id), r = el.querySelector("input"), s = el.querySelector("svg");
      const draw = () => {
        const d = +r.value; el.querySelector(".dv").textContent = d.toFixed(2);
        el.querySelector(".o1").textContent = pct(ovl(d)); el.querySelector(".o2").textContent = pct(ps(d));
        const W = s.clientWidth || 320, H = s.clientHeight || 170, lo = -3.6, hi = 3.6 + d, X = x => (x - lo) / (hi - lo) * W, Y = y => H - 22 - y / 0.42 * (H - 32);
        const curve = m => { let p = ""; for (let i = 0; i <= 140; i++) { const x = lo + (hi - lo) * i / 140, y = Math.exp(-((x - m) ** 2) / 2) / Math.sqrt(2 * Math.PI); p += (i ? "L" : "M") + X(x).toFixed(1) + "," + Y(y).toFixed(1); } return p; };
        s.innerHTML = `<path d="${curve(0)}" class="c1"/><path d="${curve(d)}" class="c2"/>
          <line x1="0" x2="${W}" y1="${H - 22}" y2="${H - 22}" class="axis"/>
          <text x="${Math.max(40, X(-1.3))}" y="${H - 6}" class="t" text-anchor="middle">${groups[0]}</text>
          <text x="${Math.min(W - 50, X(d + 1.3))}" y="${H - 6}" class="t" text-anchor="middle">${groups[1]}</text>`;
      };
      r.addEventListener("input", draw); new ResizeObserver(draw).observe(s); draw();
    },
  };
}

/* ---------- ENIGMA subcortical bars ---------- */
export function subcortical(data, ctx) {
  const id = "sc" + Math.random().toString(36).slice(2, 7);
  const sets = Object.keys(data.d), start = sets.includes(ctx.dset) ? ctx.dset : sets[0];
  const rows = set => Object.entries(data.d[set]).map(([k, d]) => `<button class="row ${d === null ? "ns" : ""}" data-select="${k}" aria-label="${data.names[k]}: ${d === null ? "no significant difference" : "d " + fmt(d)}">
      <span>${data.names[k]}</span><span class="bar"><b style="width:${d === null ? 0 : Math.abs(d) / 0.25 * 100}%"></b></span><span class="v">${d === null ? "n.s." : "d " + fmt(d)}</span></button>`).join("");
  return {
    html: `<figure class="widget" id="${id}"><figcaption>Average volume difference, ADHD vs comparison group</figcaption>
      <div class="toggle" role="group" aria-label="Age group">${sets.map(k => `<button class="chipb" data-set="${k}" aria-pressed="${k === start}">${data.setNames[k]}</button>`).join("")}</div>
      <div class="rows">${rows(start)}</div>
      <p class="fb">${data.note}</p></figure>`,
    mount(root) {
      const el = root.querySelector("#" + id);
      el.addEventListener("click", e => {
        const b = e.target.closest("[data-set]"); if (!b) return;
        el.querySelectorAll("[data-set]").forEach(x => x.setAttribute("aria-pressed", x === b));
        el.querySelector(".rows").innerHTML = rows(b.dataset.set); ctx.setScene({ dset: b.dataset.set });
      });
    },
  };
}

/* ---------- schematic maturation curves (Shaw 2007 peak ages) ---------- */
export function maturation() {
  const id = "mt" + Math.random().toString(36).slice(2, 7);
  return {
    html: `<figure class="widget" id="${id}"><figcaption>When does the cortex reach its peak thickness?</figcaption>
      <div class="fig tall"><svg role="img" aria-label="Schematic: cortical thickness rises then falls with age; the ADHD curve peaks at 10.5 years and the comparison curve at 7.5 years"></svg></div>
      <div class="legend2"><span><i class="sw c2"></i>Typically developing: half of cortex had peaked by 7.5 years</span><span><i class="sw c1"></i>ADHD: by 10.5 years</span></div>
      <p class="fb">Schematic shape; only the two ages are data (the median age by which half of cortical points reached peak thickness). Same general pattern, shifted later, most of all in prefrontal cortex.</p></figure>`,
    mount(root) {
      const s = root.querySelector("#" + id + " svg");
      const draw = () => {
        const W = s.clientWidth || 320, H = s.clientHeight || 190, a0 = 5, a1 = 18, X = a => 34 + (a - a0) / (a1 - a0) * (W - 50), Y = v => H - 26 - v * (H - 44);
        const curve = peak => { let p = ""; for (let i = 0; i <= 100; i++) { const a = a0 + (a1 - a0) * i / 100, v = 0.85 - 0.0105 * (a - peak) ** 2; p += (i ? "L" : "M") + X(a).toFixed(1) + "," + Y(Math.max(0.05, v)).toFixed(1); } return p; };
        const ticks = [6, 8, 10, 12, 14, 16, 18].map(a => `<text x="${X(a)}" y="${H - 8}" class="t" text-anchor="middle">${a}</text>`).join("");
        s.innerHTML = `<line x1="34" x2="${W - 10}" y1="${H - 26}" y2="${H - 26}" class="axis"/>${ticks}
          <text x="${W - 12}" y="${H - 30}" class="t" text-anchor="end">age, years</text>
          <text x="38" y="14" class="t">thickness (schematic)</text>
          <path d="${curve(7.5)}" class="l2"/><path d="${curve(10.5)}" class="l1"/>
          <line x1="${X(7.5)}" x2="${X(7.5)}" y1="${Y(0.85)}" y2="${H - 26}" class="tick2"/><line x1="${X(10.5)}" x2="${X(10.5)}" y1="${Y(0.85)}" y2="${H - 26}" class="tick1"/>
          <circle cx="${X(7.5)}" cy="${Y(0.85)}" r="5" class="d2"/><circle cx="${X(10.5)}" cy="${Y(0.85)}" r="5" class="d1"/>`;
      };
      new ResizeObserver(draw).observe(s); draw();
    },
  };
}

/* ---------- dot + CI chart (efficacy SMDs, IRRs) ---------- */
export function dotci({ title, rows, min, max, ref, refLabel, axisLabel, note, better, ticks = [], log = false }) {
  const id = "dc" + Math.random().toString(36).slice(2, 7);
  const table = `<table class="sr"><caption>${title}</caption><tr><th>Item</th><th>Estimate</th><th>95% CI</th></tr>${rows.map(r => `<tr><td>${r.label}</td><td>${r.est}</td><td>${r.lo} to ${r.hi}</td></tr>`).join("")}</table>`;
  return {
    html: `<figure class="widget" id="${id}"><figcaption>${title}</figcaption><div class="dots" role="img" aria-label="${title}; values listed in the table that follows"></div>${table}
      <p class="fb">${note}</p></figure>`,
    mount(root) {
      const el = root.querySelector("#" + id + " .dots");
      /* log axis for ratios, so 0.8 and 1.25 sit the same distance from 1 */
      const f = log ? Math.log : v => v, clamp = v => Math.max(min, Math.min(max, v));
      const pos = v => ((f(clamp(v)) - f(min)) / (f(max) - f(min)) * 100).toFixed(2) + "%";
      el.innerHTML = rows.map(r => {
        const lo = Math.min(r.lo, r.hi), hi = Math.max(r.lo, r.hi);
        const over = (lo < min ? `<i class="ovf l" style="left:0">◂</i>` : "") + (hi > max ? `<i class="ovf r" style="left:100%">▸</i>` : "");
        return `<div class="drow${r.ns ? " ns" : ""}" title="${r.label}: ${r.est} (95% CI ${r.lo} to ${r.hi})">
          <span class="dl">${r.label}</span><span class="track"><i class="ref" style="left:${pos(ref)}"></i><i class="ci" style="left:${pos(lo)};width:calc(${pos(hi)} - ${pos(lo)})"></i>${over}<i class="pt" style="left:${pos(r.est)}"></i></span><span class="dv">${r.est.toFixed(2)}</span></div>`;
      }).join("")
        + (ticks.length ? `<div class="drow tickrow"><span></span><span class="track tk">${ticks.map(t => `<em style="left:${pos(t)}">${String(t).replace("-", "−")}</em>`).join("")}</span><span></span></div>` : "")
        + `<div class="drow axisrow"><span></span><span class="track ax"><em style="left:${pos(ref)}">${refLabel}</em>${better ? `<em class="bt" style="left:${better.side === "left" ? "0" : "auto"};right:${better.side === "right" ? "0" : "auto"}">${better.text}</em>` : ""}</span><span></span></div>
        <p class="axl">${axisLabel}${log ? " (log scale)" : ""}</p>`;
    },
  };
}

/* ---------- synapse diagram with drug selector ---------- */
const DRUGS = {
  none: { name: "No medicine", t: [] },
  mph: { name: "Methylphenidate", t: ["dat", "net"], how: "Blocks the dopamine and noradrenaline transporters (DAT and NET), so both stay in the synapse longer." },
  amph: { name: "Amphetamine", t: ["dat", "net", "vmat", "rel"], how: "Also blocks DAT and NET, and in addition enters the terminal, empties vesicles through VMAT2 and drives release through the transporters." },
  atx: { name: "Atomoxetine, viloxazine", t: ["net"], how: "Block mainly NET. In prefrontal cortex NET also clears dopamine, so dopamine rises there but much less in the striatum. Viloxazine also acts on some serotonin receptors." },
  gfc: { name: "Guanfacine, clonidine", t: ["a2a"], how: "Stimulate alpha-2A receptors on prefrontal dendritic spines, which strengthens network signals. Guanfacine is selective for alpha-2A; clonidine also acts on other alpha-2 subtypes and reduces noradrenaline release, which adds sedation." },
};
export function synapse(ctx) {
  const id = "sy" + Math.random().toString(36).slice(2, 7);
  const start = DRUGS[ctx.drug] ? ctx.drug : "none";
  return {
    html: `<figure class="widget" id="${id}"><figcaption>Where each medicine acts at a catecholamine synapse</figcaption>
      <div class="toggle" role="group" aria-label="Medicine">${Object.entries(DRUGS).map(([k, d], i) => `<button class="chipb" data-drug="${k}" aria-pressed="${k === start}">${d.name}</button>`).join("")}</div>
      <div class="fig syn"><svg viewBox="0 0 360 230" role="img" aria-label="Diagram of a presynaptic terminal releasing dopamine and noradrenaline onto a postsynaptic spine"></svg></div>
      <p class="how" aria-live="polite">Choose a medicine to see its target.</p></figure>`,
    mount(root) {
      const el = root.querySelector("#" + id), s = el.querySelector("svg"), how = el.querySelector(".how");
      const draw = (k, sync = true) => {
        const t = new Set(DRUGS[k].t), on = x => t.has(x) ? " on" : "";
        const dots = n => Array.from({ length: n }, (_, i) => `<circle cx="${120 + (i * 37) % 130}" cy="${108 + (i * 13) % 26}" r="3.2" class="nt"/>`).join("");
        s.innerHTML = `
          <path d="M40,12 C40,70 70,95 180,95 C290,95 320,70 320,12 Z" class="pre"/>
          <text x="180" y="30" class="t" text-anchor="middle">Presynaptic terminal</text>
          <g class="vmat${on("vmat")}"><circle cx="150" cy="62" r="14" class="ves"/><circle cx="210" cy="60" r="14" class="ves"/><text x="180" y="66" class="t s" text-anchor="middle">VMAT2</text></g>
          <g class="tr${on("dat")}"><rect x="70" y="80" width="34" height="18" rx="5"/><text x="87" y="93" class="t s" text-anchor="middle">DAT</text></g>
          <g class="tr${on("net")}"><rect x="256" y="80" width="34" height="18" rx="5"/><text x="273" y="93" class="t s" text-anchor="middle">NET</text></g>
          ${dots(t.size ? 12 : 6)}
          ${t.has("rel") ? `<path d="M87,80 L87,60" class="arr"/><path d="M273,80 L273,60" class="arr rev"/>` : ""}
          <path d="M40,218 C40,160 80,140 180,140 C280,140 320,160 320,218 Z" class="post"/>
          <g class="rc${on("a2a")}"><rect x="160" y="136" width="40" height="16" rx="5"/><text x="180" y="148" class="t s" text-anchor="middle">α2A</text></g>
          <text x="180" y="200" class="t" text-anchor="middle">Postsynaptic spine (prefrontal neuron)</text>`;
        how.textContent = DRUGS[k].how || "Dopamine and noradrenaline are released, act on receptors, then are cleared back into the terminal by DAT and NET.";
        if (sync) ctx.setScene({ drug: k });
      };
      el.addEventListener("click", e => { const b = e.target.closest("[data-drug]"); if (!b) return; el.querySelectorAll("[data-drug]").forEach(x => x.setAttribute("aria-pressed", x === b)); draw(b.dataset.drug); });
      draw(start, false);
    },
  };
}

/* ---------- network chips (state lives in app) ---------- */
export function networks(nets, ctx) {
  const id = "nw" + Math.random().toString(36).slice(2, 7);
  return {
    html: `<figure class="widget" id="${id}"><figcaption>Show networks on the model</figcaption>
      <div class="toggle">${Object.entries(nets).map(([k, n]) => `<button class="chipb" data-net="${k}" aria-pressed="${ctx.netOn[k]}"><span class="dot" style="background:${n.col}"></span>${n.name}</button>`).join("")}</div>
      <dl class="netlist">${Object.entries(nets).map(([k, n]) => `<div><dt><span class="dot" style="background:${n.col}"></span>${n.name}</dt><dd>${n.what}</dd></div>`).join("")}</dl>
      <p class="fb">Networks are drawn by colouring whole gyri, a teaching approximation of maps such as Yeo et al. 2011. Real network borders do not follow gyri.</p></figure>`,
    mount(root) {
      const el = root.querySelector("#" + id);
      el.addEventListener("click", e => { const b = e.target.closest("[data-net]"); if (!b) return; ctx.netOn[b.dataset.net] = !ctx.netOn[b.dataset.net]; b.setAttribute("aria-pressed", ctx.netOn[b.dataset.net]); ctx.setScene({}); });
    },
  };
}

/* ---------- cortex finding toggle ---------- */
export function cortexmap(ctx) {
  const id = "cx" + Math.random().toString(36).slice(2, 7);
  const opts = { sub: "Deep structures", sa: "Cortical surface area (children)", th: "Cortical thickness (children)" };
  return {
    html: `<figure class="widget" id="${id}"><figcaption>What to show on the model</figcaption>
      <div class="toggle" role="group">${Object.entries(opts).map(([k, v]) => `<button class="chipb" data-cx="${k}" aria-pressed="${ctx.cx === k}">${v}</button>`).join("")}</div>
      <p class="fb">Cortical colours mark the regions where the ENIGMA cortex study's child findings held up in a split-half validation check: superior frontal, caudal middle frontal, lateral orbitofrontal, rostral anterior cingulate, posterior cingulate and middle temporal for surface area; fusiform gyrus and temporal pole for thickness. Smaller surface-area differences were found in 24 of 34 regions. Atlas regions only approximate the study's, and colours are not a map of effect sizes.</p></figure>`,
    mount(root) {
      const el = root.querySelector("#" + id);
      el.addEventListener("click", e => { const b = e.target.closest("[data-cx]"); if (!b) return; el.querySelectorAll("[data-cx]").forEach(x => x.setAttribute("aria-pressed", x === b)); ctx.setScene({ cx: b.dataset.cx }); });
    },
  };
}
