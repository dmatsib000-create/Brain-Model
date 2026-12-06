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

test("no errors were logged", () => {
  console.error = origError;
  assert.deepEqual(errors, []);
  setTimeout(() => process.exit(process.exitCode || 0), 50); /* app.js keeps an interval running */
});
