#!/usr/bin/env node
// Builds data/calibration.json from the real previous-year questions in the bank (questions with a `pyq` field).
// Mock papers (Full/Short) blend these real unit shares with the syllabus tier weights (see calibratedWeight).
import fs from "node:fs";
import path from "node:path";
import { DATA, loadSyllabus, loadFiles, listQuestionFiles } from "./bank.mjs";

const { syl, subtopics } = loadSyllabus();
const qs = loadFiles(listQuestionFiles()).flatMap((f) => f.questions).filter((q) => q.pyq);
const papers = [...new Set(qs.map((q) => `${q.pyq.exam} (${q.pyq.paper})`))];
const out = { generatedFrom: papers, questions: qs.length, units: {}, difficulty: {}, types: {} };

for (const s of syl.subjects) {
  const mine = qs.filter((q) => subtopics.get(q.subtopic)?.subject === s.id);
  if (!mine.length) continue;
  const units = {};
  for (const q of mine) {
    const u = subtopics.get(q.subtopic).unit;
    units[u] = (units[u] ?? 0) + 1;
  }
  out.units[s.id] = Object.fromEntries(s.units.map((u) => [u.id, +((units[u.id] ?? 0) / mine.length).toFixed(3)]));
  const d = { 1: 0, 2: 0, 3: 0 };
  for (const q of mine) d[q.difficulty]++;
  out.difficulty[s.id] = { easy: d[1], medium: d[2], hard: d[3], n: mine.length };
  const t = {};
  for (const q of mine) t[q.type] = (t[q.type] ?? 0) + 1;
  out.types[s.id] = t;
}

fs.writeFileSync(path.join(DATA, "calibration.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`calibration from ${qs.length} real questions: ${papers.join(", ") || "none"}`);
for (const [s, u] of Object.entries(out.units)) console.log(`  ${s}: ${Object.entries(u).map(([k, v]) => `${k} ${Math.round(v * 100)}%`).join(", ")}`);
