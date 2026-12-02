// Diffs two independent transcriptions of a paper (work/pyq-a/paper.json vs work/pyq-b/paper.json).
import fs from "node:fs";
const [A, B] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, "utf8")));
// compare after normalising only typography (quotes, spaces, danda style) — every letter difference is reported
const n = (s) => String(s ?? "").normalize("NFC").replace(/[‘’“”'"]/g, "").replace(/।।/g, "॥").replace(/\s+/g, " ").replace(/\s*([?।॥])\s*/g, "$1").trim();
const byQ = (arr) => new Map(arr.map((q) => [q.qno, q]));
const a = byQ(A), b = byQ(B);
let same = 0;
const diffs = [];
for (let q = 1; q <= Math.max(a.size, b.size); q++) {
  const x = a.get(q), y = b.get(q);
  if (!x || !y) { diffs.push(`Q${q}: missing in ${x ? "B" : "A"}`); continue; }
  const fx = [n((x.quote ?? "") + " " + x.question), ...x.options.map(n)], fy = [n((y.quote ?? "") + " " + y.question), ...y.options.map(n)];
  const bad = fx.map((v, i) => (v.replace(/\s/g, "") === fy[i].replace(/\s/g, "") ? null : i)).filter((i) => i !== null);
  if (!bad.length) { same++; continue; }
  diffs.push(`Q${q}:` + bad.map((i) => `\n   ${i ? "opt" + "ABCD"[i - 1] : "stem"}  A: ${fx[i]}\n          B: ${fy[i]}`).join(""));
}
console.log(`identical ${same}, differing ${diffs.length}\n` + diffs.join("\n"));
