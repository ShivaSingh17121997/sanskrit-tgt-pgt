#!/usr/bin/env node
// Blind re-solve support.
//   node scripts/verify.mjs strip <out.json> <question files...>
//       writes questions WITHOUT answer/solution/calc for an independent solver
//   node scripts/verify.mjs compare <solver-answers.json> [<question files...>]
//       solver file: { "<id>": { "answer": 0-3, "confidence": "high"|"low", "note": "..." } }
//       prints every disagreement and writes data/verification.json status (machine-checked / double-solved / disputed)
import fs from "node:fs";
import path from "node:path";
import { DATA, ROOT, listQuestionFiles, loadFiles } from "./bank.mjs";

const [cmd, target, ...rest] = process.argv.slice(2);
const files = rest.length ? rest.map((f) => path.resolve(f)) : listQuestionFiles();
const qs = loadFiles(files).flatMap((f) => f.questions.map((q) => ({ ...q, _file: path.relative(ROOT, f.file) })));

if (cmd === "strip") {
  const out = qs.map((q) => ({ id: q.id, type: q.type, ...(q.quote ? { quote: q.quote } : {}), question: q.question, options: q.options }));
  fs.writeFileSync(target, JSON.stringify(out, null, 1));
  console.log(`wrote ${out.length} stripped questions to ${target}`);
} else if (cmd === "compare") {
  const solver = JSON.parse(fs.readFileSync(target, "utf8"));
  const statusFile = path.join(DATA, "verification.json");
  const status = fs.existsSync(statusFile) ? JSON.parse(fs.readFileSync(statusFile, "utf8")) : {};
  let agree = 0, disagree = 0, low = 0, missing = 0;
  const L = "ABCD";
  for (const q of qs) {
    const s = solver[q.id];
    if (!s) { missing++; continue; }
    if (s.answer === q.answer) {
      agree++;
      status[q.id] = { status: q.calc || q.form ? "machine-checked+double-solved" : "double-solved", at: new Date().toISOString().slice(0, 10) };
      if (s.confidence === "low") { low++; console.log(`LOW-CONF  ${q.id} agrees (${L[q.answer]}) but solver unsure: ${s.note ?? ""}`); }
    } else {
      disagree++;
      status[q.id] = { status: "disputed", key: q.answer, solver: s.answer, note: s.note ?? "", at: new Date().toISOString().slice(0, 10) };
      console.log(`\nDISAGREE  ${q.id}  (${q._file})  key=${L[q.answer]}  solver=${L[s.answer] ?? s.answer}  [${s.confidence ?? "?"}]`);
      console.log(`  Q: ${q.question.replace(/\n/g, " / ").slice(0, 300)}`);
      q.options.forEach((o, i) => console.log(`  ${L[i]}${i === q.answer ? "*" : " "} ${o}`));
      if (s.note) console.log(`  solver: ${s.note}`);
    }
  }
  fs.writeFileSync(statusFile, JSON.stringify(status, null, 1) + "\n");
  console.log(`\n${agree} agree, ${disagree} disagree, ${low} low-confidence agreements, ${missing} not answered by solver`);
} else {
  console.log("usage: verify.mjs strip <out> [files] | compare <answers> [files]");
  process.exit(1);
}
