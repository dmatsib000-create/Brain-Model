/* Atlas checks: classify every mesh in the shipped GLB with the viewer's own rules, and make sure
   every structure or region the content refers to exists in the model. Run with: npm test */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { classify, REGION_RULES, NAMES } from "../js/atlas-rules.js";

const root = new URL("../", import.meta.url);
const read = p => fs.readFileSync(new URL(p, root), "utf8");

/* GLB layout: 12-byte header, then a JSON chunk (length, type, data). Meshopt only compresses buffers. */
const glb = fs.readFileSync(new URL("assets/brain/allen-brain.glb", root));
assert.equal(glb.toString("ascii", 0, 4), "glTF");
const gltf = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString("utf8"));
const names = gltf.nodes.filter(n => n.mesh !== undefined).map(n => n.name);
const parts = names.map(n => ({ n, ...classify(n) }));

const have = new Set();
for (const p of parts) if (p.group !== "excluded") { have.add(p.group); if (p.region) have.add(p.region); }
have.add("vta"); /* placed by the viewer as a marker, not a mesh */

test("the GLB has the expected meshes", () => {
  assert.equal(names.length, 283, "mesh count changed: re-check the atlas rules");
  assert.equal(parts.filter(p => p.group === "excluded").length, 2, "two misplaced putamen parts should be hidden");
  assert.equal(parts.filter(p => p.unsure).length, 10, "uncertain-label count changed");
});

test("every teaching region has meshes on both sides", () => {
  for (const [k] of REGION_RULES) {
    for (const side of ["left", "right"]) assert.ok(parts.some(p => p.region === k && p.side === side), `${k}: no ${side} mesh`);
  }
});

test("every region and group has a display name", () => {
  for (const k of have) if (!["cortex", "white", "other", "ventricle"].includes(k)) assert.ok(NAMES[k], `no NAMES entry for ${k}`);
});

test("cortical meshes left without a region are only olfactory and subcallosal parts", () => {
  const loose = parts.filter(p => p.group === "cortex" && !p.region && !p.unsure).map(p => p.n);
  for (const n of loose) assert.match(n, /olfactory|piriform|subcallosal|rostral_gyrus/, `${n} has no teaching region`);
});

test("everything the content and scenes refer to exists in the model", () => {
  const want = new Set();
  const nets = JSON.parse(read("content/networks.json")).nets;
  for (const n of Object.values(nets)) n.regions.forEach(r => want.add(r));
  for (const e of JSON.parse(read("content/modules/index.json")).modules.filter(e => e.file)) {
    const m = JSON.parse(read("content/modules/" + e.file));
    if (m.data?.names) Object.keys(m.data.names).forEach(k => want.add(k));
    if (m.scene?.view) [...Object.keys(m.scene.view.colors || {}), ...(m.scene.view.labels || [])].forEach(k => want.add(k));
    for (const c of Object.values(m.data?.cortex || {})) if (c.regions) [...c.regions, ...c.labels].forEach(k => want.add(k));
  }
  for (const f of fs.readdirSync(new URL("content/talks/", root)).filter(f => f.endsWith(".json"))) {
    const t = JSON.parse(read("content/talks/" + f));
    for (const s of [...t.screens, ...t.topics]) if (s.scene?.view) [...Object.keys(s.scene.view.colors || {}), ...(s.scene.view.labels || [])].forEach(k => want.add(k));
  }
  /* keys used in the scene presets in app.js: colour maps and label lists */
  const app = read("js/app.js");
  for (const [, k] of app.matchAll(/\b(\w+): 0x[0-9a-f]{6}/g)) want.add(k);
  for (const [, list] of app.matchAll(/labels: (\[[^\]]*\])/g)) for (const [, k] of list.matchAll(/"(\w+)"/g)) want.add(k);
  const missing = [...want].filter(k => !have.has(k));
  assert.deepEqual(missing, []);
});
