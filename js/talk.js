/* Talk mode: a presenter view for walking a family or a group of trainees through ADHD,
   one idea per screen, with the 3D brain beside the text. The talk itself is data
   (content/talks/*.json). Nothing chosen or typed in a talk is stored or sent anywhere:
   beliefs, goals and dates live in memory until the page is closed. */

const LEVELS = ["short", "parent", "trainee"];
const TYPING = el => !!(el && (el.matches?.("input, textarea, select, [contenteditable=true]") || el.isContentEditable));

export function createTalk(talk, deps) {
  const { $, store, cites, refItem, refsIn, buildFigure, showScene, select, onExit, announce } = deps;
  const root = $("#talk"), scr = $("#tScreen"), notes = $("#tNotes"), prog = $("#tProg");
  let level = LEVELS.includes(store.get("talkLevel", "parent")) ? store.get("talkLevel", "parent") : "parent";
  let at = 0, open = false;
  const chosen = new Set();               /* belief topics tapped by the family (memory only) */
  const plan = { goals: ["", "", ""], success: "", review: "" };

  const topicById = Object.fromEntries(talk.topics.map(t => [t.id, t]));
  /* The flow: the "topics" placeholder expands into the topics the family chose, in the order listed.
     A topic with answeredOn gets no screen of its own: the screen that answers it says so instead. */
  const flow = () => talk.screens.flatMap(s => s.kind === "topics" ? talk.topics.filter(t => chosen.has(t.id) && !t.answeredOn).map(t => ({ ...t, kind: "topic" })) : [s]);
  const askedHere = s => talk.topics.filter(t => t.answeredOn === s.id && chosen.has(t.id));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const para = s => (s[level] || s.parent || []).map(p => `<p>${cites(p)}</p>`).join("");

  function render(focus = true) {
    const F = flow();
    at = Math.max(0, Math.min(at, F.length - 1));
    const s = F[at];
    const mounts = [];
    const asked = askedHere(s);
    let h = `<p class="kicker">${s.kind === "topic" ? "Your question" : talk.title}</p><h2 tabindex="-1">${esc(s.h)}</h2>`;
    if (asked.length) h += `<p class="asked"><span class="tag">Your question</span> ${asked.map(t => `“${esc(t.label)}”`).join(", ")}</p>`;
    h += `<div class="prose">${para(s)}</div>`;
    if (s.kind === "beliefs") {
      h += `<div class="beliefs" role="group" aria-label="Ideas you have heard">${talk.topics.map(t => `<button class="chipb big" data-topic="${t.id}" aria-pressed="${chosen.has(t.id)}">${esc(t.label)}</button>`).join("")}</div>
        <p class="fb">${chosen.size ? `${chosen.size} picked. We will come back to ${chosen.size === 1 ? "it" : "each one"} later.` : "Pick none, one or several."}</p>`;
    }
    showScene(s.scene, s.h);
    if (s.figure) { const f = buildFigure(s.figure, talk); if (f) { h += f.html; mounts.push(...f.mounts); } }
    if (s.kind === "plan") {
      h += `<form class="plan" autocomplete="off" onsubmit="return false">
        <fieldset><legend>Goals, in your words</legend>${plan.goals.map((g, i) => `<label>Goal ${i + 1} <input data-plan="goals.${i}" value="${esc(g)}"></label>`).join("")}</fieldset>
        <label>We will know it is working when <input data-plan="success" value="${esc(plan.success)}"></label>
        <label>Check-in date <input type="date" data-plan="review" value="${esc(plan.review)}"></label>
        <p class="fb">Nothing typed here is saved or sent. It appears only on the printed take-home page.</p></form>`;
    }
    if (s.kind === "teachback") h += `<p><button class="ghost big" id="tPrint">Print the take-home page</button></p>`;
    scr.innerHTML = h;
    mounts.forEach(f => f(scr));
    prog.innerHTML = `<span class="sr">Screen </span>${at + 1} / ${F.length}`;
    $("#tPrev").disabled = at === 0; $("#tNext").disabled = at === F.length - 1;
    renderNotes(s);
    scr.scrollTop = 0;
    if (focus) {
      scr.querySelector("h2").focus({ preventScroll: true });
      /* the heading is read on focus, so announce only the position */
      announce(`Screen ${at + 1} of ${F.length}`);
      /* on phones the page scrolls, not the screen: bring the new screen's top into view */
      if (scr.scrollHeight <= scr.clientHeight && root.getBoundingClientRect().top < 0) root.scrollIntoView({ block: "start" });
    }
  }

  function renderNotes(s) {
    const all = [...new Set([...refsIn(scr.innerHTML), ...refsIn(cites((s.trainee || []).join(" ")))])];
    notes.innerHTML = `<h3>Speaker notes</h3>
      ${s.ask ? `<p><strong>Ask:</strong> ${esc(s.ask)}</p>` : ""}
      ${(s.notes || []).length ? `<ul>${s.notes.map(n => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}
      ${level !== "trainee" && s.trainee?.length ? `<h4>For you, in detail</h4>${s.trainee.map(p => `<p>${cites(p)}</p>`).join("")}` : ""}
      ${all.length ? `<h4>Sources on this screen</h4><ol class="refs">${all.map(refItem).join("")}</ol>` : ""}`;
  }

  function setLevel(l) {
    level = l; store.set("talkLevel", l);
    root.querySelectorAll("[data-level]").forEach(b => b.setAttribute("aria-pressed", b.dataset.level === l));
    render(false);
  }
  function go(i) { at = i; render(); }
  function toggleNotes(show = notes.hidden) {
    /* sit below the toolbar, however many rows it wraps to */
    if (show) notes.style.top = matchMedia("(max-width:1000px)").matches ? "" : `${$(".tbar").offsetHeight + 10}px`;
    notes.hidden = !show; $("#tNotesBtn").setAttribute("aria-expanded", show);
  }

  /* ---------- take-home page (printed; never stored) ---------- */
  function takeHome() {
    const plain = s => cites(s).replace(/<button class="cite"[^>]*>(.*?)<\/button>/g, "($1)");
    const shown = flow().filter(s => s.takeaway);
    const used = new Set();
    for (const s of flow()) for (const p of [...(s.short || []), ...(s.parent || [])]) refsIn(cites(p)).forEach(k => used.add(k));
    for (const r of talk.options.rows) for (const c of r.cells) refsIn(cites(c)).forEach(k => used.add(k));
    const goals = plan.goals.filter(g => g.trim());
    const date = plan.review ? new Date(plan.review + "T12:00").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "";
    $("#takehome").innerHTML = `<h1>${esc(talk.title)}</h1>
      <p class="kicker">Your take-home page · ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
      <h2>What we talked about</h2><ul>${shown.map(s => `<li>${esc(s.takeaway)}</li>`).join("")}</ul>
      <h2>Your options</h2>
      <table><thead><tr><th></th>${talk.options.cols.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${talk.options.rows.map(r => `<tr><th>${esc(r.h)}</th>${r.cells.map(c => `<td>${plain(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>
      <p>${esc(talk.options.footer || "")}</p>
      ${goals.length || plan.success || date ? `<h2>Your plan</h2>
        ${goals.length ? `<p><strong>Goals:</strong></p><ul>${goals.map(g => `<li>${esc(g)}</li>`).join("")}</ul>` : ""}
        ${plan.success ? `<p><strong>We will know it is working when:</strong> ${esc(plan.success)}</p>` : ""}
        ${date ? `<p><strong>Check-in date:</strong> ${esc(date)}</p>` : ""}` : ""}
      <p class="small">Numbers come from studies of large groups and cannot say exactly what will happen to one child. This page is education, not a prescription.</p>
      <h2>Sources</h2><ol class="refs">${[...used].map(refItem).join("")}</ol>`;
    document.body.classList.add("printing");
    const done = () => { document.body.classList.remove("printing"); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done);
    window.print();
  }

  /* ---------- events ---------- */
  root.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.topic) { chosen.has(b.dataset.topic) ? chosen.delete(b.dataset.topic) : chosen.add(b.dataset.topic); render(false); root.querySelector(`[data-topic="${b.dataset.topic}"]`)?.focus(); return; }
    if (b.dataset.level) { setLevel(b.dataset.level); return; }
    if (b.dataset.select) { select?.(b.dataset.select); return; }
    if (b.dataset.ref) { toggleNotes(true); const li = notes.querySelector("#r-" + b.dataset.ref); if (li) { li.scrollIntoView({ block: "nearest" }); li.classList.add("flash"); setTimeout(() => li.classList.remove("flash"), 1600); } return; }
    if (b.id === "tNext") go(at + 1);
    if (b.id === "tPrev") go(at - 1);
    if (b.id === "tNotesBtn") toggleNotes();
    if (b.id === "tFull") { if (document.fullscreenElement) document.exitFullscreen?.(); else document.documentElement.requestFullscreen?.().catch(() => {}); }
    if (b.id === "tExit") close();
    if (b.id === "tPrint") takeHome();
  });
  root.addEventListener("input", e => {
    const k = e.target.dataset.plan; if (!k) return;
    if (k.startsWith("goals.")) plan.goals[+k.split(".")[1]] = e.target.value; else plan[k] = e.target.value;
  });
  document.addEventListener("keydown", e => {
    if (!open || e.altKey || e.ctrlKey || e.metaKey || TYPING(e.target) || e.target.matches?.("input[type=range]")) return;
    const onButton = e.target.closest?.("button");
    const F = flow().length;
    /* presentation clickers send PageDown and PageUp */
    if (["ArrowRight", "PageDown"].includes(e.key) || (e.key === " " && !onButton)) { e.preventDefault(); if (at < F - 1) go(at + 1); }
    else if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); if (at > 0) go(at - 1); }
    else if (e.key === "Home") { e.preventDefault(); go(0); }
    else if (e.key === "End") { e.preventDefault(); go(F - 1); }
    else if (e.key === "n" || e.key === "N") toggleNotes();
    else if (e.key === "Escape" && !document.fullscreenElement) { if (!notes.hidden) toggleNotes(false); else close(); }
  });

  document.addEventListener("fullscreenchange", () => { $("#tFull").textContent = document.fullscreenElement ? "Leave full screen" : "Full screen"; });
  function show() {
    $("#tFull").hidden = !document.fullscreenEnabled;
    open = true; root.hidden = false; document.body.classList.add("talking");
    root.querySelectorAll("[data-level]").forEach(b => b.setAttribute("aria-pressed", b.dataset.level === level));
    toggleNotes(false); render();
  }
  function close() {
    if (!open) return;
    open = false; root.hidden = true; document.body.classList.remove("talking");
    if (document.fullscreenElement) document.exitFullscreen?.();
    onExit();
  }
  return { show, close, get open() { return open; }, get level() { return level; }, get chosen() { return [...chosen]; }, go, flow };
}
