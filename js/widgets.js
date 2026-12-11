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

/* ---------- schematic maturation curves (peak ages come from the module JSON) ---------- */
export function maturation({ ages, labels, note }) {
  const id = "mt" + Math.random().toString(36).slice(2, 7);
  return {
    html: `<figure class="widget" id="${id}"><figcaption>When does the cortex reach its peak thickness?</figcaption>
      <div class="fig tall"><svg role="img" aria-label="Schematic: cortical thickness rises then falls with age; the ADHD curve peaks at ${ages.adhd} years and the comparison curve at ${ages.td} years"></svg></div>
      <div class="legend2"><span><i class="sw c2"></i>${labels.td}</span><span><i class="sw c1"></i>${labels.adhd}</span></div>
      <p class="fb">${note}</p></figure>`,
    mount(root) {
      const s = root.querySelector("#" + id + " svg");
      const draw = () => {
        const W = s.clientWidth || 320, H = s.clientHeight || 190, a0 = 5, a1 = 18, X = a => 34 + (a - a0) / (a1 - a0) * (W - 50), Y = v => H - 26 - v * (H - 44);
        const curve = peak => { let p = ""; for (let i = 0; i <= 100; i++) { const a = a0 + (a1 - a0) * i / 100, v = 0.85 - 0.0105 * (a - peak) ** 2; p += (i ? "L" : "M") + X(a).toFixed(1) + "," + Y(Math.max(0.05, v)).toFixed(1); } return p; };
        const ticks = [6, 8, 10, 12, 14, 16, 18].map(a => `<text x="${X(a)}" y="${H - 8}" class="t" text-anchor="middle">${a}</text>`).join("");
        s.innerHTML = `<line x1="34" x2="${W - 10}" y1="${H - 26}" y2="${H - 26}" class="axis"/>${ticks}
          <text x="${W - 12}" y="${H - 30}" class="t" text-anchor="end">age, years</text>
          <text x="38" y="14" class="t">thickness (schematic)</text>
          <path d="${curve(ages.td)}" class="l2"/><path d="${curve(ages.adhd)}" class="l1"/>
          <line x1="${X(ages.td)}" x2="${X(ages.td)}" y1="${Y(0.85)}" y2="${H - 26}" class="tick2"/><line x1="${X(ages.adhd)}" x2="${X(ages.adhd)}" y1="${Y(0.85)}" y2="${H - 26}" class="tick1"/>
          <circle cx="${X(ages.td)}" cy="${Y(0.85)}" r="5" class="d2"/><circle cx="${X(ages.adhd)}" cy="${Y(0.85)}" r="5" class="d1"/>`;
      };
      new ResizeObserver(draw).observe(s); draw();
    },
  };
}

/* ---------- dot + CI chart (efficacy SMDs, IRRs) ---------- */
/* axis: { min, max, ref, refLabel, label, better: { side, text }, ticks, log } */
export function dotci({ title, rows, note, axis }) {
  const { min, max, ref, refLabel, label: axisLabel, better, ticks = [], log = false } = axis;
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
/* drugs: { key: { name, targets: ["dat","net","vmat","rel","a2a"], how } }, from the module JSON */
export function synapse({ drugs, idle, note = "" }, ctx) {
  const id = "sy" + Math.random().toString(36).slice(2, 7);
  const start = drugs[ctx.drug] ? ctx.drug : "none";
  return {
    html: `<figure class="widget" id="${id}"><figcaption>Where each medicine acts at a catecholamine synapse</figcaption>
      <div class="toggle" role="group" aria-label="Medicine">${Object.entries(drugs).map(([k, d], i) => `<button class="chipb" data-drug="${k}" aria-pressed="${k === start}">${d.name}</button>`).join("")}</div>
      <div class="fig syn"><svg viewBox="0 0 360 230" role="img" aria-label="Diagram of a presynaptic terminal releasing dopamine and noradrenaline onto a postsynaptic spine"></svg></div>
      <p class="how" aria-live="polite">Choose a medicine to see its target.</p>${note ? `<p class="fb">${note}</p>` : ""}</figure>`,
    mount(root) {
      const el = root.querySelector("#" + id), s = el.querySelector("svg"), how = el.querySelector(".how");
      const draw = (k, sync = true) => {
        const t = new Set(drugs[k].targets), on = x => t.has(x) ? " on" : "";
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
        how.textContent = drugs[k].how || idle;
        if (sync) ctx.setScene({ drug: k });
      };
      el.addEventListener("click", e => { const b = e.target.closest("[data-drug]"); if (!b) return; el.querySelectorAll("[data-drug]").forEach(x => x.setAttribute("aria-pressed", x === b)); draw(b.dataset.drug); });
      draw(start, false);
    },
  };
}

/* ---------- network chips (state lives in app) ---------- */
export function networks({ nets, note }, ctx) {
  const id = "nw" + Math.random().toString(36).slice(2, 7);
  return {
    html: `<figure class="widget" id="${id}"><figcaption>Show networks on the model</figcaption>
      <div class="toggle">${Object.entries(nets).map(([k, n]) => `<button class="chipb" data-net="${k}" aria-pressed="${ctx.netOn[k]}"><span class="dot" style="background:${n.col}"></span>${n.name}</button>`).join("")}</div>
      <dl class="netlist">${Object.entries(nets).map(([k, n]) => `<div><dt><span class="dot" style="background:${n.col}"></span>${n.name}</dt><dd>${n.what}</dd></div>`).join("")}</dl>
      <p class="fb">${note}</p></figure>`,
    mount(root) {
      const el = root.querySelector("#" + id);
      el.addEventListener("click", e => { const b = e.target.closest("[data-net]"); if (!b) return; ctx.netOn[b.dataset.net] = !ctx.netOn[b.dataset.net]; b.setAttribute("aria-pressed", ctx.netOn[b.dataset.net]); ctx.setScene({}); });
    },
  };
}

/* ---------- cortex finding toggle ---------- */
export function cortexmap({ options: opts, note }, ctx) {
  const id = "cx" + Math.random().toString(36).slice(2, 7);
  return {
    html: `<figure class="widget" id="${id}"><figcaption>What to show on the model</figcaption>
      <div class="toggle" role="group">${Object.entries(opts).map(([k, v]) => `<button class="chipb" data-cx="${k}" aria-pressed="${ctx.cx === k}">${v}</button>`).join("")}</div>
      <p class="fb">${note}</p></figure>`,
    mount(root) {
      const el = root.querySelector("#" + id);
      el.addEventListener("click", e => { const b = e.target.closest("[data-cx]"); if (!b) return; el.querySelectorAll("[data-cx]").forEach(x => x.setAttribute("aria-pressed", x === b)); ctx.setScene({ cx: b.dataset.cx }); });
    },
  };
}

/* ---------- schematic inverted U with a slider (zones and words come from the module JSON) ---------- */
/* spec: { title, x, y, start, zones: [{ to, label, text }], note } */
export function invertedu({ title, x, y, start = 0.5, zones, note = "" }) {
  const id = "iu" + Math.random().toString(36).slice(2, 7);
  const zoneAt = v => zones.find(z => v <= z.to) || zones[zones.length - 1];
  return {
    html: `<figure class="widget" id="${id}"><figcaption>${title}</figcaption>
      <div class="fig"><svg role="img" aria-label="${title}: ${y}, plotted against ${x}"></svg></div>
      <input type="range" min="0" max="1" step="0.01" value="${start}" aria-label="${x}">
      <p class="how" aria-live="polite"></p>${note ? `<p class="fb">${note}</p>` : ""}</figure>`,
    mount(root) {
      const el = root.querySelector("#" + id), r = el.querySelector("input"), s = el.querySelector("svg"), how = el.querySelector(".how");
      let last = null;
      const perf = v => Math.exp(-((v - 0.5) ** 2) / 0.06);
      const draw = () => {
        const v = +r.value, W = s.clientWidth || 320, H = s.clientHeight || 170, X = a => 14 + a * (W - 28), Y = p => H - 26 - p * (H - 50);
        let path = ""; for (let i = 0; i <= 100; i++) path += (i ? "L" : "M") + X(i / 100).toFixed(1) + "," + Y(perf(i / 100)).toFixed(1);
        let lo = 0; const bands = zones.map(z => { const b = `<text x="${X((lo + z.to) / 2)}" y="${H - 8}" class="t" text-anchor="middle">${z.label}</text>`; lo = z.to; return b; }).join("");
        s.innerHTML = `<line x1="14" x2="${W - 14}" y1="${H - 26}" y2="${H - 26}" class="axis"/>${bands}
          <text x="16" y="12" class="t">${y}</text><text x="${W - 14}" y="${H - 30}" class="t" text-anchor="end">${x}</text><path d="${path}" class="l2"/>
          <line x1="${X(v)}" x2="${X(v)}" y1="${Y(perf(v))}" y2="${H - 26}" class="tick1"/><circle cx="${X(v)}" cy="${Y(perf(v))}" r="6" class="d1"/>`;
        const z = zoneAt(v); r.setAttribute("aria-valuetext", z.label);
        if (z !== last) { how.textContent = `${z.label}: ${z.text}`; last = z; } /* announce only when the zone changes */
      };
      r.addEventListener("input", draw); new ResizeObserver(draw).observe(s); draw();
    },
  };
}

/* ---------- horizontal bars with optional range (rows come from module data) ---------- */
/* data: { title, unit, shortUnit?, decimals?, max, rows: [{ label, value, lo?, hi?, text?, tone? }], note } */
export function bars({ title, unit = "", shortUnit = "", decimals = 0, max = 100, rows, note = "" }) {
  const w = v => Math.max(0, Math.min(100, v / max * 100)).toFixed(2) + "%";
  const num = v => v.toFixed(decimals);
  const val = r => `${num(r.value)}${unit}${r.lo !== undefined ? ` (range ${num(r.lo)} to ${num(r.hi)})` : ""}`;
  return {
    html: `<figure class="widget"><figcaption>${title}</figcaption>
      <div class="hbars" role="img" aria-label="${title}; values listed in the table that follows">${rows.map(r => `<div class="hb${r.tone ? " " + r.tone : ""}">
        <span class="hl">${r.label}</span><span class="bar"><b style="width:${w(r.value)}"></b>${r.lo !== undefined ? `<i class="rg" style="left:${w(r.lo)};width:calc(${w(r.hi)} - ${w(r.lo)})"></i>` : ""}</span><span class="v">${num(r.value)}${shortUnit}</span>
        ${r.text ? `<small>${r.text}</small>` : ""}</div>`).join("")}</div>
      <table class="sr"><caption>${title}</caption><tr><th>Item</th><th>Value</th></tr>${rows.map(r => `<tr><td>${r.label}</td><td>${val(r)}</td></tr>`).join("")}</table>
      ${note ? `<p class="fb">${note}</p>` : ""}</figure>`,
  };
}

/* ---------- simulated reaction-time trace (schematic; parameters come from module JSON) ---------- */
/* spec: { title, n, series: { key: { label, mean, sd, lapseRate, lapseMs } }, lapseLabel?, note } */
export function rttrace({ title, n = 60, series, lapseLabel = "", note = "" }) {
  const id = "rt" + Math.random().toString(36).slice(2, 7);
  const keys = Object.keys(series);
  /* deterministic: the same picture every visit */
  const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  /* Lapses fall on a fixed, evenly spread set of trials, so the average follows from the JSON: mean + lapseRate * lapseMs. */
  const sim = (sp, k) => {
    const u = rng(7 + k * 101), gauss = () => Math.sqrt(-2 * Math.log(u() || 1e-9)) * Math.cos(2 * Math.PI * u());
    const lapses = Math.round(n * sp.lapseRate), at = new Set(Array.from({ length: lapses }, (_, j) => Math.floor((j + 0.5) * n / lapses)));
    return Array.from({ length: n }, (_, i) => {
      const lapse = at.has(i);
      return { v: Math.max(150, sp.mean + sp.sd * gauss() + (lapse ? sp.lapseMs : 0)), lapse };
    });
  };
  const data = Object.fromEntries(keys.map((k, i) => [k, sim(series[k], i)]));
  const stats = rows => { const a = rows.map(r => r.v), m = a.reduce((x, y) => x + y, 0) / a.length; return { m, sd: Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)) }; };
  return {
    html: `<figure class="widget" id="${id}"><figcaption>${title}</figcaption>
      <div class="toggle" role="group" aria-label="Simulated child">${keys.map((k, i) => `<button class="chipb" data-rt="${k}" aria-pressed="${i === keys.length - 1}">${series[k].label}</button>`).join("")}</div>
      <div class="fig"><svg role="img" aria-label="Simulated reaction times, one bar per trial"></svg></div>
      <div class="stat" aria-live="polite"><span><b class="m"></b>average response time</span><span><b class="s"></b>trial-to-trial spread (SD)</span></div>${lapseLabel ? `<p class="fb"><i class="sw c1"></i> ${lapseLabel}</p>` : ""}
      ${note ? `<p class="fb">${note}</p>` : ""}</figure>`,
    mount(root) {
      const el = root.querySelector("#" + id), s = el.querySelector("svg");
      let cur = keys[keys.length - 1];
      const top = Math.max(...Object.values(data).flat().map(r => r.v)) * 1.05;
      const draw = () => {
        const a = data[cur], W = s.clientWidth || 320, H = s.clientHeight || 170, bw = (W - 40) / n, Y = v => H - 22 - v / top * (H - 34);
        const st = stats(a); el.querySelector(".m").textContent = Math.round(st.m) + " ms"; el.querySelector(".s").textContent = Math.round(st.sd) + " ms";
        s.setAttribute("aria-label", `Simulated reaction times for ${series[cur].label}: average ${Math.round(st.m)} ms, spread ${Math.round(st.sd)} ms`);
        s.innerHTML = `<line x1="34" x2="${W - 4}" y1="${H - 22}" y2="${H - 22}" class="axis"/>
          <line x1="34" x2="${W - 4}" y1="${Y(st.m)}" y2="${Y(st.m)}" class="tick2"/>
          <text x="2" y="${Y(st.m) + 4}" class="t">mean</text><text x="${W - 4}" y="${H - 6}" class="t" text-anchor="end">trial</text>
          ${a.map((r, i) => `<rect x="${(34 + i * bw).toFixed(1)}" y="${Y(r.v).toFixed(1)}" width="${Math.max(1, bw - 1.5).toFixed(1)}" height="${(H - 22 - Y(r.v)).toFixed(1)}" class="${r.lapse ? "rtl" : "rtb"}"/>`).join("")}`;
      };
      el.addEventListener("click", e => { const b = e.target.closest("[data-rt]"); if (!b) return; cur = b.dataset.rt; el.querySelectorAll("[data-rt]").forEach(x => x.setAttribute("aria-pressed", x === b)); draw(); });
      new ResizeObserver(draw).observe(s); draw();
    },
  };
}

/* ---------- icon arrays: the same 1,000-person grid for every benefit and harm ---------- */
/* spec: { title, window, what, arrays: [{ label, count, tone? }], note } ; count is out of 1,000 */
export function icons({ title, window: span = "", what = "", arrays, note = "" }) {
  const N = 1000, COLS = 40, P = 10, S = 8;
  const grid = count => {
    let on = "", off = "";
    for (let i = 0; i < N; i++) {
      const x = (i % COLS) * P, y = Math.floor(i / COLS) * P, sq = `M${x},${y}h${S}v${S}h-${S}z`;
      if (i < count) on += sq; else off += sq;
    }
    return { on, off };
  };
  const said = a => `about ${a.count.toLocaleString("en-US")} of 1,000${what ? " " + what : ""}`;
  return {
    html: `<figure class="widget icons"><figcaption>${title}${span ? `<span class="span">Out of 1,000 people in each group, over ${span}</span>` : ""}</figcaption>
      <div class="iarr">${arrays.map(a => { const g = grid(a.count); return `<div class="ia${a.tone ? " " + a.tone : ""}">
        <p class="il">${a.label}</p>
        <svg viewBox="0 0 ${COLS * P - (P - S)} ${(N / COLS) * P - (P - S)}" role="img" aria-label="${a.label}: ${said(a)}"><path class="off" d="${g.off}"/><path class="on" d="${g.on}"/></svg>
        <p class="ic"><b>${a.count.toLocaleString("en-US")}</b> of 1,000${what ? " " + what : ""}</p></div>`; }).join("")}</div>
      ${note ? `<p class="fb">${note}</p>` : ""}</figure>`,
  };
}

/* ---------- options compared on the same points (cells arrive with citations already resolved) ---------- */
/* spec: { title, cols: [..], rows: [{ h, cells: [..] }], footer } */
export function options({ title, cols, rows, footer = "" }) {
  return {
    html: `<figure class="widget optab"><figcaption>${title}</figcaption>
      <div class="tscroll"><table><thead><tr><th scope="col"><span class="sr">Point</span></th>${cols.map(c => `<th scope="col">${c}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(r => `<tr><th scope="row">${r.h}</th>${r.cells.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      ${footer ? `<p class="fb">${footer}</p>` : ""}</figure>`,
  };
}
