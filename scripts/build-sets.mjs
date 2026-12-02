#!/usr/bin/env node
// Builds data/sets/<exam>.json for each exam: fixed Full / Short / Sectional mock sets + topic, unit and previous-year tests.
//   node scripts/build-sets.mjs            -> keep existing fixed sets, add missing ones, rebuild topic/unit/pyq tests
//   node scripts/build-sets.mjs --rebuild  -> regenerate the fixed sets from scratch too
import fs from "node:fs";
import path from "node:path";
import { DATA, EXAMS, loadSyllabus, loadFiles, listQuestionFiles } from "./bank.mjs";
import { PAPERS, buildPyqTests, buildSections, buildTopicAndUnitTests, calibratedWeight, mockUnitShares, rngFrom, toMetas } from "../src/lib/gen-core.mjs";

const COUNTS = { full: 15, short: 30, sectional: 10 };
const rebuild = process.argv.includes("--rebuild");
const { syls } = loadSyllabus();
const questions = loadFiles(listQuestionFiles()).flatMap((f) => f.questions).filter((q) => !q.disabled);

for (const exam of EXAMS) {
  const syl = syls[exam];
  const OUT = path.join(DATA, "sets", `${exam}.json`);
  // dropped previous-year questions stay in their paper but never enter generated tests
  const { metas } = toMetas(syl, questions);
  const calPath = path.join(DATA, "calibration", `${exam}.json`);
  const calibration = fs.existsSync(calPath) ? JSON.parse(fs.readFileSync(calPath, "utf8")) : null;
  const weight = calibratedWeight(syl, calibration);
  const unitShares = mockUnitShares(syl, calibration);
  const ids = new Set(metas.map((m) => m.id));
  const sub = new Map(metas.map((m) => [m.id, m.subtopic]));

  const existing = !rebuild && fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : [];
  const tests = [];
  const report = [];

  for (const mode of ["full", "short", "sectional"]) {
    const paper = PAPERS[mode];
    const kept = existing.filter((t) => t.mode === mode);
    const usage = new Map(), subUsage = new Map();
    for (const t of kept)
      for (const s of t.sections)
        for (const id of s.questionIds) {
          usage.set(id, (usage.get(id) ?? 0) + 1);
          if (sub.has(id)) subUsage.set(sub.get(id), (subUsage.get(sub.get(id)) ?? 0) + 1);
        }
    for (const t of kept) for (const s of t.sections) s.questionIds = s.questionIds.filter((id) => ids.has(id));
    tests.push(...kept);

    const short = Object.entries(paper.spec).filter(([s, n]) => metas.filter((m) => m.subject === s).length < n);
    if (short.length) {
      report.push(`${mode}: not enough questions yet (${short.map(([s, n]) => `${s} needs ${n}`).join(", ")}) — sets not generated`);
      continue;
    }
    for (let i = kept.length + 1; i <= COUNTS[mode]; i++) {
      const rng = rngFrom(`${exam}-${mode}-${i}`);
      tests.push({
        id: `${exam}-${mode}-${String(i).padStart(2, "0")}`,
        exam,
        mode,
        title: `${paper.title} ${i}`,
        durationMin: paper.durationMin,
        sections: buildSections({ metas, spec: paper.spec, rng, usage, subUsage, weight, caps: paper.caps, unitShares, excludeAdvanced: paper.excludeAdvanced }),
      });
    }
    const used = new Set(tests.filter((t) => t.mode === mode).flatMap((t) => t.sections.flatMap((s) => s.questionIds)));
    report.push(`${mode}: ${tests.filter((t) => t.mode === mode).length} sets, ${used.size}/${metas.length} questions used`);
  }

  const pyqTests = buildPyqTests(questions, exam);
  tests.push(...pyqTests);
  report.push(`previous-year papers: ${pyqTests.map((t) => t.title + " (" + t.sections.reduce((a, s) => a + s.questionIds.length, 0) + " Q)").join(", ") || "none"}`);

  const topicUnit = buildTopicAndUnitTests(syl, metas, exam);
  tests.push(...topicUnit);
  report.push(`topic tests: ${topicUnit.filter((t) => t.mode === "topic").length}, unit tests: ${topicUnit.filter((t) => t.mode === "unit").length}`);
  const inTopic = new Set(topicUnit.filter((t) => t.mode === "topic").flatMap((t) => t.sections[0].questionIds));
  const missing = [...new Set(metas.filter((m) => !inTopic.has(m.id)).map((m) => m.topic))];
  if (missing.length) report.push(`topics too small for a topic test (<5 questions): ${missing.join(", ")}`);

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(tests, null, 1) + "\n");
  console.log(`\n== ${exam.toUpperCase()} ==\n` + report.join("\n"));
  console.log(`wrote ${path.relative(process.cwd(), OUT)} (${tests.length} tests, ${metas.length} questions in bank)`);
}
