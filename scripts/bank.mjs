// Shared loaders for the question bank (used by validate / build-sets / verify scripts).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const DATA = path.join(ROOT, "data");
export const QDIR = path.join(DATA, "questions");

export const EXAMS = ["tgt", "pgt"];

/** Both exam syllabi. subtopics: id -> { subject, unit, topic, tier, name, desc, exams: Set } (union; a shared id is in both). */
export function loadSyllabus() {
  const syls = {};
  const subtopics = new Map();
  const dupes = [];
  for (const exam of EXAMS) {
    const syl = JSON.parse(fs.readFileSync(path.join(DATA, "syllabus", exam + ".json"), "utf8"));
    syls[exam] = syl;
    const seen = new Set();
    for (const s of syl.subjects)
      for (const u of s.units)
        for (const t of u.topics)
          for (const st of t.subtopics) {
            if (seen.has(st.id)) dupes.push(exam + ":" + st.id);
            seen.add(st.id);
            const prev = subtopics.get(st.id);
            if (prev) prev.exams.add(exam);
            else subtopics.set(st.id, { subject: s.id, unit: u.id, topic: t.id, tier: st.tier, name: st.name, desc: st.desc, exams: new Set([exam]) });
          }
  }
  return { syls, subtopics, dupes };
}

export function listQuestionFiles(dir = QDIR) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...listQuestionFiles(p));
    else if (e.name.endsWith(".json")) out.push(p);
  }
  return out.sort();
}

/** Returns [{ file, questions }] ; throws on JSON parse error with the file name. */
export function loadFiles(files = listQuestionFiles()) {
  return files.map((file) => {
    let questions;
    try {
      questions = JSON.parse(fs.readFileSync(file, "utf8"));
    } catch (e) {
      throw new Error(`${path.relative(ROOT, file)}: invalid JSON — ${e.message}`);
    }
    if (!Array.isArray(questions)) throw new Error(`${path.relative(ROOT, file)}: top level must be an array`);
    return { file, questions };
  });
}

const SUP = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-", "⁺": "+" };

/** Parse the leading numeric value of an option like "2.5 × 10⁻³ N", "3.2e-19 J", "10⁻⁶ m", "-4 cm", "1/4". */
export function parseNumber(text) {
  let s = String(text)
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, (m) => "^" + [...m].map((c) => SUP[c]).join(""))
    .replace(/[−–]/g, "-")
    .replace(/,(?=\d{3})/g, "")
    .trim();
  // bare power of ten: "10^-6 m"
  let m = s.match(/^([-+]?)10\s*\^\s*\(?\s*([-+]?\d+)\s*\)?/);
  if (m) return (m[1] === "-" ? -1 : 1) * Math.pow(10, Number(m[2]));
  // fraction a/b
  m = s.match(/^([-+]?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)(?![\d.])/);
  if (m) return Number(m[1]) / Number(m[2]);
  m = s.match(/^([-+]?\d*\.?\d+)(?:\s*(?:[×x*]|\\times)\s*10\s*\^\s*\(?\s*([-+]?\d+)\s*\)?|[eE]([-+]?\d+))?/);
  if (!m) return null;
  const exp = m[2] ?? m[3];
  return Number(m[1]) * (exp !== undefined ? Math.pow(10, Number(exp)) : 1);
}

export function evalCalc(expr) {
  // Expressions are authored in this repo; evaluated with Math in scope.
  // eslint-disable-next-line no-new-func
  const fn = new Function("Math", `with (Math) { return (${expr}); }`);
  return fn(Math);
}

export function close(a, b, tol = 0.02) {
  if (a === b) return true;
  // purely relative: SI-scale answers like 6.6e-34 must not "match" everything
  return Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b));
}
