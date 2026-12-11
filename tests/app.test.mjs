/* App smoke test in jsdom (no WebGL): every module opens in both modes, widgets render,
   citations resolve, quiz and review work, and nothing throws. The 3D viewer is checked
   separately in a real browser (tests/browser.mjs). Run with: npm test */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { JSDOM } from "jsdom";

const root = new URL("../", import.meta.url);
const html = fs.readFileSync(new URL("index.html", root), "utf8").replace(/<script type="module"[^>]*><\/script>/, "");
const dom = new JSDOM(html, { url: "http://localhost/", pretendToBeVisual: true });
const g = globalThis;
for (const k of ["window", "document", "HTMLElement", "Node", "getComputedStyle"]) g[k] = dom.window[k];
Object.defineProperty(g, "localStorage", { value: dom.window.localStorage, configurable: true });
g.matchMedia = dom.window.matchMedia = () => ({ matches: false, addEventListener() {} });
g.ResizeObserver = class { observe() {} };
dom.window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
dom.window.HTMLDialogElement.prototype.close = function () { this.open = false; };
dom.window.Element.prototype.scrollIntoView = function () {};
g.fetch = async u => {
  const p = new URL(u, root);
  return fs.existsSync(p) ? { ok: true, status: 200, json: async () => JSON.parse(fs.readFileSync(p, "utf8")) } : { ok: false, status: 404 };
};
/* The viewer import fails in Node (no importmap for "three"); the app reports that and carries on. */
const errors = [];
const origError = console.error;
console.error = (...a) => { const s = a.map(x => x?.stack || String(x)).join(" "); if (!/three|viewer\.js/i.test(s)) errors.push(s); };
process.on("unhandledRejection", e => errors.push("unhandled: " + (e?.stack || e)));

const sleep = ms => new Promise(r => setTimeout(r, ms));
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const readMod = f => JSON.parse(fs.readFileSync(new URL("content/modules/" + f, root), "utf8"));
const index = JSON.parse(fs.readFileSync(new URL("content/modules/index.json", root), "utf8")).modules.filter(e => e.file);

await import("../js/app.js");
for (let i = 0; i < 100 && !$$("#levels button[data-view]").length; i++) await sleep(20);

test("navigation lists every module", () => {
  for (const e of index) assert.ok($(`[data-view="${e.id}"]`), `no nav button for ${e.id}`);
});

for (const e of index) {
  test(`module ${e.id} opens, renders and quizzes`, async () => {
    const m = readMod(e.file);
    $(`[data-view="${e.id}"]`).click(); await sleep(10);
    assert.ok($("#body.locked"), "module should start locked until a prediction is made");
    $(".opt.pr").click(); await sleep(10);
    assert.ok(!$("#body.locked"), "prediction should open the module");
    assert.equal($$("#card section").length, m.sections.length, "section count");
    assert.equal($$(".cite.missing").length, 0, "unresolved citation");
    assert.ok($$(".refs li").length > 0, "no reference list");
    const nWidgets = m.sections.flatMap(s => [s.widget, ...(s.widgets || [])].filter(Boolean)).length;
    assert.equal($$("#card .widget").length, nWidgets, "widget count");
    for (const q of [...new Set($$(".opt.qz").map(b => b.dataset.q))]) { $(`.opt.qz[data-q="${q}"][data-i="0"]`).click(); await sleep(2); }
    assert.equal($$(".opt.qz.right").length, m.quiz.length, "each answered question shows its right answer");
    /* citation buttons and [@key] tokens are dropped so a citation early in a sentence does not break the comparison */
    const plain = s => s.replace(/\s*<button class="cite"[^>]*>.*?<\/button>/g, "").replace(/<[^>]+>/g, "").replace(/\s*\[@\w+\]/g, "").slice(0, 30);
    $("#mTrainee").click(); await sleep(5);
    assert.equal(plain($(".prose p").innerHTML), plain(m.sections[0].trainee[0]), "trainee text shows");
    $("#mParent").click(); await sleep(5);
    assert.equal(plain($(".prose p").innerHTML), plain(m.sections[0].parent[0]), "parent text shows");
    for (const b of $$("#card .chipb")) { b.click(); await sleep(1); }
  });
}

test("dot charts draw their axis ticks", async () => {
  $(`[data-view="meds"]`).click(); await sleep(10);
  assert.ok($$(".tickrow em").length >= 6, "tick labels");
});

test("answered questions come back for review", async () => {
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k.startsWith("abm:rv:")) { const v = JSON.parse(localStorage.getItem(k)); v.due = 0; localStorage.setItem(k, JSON.stringify(v)); }
  }
  $("#reviewBtn").click(); await sleep(10);
  assert.ok($("#review").open, "review dialog opens");
  assert.ok($("#review button.rq"), "a question is due");
  $("#review button.rq").click(); await sleep(5);
  assert.ok(!$("#review .fb").classList.contains("hidden"), "feedback shows");
});

test("talk mode presents every screen in every wording, then prints a take-home page", async () => {
  const talk = JSON.parse(fs.readFileSync(new URL("content/talks/family.json", root), "utf8"));
  for (let i = 0; i < 100 && $("#presentBtn").hidden; i++) await sleep(20);
  assert.ok(!$("#presentBtn").hidden, "Present button shows once the talk loads");
  $("#presentBtn").click(); await sleep(10);
  assert.ok(document.body.classList.contains("talking") && !$("#talk").hidden, "talk mode opens");
  /* pick two beliefs: their topic screens join the flow. Also pick one answered on a brain screen: it adds no screen, and that screen marks it. */
  const picks = talk.topics.filter(t => !t.answeredOn).slice(0, 2).map(t => t.id);
  const answered = talk.topics.find(t => t.answeredOn);
  const tapped = [...picks, ...(answered ? [answered.id] : [])];
  for (const id of tapped) { $(`[data-topic="${id}"]`).click(); await sleep(2); }
  assert.deepEqual($$("[data-topic][aria-pressed=true]").map(b => b.dataset.topic).sort(), [...tapped].sort(), "chosen beliefs stay pressed");
  const total = talk.screens.length - 1 + picks.length;
  for (const level of ["short", "parent", "trainee"]) {
    $(`#talk [data-level="${level}"]`).click(); await sleep(2);
    $("#talk").dispatchEvent(new window.KeyboardEvent("keydown", { key: "Home", bubbles: true })); await sleep(2);
    const seen = [], marked = [];
    for (let i = 0; i < total; i++) {
      seen.push($("#tScreen h2").textContent);
      if ($("#tScreen .asked")) marked.push(seen.at(-1));
      assert.equal($$("#tScreen .cite.missing").length, 0, `unresolved citation on ${seen.at(-1)}`);
      assert.ok($("#tScreen .prose p"), `no text on ${seen.at(-1)} (${level})`);
      if (i < total - 1) { document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "ArrowRight" })); await sleep(2); }
    }
    assert.match($("#tProg").textContent, new RegExp(`${total} / ${total}$`), "reached the last screen");
    assert.ok($("#tNext").disabled, "Next is disabled on the last screen");
    for (const id of picks) assert.ok(seen.includes(talk.topics.find(t => t.id === id).h), `topic ${id} shown`);
    if (answered) assert.ok(marked.includes(talk.screens.find(s => s.id === answered.answeredOn).h), `topic ${answered.id} marked on its screen`);
  }
  /* the short version shows the short text */
  $(`#talk [data-level="short"]`).click(); await sleep(2);
  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Home" })); await sleep(2);
  const first = talk.screens[0];
  assert.equal($("#tScreen .prose p").textContent.slice(0, 30), first.short[0].slice(0, 30), "short text shows");
  /* a screen that opens a module scene on a finding shows that finding as chosen in its figure */
  const cxAt = talk.screens.findIndex(s => s.scene?.cx);
  if (cxAt > 0) {
    for (let i = 0; i < cxAt; i++) { document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "ArrowRight" })); await sleep(2); }
    const cx = talk.screens[cxAt].scene.cx;
    assert.ok($(`#tScreen [data-cx="${cx}"][aria-pressed=true]`), `cortex switch starts on ${cx}`);
    document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Home" })); await sleep(2);
  }
  /* icon arrays and the options table render */
  const iconScreens = talk.screens.filter(s => s.figure?.type === "icons").length;
  let icons = 0, table = false;
  for (let i = 0; i < total; i++) { icons += $$("#tScreen .icons").length; table ||= !!$("#tScreen .optab table"); document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "ArrowRight" })); await sleep(2); }
  assert.equal(icons, iconScreens, "every icon array renders");
  assert.ok(table, "options table renders");
  /* notes open with N; a citation opens its source in the notes */
  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Home" })); await sleep(2);
  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "ArrowRight" })); await sleep(2);
  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "n" })); await sleep(2);
  assert.ok(!$("#tNotes").hidden, "N opens the notes");
  assert.ok($$("#tNotes .refs li").length > 0, "notes list the sources");
  /* plan fields go to the printed page and nowhere else */
  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "End" })); await sleep(2);
  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "ArrowLeft" })); await sleep(2);
  const goal = $("#tScreen [data-plan='goals.0']");
  assert.ok(goal, "plan screen has goal fields");
  goal.value = "Homework done by 7"; goal.dispatchEvent(new window.Event("input", { bubbles: true }));
  const stored = () => Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i) + "=" + localStorage.getItem(localStorage.key(i))).join("\n");
  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "End" })); await sleep(2);
  let printed = 0; window.print = () => { printed++; };
  $("#tPrint").click(); await sleep(2);
  assert.equal(printed, 1, "print was called");
  assert.match($("#takehome").textContent, /Homework done by 7/, "goals are on the take-home page");
  assert.ok($$("#takehome .refs li").length > 5, "take-home page lists sources");
  assert.ok(!stored().includes("Homework done by 7"), "goals are not stored");
  assert.ok(!stored().includes(picks[0]), "beliefs are not stored");
  window.dispatchEvent(new window.Event("afterprint")); await sleep(2);
  assert.ok(!document.body.classList.contains("printing"));
  /* Escape first closes the notes, then leaves talk mode, and the module card comes back where it was */
  if ($("#tNotes").hidden) { document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "n" })); await sleep(2); }
  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape" })); await sleep(2);
  assert.ok($("#tNotes").hidden && document.body.classList.contains("talking"), "first Escape closes the notes only");
  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape" })); await sleep(10);
  assert.ok(!document.body.classList.contains("talking") && $("#talk").hidden, "talk mode closes");
  assert.ok($("#card h2"), "module card is back");
});

test("no errors were logged", () => {
  console.error = origError;
  assert.deepEqual(errors, []);
  setTimeout(() => process.exit(process.exitCode || 0), 50); /* app.js keeps an interval running */
});
