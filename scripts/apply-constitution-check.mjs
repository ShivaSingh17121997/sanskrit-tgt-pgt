#!/usr/bin/env node
// Applies Constitution-text check results to GS questions.
//   node scripts/apply-constitution-check.mjs <result1.json> [result2.json …] [--dry]
// supported           → constitutionCheck = { status: "verified", quote }
// not-in-constitution → nothing recorded (history / convention / case law is not in the text)
// contradicted, post-2019 → NOT changed; listed for manual review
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
    if (r.verdict === "supported") {
      q.constitutionCheck = { status: "verified", quote: r.evidence ?? null, text: "Constitution of India as on 1 April 2019 (legislative.gov.in)", at: "2026-11-24" };
      changed = true;
    } else if (r.verdict === "contradicted" || r.verdict === "post-2019") {
      review.push({ verdict: r.verdict, id: q.id, file: path.relative(ROOT, p), question: q.question, keyed: q.options[q.answer], evidence: r.evidence, note: r.note });
    }
  }
  if (changed && !dry) fs.writeFileSync(p, JSON.stringify(qs, null, 2) + "\n");
}
console.log(`${dry ? "[dry run] " : ""}verdicts:`, JSON.stringify(counts), `| results for ${results.size} ids`);
for (const r of review)
  console.log(`\n[${r.verdict}] ${r.id} (${r.file})\n  Q: ${r.question.replace(/\n/g, " / ").slice(0, 260)}\n  keyed: ${r.keyed}\n  text: ${r.evidence ?? "-"}\n  note: ${r.note ?? "-"}`);
