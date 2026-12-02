// Compares the AI bank with the real 2021 TGT paper: format mix, difficulty, stem length, quote use.
import fs from "node:fs";
const load = (d) => fs.readdirSync(d).flatMap((f) => JSON.parse(fs.readFileSync(d + "/" + f, "utf8")));
const pyq = load("data/questions/pyq").filter((q) => !q.dropped);
const ai = load("data/questions/sanskrit");
const MULTI = new Set(["statement", "match", "assertion-reason", "chronology"]);
const TEXT = new Set(["sukti-source", "speaker", "shabdartha", "verse-ref", "character", "context", "vibhakti-in-text", "author-work", "genre", "rasa-chhanda"]);
const stat = (qs) => {
  const n = qs.length, pct = (k) => ((100 * k) / n).toFixed(0) + "%";
  const len = qs.map((q) => ((q.quote ?? "") + q.question).length).sort((a, b) => a - b);
  const d = [1, 2, 3].map((x) => qs.filter((q) => q.difficulty === x).length);
  return {
    n,
    "text-based types": pct(qs.filter((q) => TEXT.has(q.type)).length),
    "with a quoted line": pct(qs.filter((q) => q.quote || /['‘“][^'’”]{8,}['’”]/.test(q.question)).length),
    "multi-part (statement/match/A-R)": pct(qs.filter((q) => MULTI.has(q.type)).length),
    "median stem length (chars)": len[Math.floor(n / 2)],
    "difficulty 1/2/3": d.map((x) => pct(x)).join(" / "),
  };
};
console.log("REAL 2021 TGT paper:", stat(pyq));
const tgtSubs = new Set(JSON.parse(fs.readFileSync("data/syllabus/tgt.json", "utf8")).subjects[0].units.flatMap((u) => u.topics.flatMap((t) => t.subtopics.map((s) => s.id))));
console.log("AI bank, TGT subtopics:", stat(ai.filter((q) => tgtSubs.has(q.subtopic))));
console.log("AI bank, PGT-only subtopics:", stat(ai.filter((q) => !tgtSubs.has(q.subtopic))));
