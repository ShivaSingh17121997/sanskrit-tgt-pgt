#!/usr/bin/env node
// Applies NCERT source-check results to GS questions.
//   node scripts/apply-ncert-check.mjs <result1.json> [result2.json …] [--dry]
// supported / supported-elsewhere → source := suggestedSource, sourceCheck = { status: "ncert-verified", file, quote }
// not-found                       → source kept, sourceCheck = { status: "ncert-not-found", note }
// contradicted                    → NOT changed; listed for manual review
import fs from "node:fs";
import path from "node:path";
import { QDIR, ROOT } from "./bank.mjs";

const args = process.argv.slice(2);
const dry = args.includes("--dry");
const results = new Map();
for (const f of args.filter((a) => !a.startsWith("--"))) for (const r of JSON.parse(fs.readFileSync(f, "utf8"))) results.set(r.id, r);

const counts = {};
const review = [];
const dir = path.join(QDIR, "gs");
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) {
  const p = path.join(dir, f);
  const qs = JSON.parse(fs.readFileSync(p, "utf8"));
  let changed = false;
  for (const q of qs) {
    const r = results.get(q.id);
    if (!r) continue;
    counts[r.verdict] = (counts[r.verdict] ?? 0) + 1;
    if (r.verdict === "supported" || r.verdict === "supported-elsewhere") {
      if (r.suggestedSource && /NCERT/i.test(r.suggestedSource)) q.source = r.suggestedSource.trim();
      // a checker note saying part of the fact is missing from NCERT downgrades it to "partly confirmed"
      const partial = /\b(not (stated|named|mentioned|explained|given)|only (partly|partially)|partial|partly)\b/i.test(r.note ?? "");
      if (partial) counts["supported (partial)"] = (counts["supported (partial)"] ?? 0) + 1;
      q.sourceCheck = { status: partial ? "ncert-partial" : "ncert-verified", file: r.file ?? null, quote: r.evidence ?? null, note: r.note ?? null, at: "2026-11-24" };
      changed = true;
    } else if (r.verdict === "not-found") {
      q.sourceCheck = { status: "ncert-not-found", note: r.note ?? null, at: "2026-11-24" };
      changed = true;
    } else if (r.verdict === "contradicted") {
      review.push({ id: q.id, file: path.relative(ROOT, p), question: q.question, keyed: q.options[q.answer], ncert: r.evidence, where: r.file, note: r.note });
    }
  }
  if (changed && !dry) fs.writeFileSync(p, JSON.stringify(qs, null, 2) + "\n");
}
console.log(`${dry ? "[dry run] " : ""}verdicts:`, JSON.stringify(counts), `| results for ${results.size} ids`);
if (review.length) {
  console.log(`\n${review.length} CONTRADICTED — manual review:`);
  for (const r of review) console.log(`\n${r.id} (${r.file})\n  Q: ${r.question.replace(/\n/g, " / ").slice(0, 220)}\n  keyed: ${r.keyed}\n  NCERT (${r.where}): ${r.ncert}\n  note: ${r.note}`);
}
