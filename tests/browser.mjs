/* Real-browser smoke test (Chromium via Playwright), run in CI on GitHub's runners.
   Serves the site, loads the 3D brain, opens every module in both modes, clicks every chip,
   and fails on any page error or console error. Screenshots go to test-results/.
   Local use: npm install, npx playwright install chromium, then npm run test:browser. */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "test-results");
fs.mkdirSync(out, { recursive: true });
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".glb": "model/gltf-binary", ".svg": "image/svg+xml", ".png": "image/png" };

const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let file = path.normalize(path.join(root, rel));
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!fs.existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise(r => server.listen(0, "127.0.0.1", r));
const url = `http://127.0.0.1:${server.address().port}/`;

const problems = [];
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
try {
  for (const [name, viewport] of [["desktop", { width: 1280, height: 800 }], ["phone", { width: 390, height: 844 }]]) {
    const page = await browser.newPage({ viewport });
    page.on("pageerror", e => problems.push(`${name} page error: ${e.message}`));
    page.on("console", m => { if (m.type() === "error" && !/favicon/.test(m.location()?.url || "")) problems.push(`${name} console error: ${m.text()}`); });
    page.on("requestfailed", r => problems.push(`${name} request failed: ${r.url()} ${r.failure()?.errorText}`));

    await page.goto(url, { waitUntil: "load" });
    await page.waitForSelector("#levels button[data-view]");
    /* the loading message is removed once the brain is on screen; it is replaced by an error text on failure */
    await page.waitForFunction(() => !document.querySelector("#load") || /could not load/.test(document.querySelector("#load").textContent), null, { timeout: 90000 });
    const loadMsg = await page.$eval("#load", el => el.textContent).catch(() => null);
    if (loadMsg) problems.push(`${name}: 3D model did not load: ${loadMsg}`);
    if (!(await page.$("#stage canvas"))) problems.push(`${name}: no WebGL canvas`);

    const ids = await page.$$eval("#levels button[data-view]", bs => bs.map(b => b.dataset.view));
    for (const id of ids) {
      await page.click(`#levels [data-view="${id}"]`);
      const pr = await page.$("#card .opt.pr:not([aria-disabled])");
      if (pr) await pr.click();
      for (const mode of ["#mTrainee", "#mParent"]) await page.click(mode);
      const chips = await page.$$("#card .chipb");
      for (const c of chips) { await c.scrollIntoViewIfNeeded(); await c.click(); }
      await page.waitForTimeout(400);
      const missing = await page.$$eval("#card .cite.missing", els => els.map(e => e.textContent));
      if (missing.length) problems.push(`${name} ${id}: unresolved citations ${missing.join(", ")}`);
      await page.screenshot({ path: path.join(out, `${name}-${id}.png`) });
    }
    /* picking a structure from a figure selects it on the model */
    await page.click(`#levels [data-view="structure"]`);
    const row = await page.$("#card [data-select]");
    if (row) { await row.click(); await page.waitForTimeout(300); }
    await page.screenshot({ path: path.join(out, `${name}-structure-selected.png`) });
    /* talk mode: open, pick a belief, step through every screen, then leave */
    await page.click("#presentBtn");
    await page.waitForSelector("body.talking #tScreen h2");
    await page.click("#tScreen [data-topic]");
    const total = +(await page.textContent("#tProg")).split("/")[1];
    if (!(await page.$("#tNotesBtn"))) problems.push(`${name}: no notes button`);
    for (let i = 0; i < total; i++) {
      const missing = await page.$$eval("#tScreen .cite.missing", els => els.map(e => e.textContent));
      if (missing.length) problems.push(`${name} talk screen ${i + 1}: unresolved citations ${missing.join(", ")}`);
      if (await page.$("#tScreen .icons, #tScreen .optab") || i < 2) { await page.waitForTimeout(300); await page.screenshot({ path: path.join(out, `${name}-talk-${String(i + 1).padStart(2, "0")}.png`) }); }
      if (i < total - 1) await page.click("#tNext");
    }
    await page.click("#talk [data-level=short]");
    await page.keyboard.press("n");
    await page.screenshot({ path: path.join(out, `${name}-talk-notes.png`) });
    await page.keyboard.press("Escape"); /* the first Escape closes the notes */
    if (!(await page.$("#tNotes[hidden]"))) problems.push(`${name}: Escape did not close the notes`);
    await page.click("#tExit");
    if (await page.$("body.talking")) problems.push(`${name}: talk mode did not close`);
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("browser smoke test passed; screenshots in test-results/");
