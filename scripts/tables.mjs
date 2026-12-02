// Machine-checkable truth tables for रूप questions (data/tables/*.json) and the `form` check used by validate.mjs.
//
// q.form shapes:
//   { kind: "dhatu",  dhatu: "गम्", lakara: "लृट्", purusha: "प्रथम", vachana: "बहु" }            -> marked option must be that form
//   { kind: "shabda", shabda: "कवि", vibhakti: "तृतीया", vachana: "एक" }                          -> same, for nouns/pronouns
//   { kind: "shabda", shabda: "अस्मद्", vibhakti: "द्वितीया", vachana: "द्वि", alt: true }         -> may match an alternative (नौ)
//   add  "negate": true  -> "…रूपं नास्ति": the marked option is NOT a form of the (partly given) spec and the other three ARE
//   add  "identify": true -> the form is quoted in the question; the spec describes the marked option (checked: form is in the question)
// Tables: dhaturupa.json  { "<dhatu>": { "pada": "P"|"A", "<lakara>": [[प्र-एक, प्र-द्वि, प्र-बहु], [म…], [उ…]] } }
//         shabdarupa.json { "<shabda>": { "linga": "पुं"|"स्त्री"|"नपुं", "forms": [[एक, द्वि, बहु] × 8 विभक्ति (प्रथमा…सप्तमी, सम्बोधन)] } }
// A cell may hold alternatives separated by "/" (e.g. "मह्यम्/मे").
import fs from "node:fs";
import path from "node:path";
import { DATA } from "./bank.mjs";

export const PURUSHA = ["प्रथम", "मध्यम", "उत्तम"];
export const VACHANA = ["एक", "द्वि", "बहु"];
export const VIBHAKTI = ["प्रथमा", "द्वितीया", "तृतीया", "चतुर्थी", "पञ्चमी", "षष्ठी", "सप्तमी", "सम्बोधन"];
export const LAKARA = ["लट्", "लोट्", "लृट्", "लङ्", "विधिलिङ्"];

const norm = (s) => String(s).normalize("NFC").replace(/[।॥\s'"‘’]+/g, "").replace(/^हे/, "");

let cache;
export function loadTables() {
  if (cache !== undefined) return cache;
  const read = (f) => {
    const p = path.join(DATA, "tables", f);
    return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null;
  };
  cache = { dhatu: read("dhaturupa.json"), shabda: read("shabdarupa.json") };
  return cache;
}

const idx = (list, v, what) => {
  if (v === undefined) return undefined;
  const i = list.indexOf(v);
  if (i < 0) throw new Error(`unknown ${what} "${v}" (use one of ${list.join(", ")})`);
  return i;
};

/** All table forms matching a (possibly partial) spec, each split into its alternatives. Returns null if the table is missing. */
export function formsFor(form) {
  const t = loadTables();
  if (form.kind === "dhatu") {
    if (!t.dhatu) return null;
    const d = t.dhatu[form.dhatu];
    if (!d) throw new Error(`dhatu "${form.dhatu}" not in data/tables/dhaturupa.json`);
    const li = form.lakara === undefined ? LAKARA : [form.lakara];
    for (const l of li) if (!LAKARA.includes(l)) throw new Error(`unknown lakara "${l}"`);
    const pi = idx(PURUSHA, form.purusha, "purusha"), vi = idx(VACHANA, form.vachana, "vachana");
    const out = [];
    for (const l of li) d[l]?.forEach((row, p) => row.forEach((cell, v) => { if ((pi === undefined || pi === p) && (vi === undefined || vi === v)) out.push(cell.split("/")); }));
    return out;
  }
  if (form.kind === "shabda") {
    if (!t.shabda) return null;
    const s = t.shabda[form.shabda];
    if (!s) throw new Error(`shabda "${form.shabda}" not in data/tables/shabdarupa.json`);
    const bi = idx(VIBHAKTI, form.vibhakti, "vibhakti"), vi = idx(VACHANA, form.vachana, "vachana");
    const out = [];
    s.forms.forEach((row, b) => row.forEach((cell, v) => { if ((bi === undefined || bi === b) && (vi === undefined || vi === v)) out.push(cell.split("/")); }));
    return out;
  }
  throw new Error(`form.kind must be "dhatu" or "shabda"`);
}

/** @returns {{error?: string, warn?: string}} */
export function checkForm(q) {
  const f = q.form;
  if (typeof f !== "object" || !f) return { error: "form must be an object" };
  let cells;
  try {
    cells = formsFor(f);
  } catch (e) {
    return { warn: e.message };
  }
  if (cells === null) return {}; // tables not built yet
  if (!cells.length) return { error: "no table cell matches this form spec" };
  const opts = q.options.map(norm);
  const marked = opts[q.answer];
  const isForm = (o) => cells.some((alts) => alts.some((a) => norm(a) === o));
  if (f.identify) {
    const text = norm((q.quote ?? "") + q.question);
    if (!cells.some((alts) => alts.some((a) => text.includes(norm(a))))) return { error: `the form for this spec (${cells.map((c) => c.join("/")).join(", ")}) does not appear in the question` };
    return {};
  }
  if (f.negate) {
    if (isForm(marked)) return { error: `ANSWER MISMATCH: marked option "${q.options[q.answer]}" IS a valid form, but the question asks for the one that is not` };
    const bad = opts.filter((o, k) => k !== q.answer && !isForm(o));
    if (bad.length) return { error: `other options must all be valid forms; not in table: ${bad.join(", ")}` };
    return {};
  }
  if (cells.length !== 1) return { error: "form spec must name one cell (give every field) unless negate/identify is set" };
  if (!isForm(marked)) return { error: `ANSWER MISMATCH: table says ${cells[0].join(" / ")}, marked option is "${q.options[q.answer]}"` };
  const also = opts.filter((o, k) => k !== q.answer && isForm(o));
  if (also.length) return { error: `another option is also this form: ${also.join(", ")}` };
  return {};
}
