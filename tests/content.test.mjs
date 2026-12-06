/* Content checks: every module is well formed, every citation resolves, house style holds.
   Run with: npm test */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const root = new URL("../", import.meta.url);
const read = p => fs.readFileSync(new URL(p, root), "utf8");
const json = p => JSON.parse(read(p));

const refs = json("content/references.json").refs;
const REF = Object.fromEntries(refs.map(r => [r.id, r]));
const index = json("content/modules/index.json").modules;
const mods = index.filter(e => e.file).map(e => ({ e, m: json("content/modules/" + e.file) }));
const nets = json("content/networks.json");
const BADGES = ["review", "meta", "nma", "registry", "cohort", "gwas", "theory", "atlas", "learning", "study", "mega"];
const WIDGETS = ["overlap", "subcortical", "maturation", "networks", "cortexmap", "synapse", "dotci", "invertedu", "bars", "rttrace"];

/* every string anywhere in a JSON value, with its path */
function* strings(v, path = "") {
  if (typeof v === "string") yield [path, v];
  else if (Array.isArray(v)) for (const [i, x] of v.entries()) yield* strings(x, `${path}[${i}]`);
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) yield* strings(x, path ? `${path}.${k}` : k);
}
const citeKeys = s => [...s.matchAll(/\[@(\w+)\]/g)].map(m => m[1]);

test("references are complete and unique", () => {
  assert.equal(new Set(refs.map(r => r.id)).size, refs.length, "duplicate reference id");
  for (const r of refs) {
    for (const f of ["id", "short", "year", "title", "journal", "type"]) assert.ok(r[f], `${r.id}: missing ${f}`);
    assert.ok(r.doi || r.pmid || r.url, `${r.id}: needs a DOI, PMID or URL`);
    assert.ok(BADGES.includes(r.type), `${r.id}: unknown type ${r.type}`);
  }
});

test("module index points at real files with matching ids", () => {
  for (const { e, m } of mods) {
    assert.equal(m.id, e.id, `${e.file}: id ${m.id} does not match index id ${e.id}`);
    assert.equal(m.num, e.num, `${e.file}: num does not match index`);
  }
});

for (const { e, m } of mods) {
  test(`module ${e.file} is well formed`, () => {
    for (const f of ["id", "num", "level", "title", "minutes", "predict", "sections", "myths", "quiz"]) assert.ok(m[f] !== undefined, `missing ${f}`);
    const choice = (q, where) => {
      assert.ok(q.q, `${where}: no question`);
      assert.ok(Array.isArray(q.opts) && q.opts.length >= 2, `${where}: needs at least 2 options`);
      assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < q.opts.length, `${where}: answer index out of range`);
    };
    choice(m.predict, "predict"); assert.ok(m.predict.fb, "predict: no feedback");
    m.quiz.forEach((q, i) => { choice(q, `quiz ${i}`); assert.ok(q.why, `quiz ${i}: no explanation`); });
    m.sections.forEach((s, i) => {
      assert.ok(s.h, `section ${i}: no heading`);
      assert.ok(s.parent?.length && s.trainee?.length, `section ${i}: needs parent and trainee text`);
      for (const w of [s.widget, ...(s.widgets || [])].filter(Boolean)) {
        assert.ok(WIDGETS.includes(w.type), `section ${i}: unknown widget ${w.type}`);
        if (w.type === "dotci") {
          const d = m.data?.[w.data];
          assert.ok(d, `dotci: no data.${w.data}`);
          assert.ok(m.data.axes?.[d.axis], `dotci ${w.data}: no axis "${d.axis}" in data.axes`);
          for (const r of d.rows) assert.ok(r.lo <= r.est && r.est <= r.hi, `dotci ${w.data} ${r.label}: estimate outside its CI`);
        }
        if (w.type === "bars") {
          const d = m.data?.[w.data];
          assert.ok(d && d.title && Array.isArray(d.rows), `bars: no data.${w.data}`);
          for (const r of d.rows) {
            assert.ok(typeof r.value === "number" && r.value >= 0 && r.value <= d.max, `bars ${w.data} ${r.label}: value outside 0 to max`);
            if (r.lo !== undefined) assert.ok(r.lo <= r.value && r.value <= r.hi, `bars ${w.data} ${r.label}: value outside its range`);
          }
        }
        if (w.type === "invertedu") {
          assert.ok(w.zones?.length >= 2 && w.zones.at(-1).to === 1, "invertedu: zones must end at 1");
          w.zones.forEach((z, j) => assert.ok(z.label && z.text && (j === 0 || z.to > w.zones[j - 1].to), `invertedu zone ${j}`));
          assert.match(w.note, /schematic/i, "invertedu: the note must say the curve is schematic");
        }
        if (w.type === "rttrace") {
          for (const [k, x] of Object.entries(w.series)) assert.ok(x.label && x.mean > 0 && x.sd >= 0 && x.lapseRate >= 0 && x.lapseRate < 1, `rttrace series ${k}`);
          assert.match(w.note, /schematic|simulat/i, "rttrace: the note must say the trace is simulated");
        }
        if (w.type === "synapse") for (const [k, x] of Object.entries(w.drugs)) assert.ok(x.name && Array.isArray(x.targets), `synapse drug ${k}`);
        if (w.type === "maturation") assert.ok(w.ages.td < w.ages.adhd, "maturation ages");
        if (w.type === "cortexmap") for (const k of Object.keys(w.options)) assert.ok(k === "sub" || m.data.cortex?.[k], `cortexmap option ${k} has no data.cortex entry`);
      }
    });
    m.myths.forEach((x, i) => assert.ok(x.belief && x.evidence, `myth ${i}`));
    if (m.scene?.view) {
      const v = m.scene.view;
      assert.ok(v.legend, "scene.view needs a legend");
      for (const [k, c] of Object.entries(v.colors || {})) assert.match(c, /^#[0-9a-f]{6}$/i, `scene.view colour for ${k}`);
    }
  });
}

test("every citation resolves to a reference", () => {
  const missing = [];
  for (const { e, m } of mods) for (const [p, s] of strings(m)) for (const k of citeKeys(s)) if (!REF[k]) missing.push(`${e.file} ${p}: ${k}`);
  for (const [p, s] of strings(nets)) for (const k of citeKeys(s)) if (!REF[k]) missing.push(`networks.json ${p}: ${k}`);
  assert.deepEqual(missing, []);
});

test("teaching claims carry a citation", () => {
  /* Each section's text, each myth's evidence and each quiz explanation should cite something. */
  const bare = [];
  for (const { e, m } of mods) {
    m.sections.forEach((s, i) => { for (const mode of ["parent", "trainee"]) if (!citeKeys(s[mode].join(" ")).length) bare.push(`${e.file} section ${i} ${mode}`); });
    m.myths.forEach((x, i) => { if (!citeKeys(x.evidence).length) bare.push(`${e.file} myth ${i}`); });
  }
  assert.deepEqual(bare, []);
});

test("house style: no em dashes or double dashes in reader-facing text", () => {
  const bad = [];
  const files = ["index.html", "content/references.json", "content/networks.json", ...mods.map(x => "content/modules/" + x.e.file)];
  for (const f of files) read(f).split("\n").forEach((line, i) => { if (/—|––|\s--\s/.test(line)) bad.push(`${f}:${i + 1}`); });
  assert.deepEqual(bad, []);
});

test("references not cited anywhere are listed (informational)", () => {
  const used = new Set();
  for (const { m } of mods) for (const [, s] of strings(m)) citeKeys(s).forEach(k => used.add(k));
  for (const [, s] of strings(nets)) citeKeys(s).forEach(k => used.add(k));
  const unused = refs.map(r => r.id).filter(k => !used.has(k));
  if (unused.length) console.log(`  note: ${unused.length} references are not cited yet: ${unused.join(", ")}`);
});
