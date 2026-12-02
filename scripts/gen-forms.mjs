#!/usr/bin/env node
// Generates रूप questions straight from the verified tables (data/tables), so every key is correct by construction.
//   node scripts/gen-forms.mjs <prefix> <out.json> shabdarupa-a=30 shabdarupa-i-u=24 … dhaturupa=20 lakara-identify=18
// Kinds: give-the-form, "…रूपं नास्ति" (negate), identify (लकार or पुरुष-वचन of a quoted form).
// Cells already asked by an existing question (same form spec) are skipped. Deterministic (seeded).
import fs from "node:fs";
import { listQuestionFiles, loadFiles } from "./bank.mjs";
import { loadTables, LAKARA, PURUSHA, VACHANA, VIBHAKTI } from "./tables.mjs";
import { rngFrom, shuffle } from "../src/lib/gen-core.mjs";

const [prefix, out, ...specs] = process.argv.slice(2);
if (!prefix || !out || !specs.length) throw new Error("usage: gen-forms.mjs <PREFIX> <out.json> subtopic=n …");
const want = Object.fromEntries(specs.map((s) => s.split("=")).map(([k, v]) => [k, Number(v)]));
const rng = rngFrom("gen-forms-" + prefix);
const pick = (a) => a[Math.floor(rng() * a.length)];
const { dhatu: D, shabda: S } = loadTables();
delete D._note;
delete S._note;

const alts = (c) => String(c).split("/").filter(Boolean);
const VB_STEM = ["प्रथमा", "द्वितीया", "तृतीया", "चतुर्थी", "पञ्चमी", "षष्ठी", "सप्तमी", "सम्बोधन"];
const VC = ["एकवचने", "द्विवचने", "बहुवचने"];
const VCN = ["एकवचन", "द्विवचन", "बहुवचन"];
const PU = ["प्रथमपुरुषस्य", "मध्यमपुरुषस्य", "उत्तमपुरुषस्य"];
const PUN = ["प्रथम पुरुष", "मध्यम पुरुष", "उत्तम पुरुष"];
const LINGA = { "पुं": "पुंलिङ्ग", "स्त्री": "स्त्रीलिङ्ग", "नपुं": "नपुंसकलिङ्ग" };
const SUB_OF_WORD = (w) =>
  ["राम", "फल", "रमा"].includes(w) ? "shabdarupa-a" : ["पितृ", "मातृ", "दातृ", "भ्रातृ", "स्वसृ", "कर्तृ"].includes(w) ? "shabdarupa-ri" : /-|युष्मद्|अस्मद्/.test(w) ? "sarvanama-rupa" : "shabdarupa-i-u";
const HARD_DHATU = new Set(["हन्", "दुह्", "रुध्", "ब्रू", "भी", "दा", "जनि", "प्रच्छ्"]);

// existing form specs → skip those cells
const existing = loadFiles(listQuestionFiles()).flatMap((f) => f.questions);
const taken = new Set(existing.filter((q) => q.form).map((q) => JSON.stringify([q.form.kind, q.form.dhatu ?? q.form.shabda, q.form.lakara, q.form.vibhakti, q.form.purusha, q.form.vachana, !!q.form.negate, !!q.form.identify])));
const stems = new Set(existing.map((q) => q.question));

// display name of a shabda key: "सर्व-पुं" → word "सर्व", linga "पुंलिङ्ग"
const wordOf = (k) => k.split("-")[0];
const lingaOf = (k) => (k.includes("-") ? LINGA[k.split("-")[1]] : null);
const wordStem = (k) => `'${wordOf(k)}' शब्दस्य${lingaOf(k) ? " " + lingaOf(k).replace("लिङ्ग", "लिङ्गे") : ""}`;

/** where does a form occur in this word's table? → list of [row, col] (shabda) or [lakara, p, v] (dhatu) */
const whereShabda = (k, f) => S[k].forms.flatMap((row, b) => row.flatMap((c, v) => (alts(c).includes(f) ? [[b, v]] : [])));
const whereDhatu = (d, f) => LAKARA.flatMap((l) => D[d][l].flatMap((row, p) => row.flatMap((c, v) => (alts(c).includes(f) ? [[l, p, v]] : []))));
/** "a, b और c" */
const list = (xs) => (xs.length < 2 ? xs.join("") : xs.slice(0, -1).join(", ") + " और " + xs[xs.length - 1]);
const descS = (k, [b, v]) => `${VIBHAKTI[b]} ${VCN[v]}`;
const descD = ([l, p, v]) => `${l}, ${PUN[p]}, ${VCN[v]}`;
const noteS = (k, f) => {
  const w = whereShabda(k, f);
  return w.length ? `'${f}' ${wordOf(k)}${lingaOf(k) ? ` (${lingaOf(k)})` : ""} का ${list(w.map((x) => descS(k, x)))} का रूप है।` : `'${f}' ${wordOf(k)} का कोई शुद्ध रूप नहीं है।`;
};
const noteD = (d, f) => {
  const w = whereDhatu(d, f);
  return w.length ? `'${f}' ${d} धातु का ${list(w.map(descD))} का रूप है।` : `'${f}' ${d} धातु का शुद्ध रूप नहीं है।`;
};

let pos = 0; // round-robin answer position
const place = (right, wrong) => {
  const ans = pos++ % 4;
  const w = shuffle(wrong, rng);
  const opts = [];
  for (let i = 0, j = 0; i < 4; i++) opts.push(i === ans ? right : w[j++]);
  return { options: opts, answer: ans };
};

const made = [];
let n = 0;
const id = () => `SKT-${prefix}-${String(++n).padStart(4, "0")}`;
const push = (q) => {
  if (stems.has(q.question)) return false;
  stems.add(q.question);
  made.push(q);
  return true;
};

/* ---------- shabda ---------- */
function shabdaGive(k) {
  const b = Math.floor(rng() * 8), v = Math.floor(rng() * 3);
  const cell = S[k].forms[b][v];
  if (!cell) return null;
  const key = JSON.stringify(["shabda", k, undefined, VIBHAKTI[b], undefined, ["एक", "द्वि", "बहु"][v], false, false]);
  if (taken.has(key)) return null;
  const ok = new Set(alts(cell));
  // neighbours first: same vibhakti other vachana, same vachana other vibhakti
  const near = [...S[k].forms[b].flatMap(alts), ...S[k].forms.map((r) => r[v]).flatMap(alts)].filter((f) => f && !ok.has(f));
  const far = S[k].forms.flat().flatMap(alts).filter((f) => f && !ok.has(f));
  const pool = [...new Set([...shuffle(near, rng), ...shuffle(far, rng)])];
  if (pool.length < 3) return null;
  const right = alts(cell)[0];
  const { options, answer } = place(right, pool.slice(0, 3));
  taken.add(key);
  const bstem = b === 7 ? "सम्बोधने" : `${VB_STEM[b]}विभक्तेः`;
  const row = S[k].forms[b].map((c) => c.replace(/\//g, "/")).join(", ");
  return {
    id: "", subtopic: SUB_OF_WORD(k), type: /-|युष्मद्|अस्मद्/.test(k) ? "sarvanama" : "shabdarupa", difficulty: ok.size > 1 || SUB_OF_WORD(k) === "shabdarupa-ri" ? 2 : 1,
    question: `${wordStem(k)} ${bstem} ${VC[v]} रूपं भवति`,
    options, answer,
    form: { kind: "shabda", shabda: k, vibhakti: VIBHAKTI[b], vachana: ["एक", "द्वि", "बहु"][v] },
    solution: {
      concept: `${wordOf(k)}${lingaOf(k) ? ` (${lingaOf(k)})` : ""} के ${VIBHAKTI[b]} के रूप (एक, द्वि, बहु): ${row}। ${VCN[v]} में '${cell.replace(/\//g, "' या '")}'${ok.size > 1 ? " (दोनों शुद्ध)" : ""}।`,
      optionNotes: options.map((o, i) => (i === answer ? `सही: '${o}' = ${VIBHAKTI[b]} ${VCN[v]}।` : noteS(k, o))),
    },
  };
}

function shabdaNegate(k) {
  const b = Math.floor(rng() * 7); // not सम्बोधन
  const row = S[k].forms[b];
  if (row.some((c) => !c)) return null;
  const key = JSON.stringify(["shabda", k, undefined, VIBHAKTI[b], undefined, undefined, true, false]);
  if (taken.has(key)) return null;
  const inRow = new Set(row.flatMap(alts));
  const three = row.map((c) => alts(c)[Math.floor(rng() * alts(c).length)]);
  if (new Set(three).size < 3) return null;
  const outside = [...new Set(S[k].forms.flat().flatMap(alts))].filter((f) => f && !inRow.has(f));
  if (!outside.length) return null;
  const right = pick(outside);
  const { options, answer } = place(right, three);
  taken.add(key);
  return {
    id: "", subtopic: SUB_OF_WORD(k), type: /-|युष्मद्|अस्मद्/.test(k) ? "sarvanama" : "shabdarupa", difficulty: 2,
    question: `${wordStem(k)} ${VB_STEM[b]}विभक्तेः रूपं नास्ति`,
    options, answer,
    form: { kind: "shabda", shabda: k, vibhakti: VIBHAKTI[b], negate: true },
    solution: {
      concept: `${wordOf(k)}${lingaOf(k) ? ` (${lingaOf(k)})` : ""} के ${VIBHAKTI[b]} के रूप: ${row.join(", ")}। '${right}' इनमें नहीं है; वह ${list(whereShabda(k, right).map((x) => descS(k, x)))} का रूप है।`,
      optionNotes: options.map((o, i) => (i === answer ? `सही: ${noteS(k, o)} ${VIBHAKTI[b]} का नहीं।` : `${noteS(k, o)}`)),
    },
  };
}

/* ---------- dhatu ---------- */
function dhatuGive(d) {
  const l = pick(LAKARA), p = Math.floor(rng() * 3), v = Math.floor(rng() * 3);
  const cell = D[d][l][p][v];
  const key = JSON.stringify(["dhatu", d, l, undefined, PURUSHA[p], ["एक", "द्वि", "बहु"][v], false, false]);
  if (taken.has(key)) return null;
  const ok = new Set(alts(cell));
  const near = [...D[d][l][p].flatMap(alts), ...LAKARA.map((x) => D[d][x][p][v]).flatMap(alts), ...D[d][l].map((r) => r[v]).flatMap(alts)].filter((f) => !ok.has(f));
  const pool = [...new Set(shuffle(near, rng))];
  if (pool.length < 3) return null;
  const right = alts(cell)[0];
  const { options, answer } = place(right, pool.slice(0, 3));
  taken.add(key);
  return {
    id: "", subtopic: "dhaturupa", type: "dhaturupa", difficulty: HARD_DHATU.has(d) ? 3 : ["भू", "पठ्", "गम्"].includes(d) ? 1 : 2,
    question: `'${d}' धातोः ${l}लकारे ${PU[p]} ${VC[v]} रूपं भवति`,
    options, answer,
    form: { kind: "dhatu", dhatu: d, lakara: l, purusha: PURUSHA[p], vachana: ["एक", "द्वि", "बहु"][v] },
    solution: {
      concept: `${d} (${D[d].pada === "A" ? "आत्मनेपद" : "परस्मैपद"}) के ${l} लकार, ${PUN[p]} के रूप: ${D[d][l][p].join(", ")}। ${VCN[v]} = '${cell.replace(/\//g, "' या '")}'।`,
      optionNotes: options.map((o, i) => (i === answer ? `सही: '${o}' = ${l}, ${PUN[p]}, ${VCN[v]}।` : noteD(d, o))),
    },
  };
}

function dhatuNegate(d) {
  const l = pick(LAKARA), p = Math.floor(rng() * 3);
  const key = JSON.stringify(["dhatu", d, l, undefined, PURUSHA[p], undefined, true, false]);
  if (taken.has(key)) return null;
  const row = D[d][l][p];
  const inRow = new Set(row.flatMap(alts));
  const three = row.map((c) => alts(c)[0]);
  if (new Set(three).size < 3) return null;
  const outside = [...new Set(LAKARA.flatMap((x) => D[d][x].flat().flatMap(alts)))].filter((f) => !inRow.has(f));
  const right = pick(outside);
  const { options, answer } = place(right, three);
  taken.add(key);
  return {
    id: "", subtopic: "dhaturupa", type: "dhaturupa", difficulty: HARD_DHATU.has(d) ? 3 : 2,
    question: `'${d}' धातोः ${l}लकारे ${PU[p]} रूपं नास्ति`,
    options, answer,
    form: { kind: "dhatu", dhatu: d, lakara: l, purusha: PURUSHA[p], negate: true },
    solution: {
      concept: `${d} के ${l} लकार, ${PUN[p]} के रूप: ${row.join(", ")}। '${right}' इनमें नहीं है।`,
      optionNotes: options.map((o, i) => (i === answer ? `सही: ${noteD(d, o)} ${l} ${PUN[p]} का नहीं।` : noteD(d, o))),
    },
  };
}

/** identify: a form that occurs in exactly one cell of the dhatu; ask its लकार (or पुरुष-वचन) */
function dhatuIdentify(d, askLakara) {
  const l = pick(LAKARA), p = Math.floor(rng() * 3), v = Math.floor(rng() * 3);
  const f = alts(D[d][l][p][v])[0];
  const where = whereDhatu(d, f);
  if (where.length !== 1) return null;
  const key = JSON.stringify(["dhatu", d, l, undefined, PURUSHA[p], ["एक", "द्वि", "बहु"][v], false, true]);
  if (taken.has(key)) return null;
  let options, answer, question, note;
  if (askLakara) {
    const wrong = LAKARA.filter((x) => x !== l);
    ({ options, answer } = place(l, shuffle(wrong, rng).slice(0, 3)));
    question = `'${f}' इति रूपं '${d}' धातोः कस्मिन् लकारे अस्ति?`;
    note = (o) => `${o} लकार में ${d} का ${PUN[p]} ${VCN[v]} '${alts(D[d][o][p][v])[0]}' होता है।`;
  } else {
    const label = (pp, vv) => `${PUN[pp]}, ${VCN[vv]}`;
    const others = [];
    for (let pp = 0; pp < 3; pp++) for (let vv = 0; vv < 3; vv++) if (pp !== p || vv !== v) others.push([pp, vv]);
    const wrong = shuffle(others, rng).slice(0, 3);
    ({ options, answer } = place(label(p, v), wrong.map(([pp, vv]) => label(pp, vv))));
    question = `'${f}' इति रूपे पुरुषः वचनं च किम्? ('${d}' धातुः, ${l}लकारः)`;
    note = (o) => {
      const [pp, vv] = [PUN.findIndex((x) => o.startsWith(x)), VCN.findIndex((x) => o.endsWith(x))];
      return `${l} में ${o} का रूप '${alts(D[d][l][pp][vv])[0]}' होता है।`;
    };
  }
  taken.add(key);
  return {
    id: "", subtopic: "lakara-identify", type: "lakara", difficulty: HARD_DHATU.has(d) ? 3 : 2,
    question, options, answer,
    form: { kind: "dhatu", dhatu: d, lakara: l, purusha: PURUSHA[p], vachana: ["एक", "द्वि", "बहु"][v], identify: true },
    solution: {
      concept: `'${f}' = ${d} (${D[d].pada === "A" ? "आत्मनेपद" : "परस्मैपद"}), ${l} लकार, ${PUN[p]}, ${VCN[v]}।`,
      optionNotes: options.map((o, i) => (i === answer ? `सही: '${f}' ${askLakara ? `${l} लकार` : o} का रूप है।` : note(o))),
    },
  };
}

/* ---------- drive ---------- */
const WORDS = Object.keys(S);
const DHATUS = Object.keys(D);
const plan = {
  "shabdarupa-a": () => { const k = pick(WORDS.filter((w) => SUB_OF_WORD(w) === "shabdarupa-a")); return rng() < 0.7 ? shabdaGive(k) : shabdaNegate(k); },
  "shabdarupa-i-u": () => { const k = pick(WORDS.filter((w) => SUB_OF_WORD(w) === "shabdarupa-i-u")); return rng() < 0.7 ? shabdaGive(k) : shabdaNegate(k); },
  "shabdarupa-ri": () => { const k = pick(WORDS.filter((w) => SUB_OF_WORD(w) === "shabdarupa-ri")); return rng() < 0.7 ? shabdaGive(k) : shabdaNegate(k); },
  "sarvanama-rupa": () => { const k = pick(WORDS.filter((w) => SUB_OF_WORD(w) === "sarvanama-rupa")); return rng() < 0.7 ? shabdaGive(k) : shabdaNegate(k); },
  dhaturupa: () => { const d = pick(DHATUS); return rng() < 0.7 ? dhatuGive(d) : dhatuNegate(d); },
  "lakara-identify": () => dhatuIdentify(pick(DHATUS), rng() < 0.6),
};
for (const [sub, count] of Object.entries(want)) {
  if (!plan[sub]) throw new Error("no generator for " + sub);
  let got = 0, tries = 0;
  while (got < count && tries++ < 5000) {
    const q = plan[sub]();
    if (q && push(q)) got++;
  }
  console.log(`${sub}: ${got}/${count}`);
}
made.forEach((q) => (q.id = id()));
// files of at most 40 questions: out.json → out-1.json, out-2.json, …
for (let i = 0; i * 40 < made.length; i++) {
  const file = out.replace(/\.json$/, `-${i + 1}.json`);
  fs.writeFileSync(file, JSON.stringify(made.slice(i * 40, i * 40 + 40), null, 1) + "\n");
  console.log(`wrote ${Math.min(40, made.length - i * 40)} questions to ${file}`);
}
