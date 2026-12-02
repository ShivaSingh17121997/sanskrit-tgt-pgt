// ResultView: Hindi, exam-aware retest, accuracy by question type, dropped questions.
const fs = require("fs");
let s, f;
const R = (a, b) => {
  if (!s.includes(a)) throw new Error(f + " missing: " + a.slice(0, 90));
  s = s.replace(a, b);
};
f = "src/components/ResultView.tsx";
s = fs.readFileSync(f, "utf8");
R(`import type { Attempt, Question } from "@/lib/types";`, `import { examOfTestId, type Attempt, type Question } from "@/lib/types";`);
R(`import SolutionCard, { type SubLookup } from "./SolutionCard";`, `import SolutionCard, { TYPE_LABEL, type SubLookup } from "./SolutionCard";`);
R(
  `const outcome: Exclude<Filter, "all"> = r === undefined ? "skipped" : r === q.answer ? "correct" : "wrong";`,
  `const outcome: Exclude<Filter, "all"> = q.dropped || r === undefined ? "skipped" : r === q.answer ? "correct" : "wrong";`,
);
R(
  `  async function retestMistakes() {`,
  `  // accuracy by question type (where marks are lost: source / speaker / रूप / सन्धि …)
  const byType = Object.values(
    rows.reduce<Record<string, { type: string; correct: number; wrong: number; skipped: number }>>((acc, r) => {
      if (r.q.dropped) return acc;
      const t = (acc[r.q.type] ??= { type: r.q.type, correct: 0, wrong: 0, skipped: 0 });
      t[r.outcome]++;
      return acc;
    }, {}),
  ).sort((a, b) => b.correct + b.wrong + b.skipped - (a.correct + a.wrong + a.skipped));
  const exam = attempt.exam ?? examOfTestId(attempt.testId) ?? "tgt";
  // a blind guess among 4 options gains (correct − 3×wrong)/4 per question
  const guessEV = (attempt.marking.correct - (attempt.negative ? 3 * attempt.marking.wrong : 0)) / 4;

  async function retestMistakes() {`,
);
R(`launchGenerated({ kind: "custom", source: "mistakes",`, `launchGenerated({ exam, kind: "custom", source: "mistakes",`);
R(`>← History</Link>`, `>← इतिहास</Link>`);
R(
  `{new Date(attempt.submittedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })} · time taken {formatDuration(attempt.timeTakenSec)}
          {attempt.durationMin ? \` of \${attempt.durationMin}:00\` : ""}`,
  `{new Date(attempt.submittedAt).toLocaleString("hi-IN", { dateStyle: "medium", timeStyle: "short" })} · लगा समय {formatDuration(attempt.timeTakenSec)}
          {attempt.durationMin ? \` / \${attempt.durationMin}:00\` : ""}`,
);
R(`>Auto-submitted (time up)</span>`, `>समय समाप्त होने पर स्वतः जमा</span>`);
R(`<div className="text-sm text-muted">Your score</div>`, `<div className="text-sm text-muted">आपके अंक</div>`);
R(`<div className="text-muted">out of {sm.max}</div>`, `<div className="text-muted">{sm.max} में से</div>`);
R(`<Tile label="Correct" value={sm.correct} tone="good"`, `<Tile label="सही" value={sm.correct} tone="good"`);
R(`<Tile label="Wrong" value={sm.wrong} tone="bad" sub={attempt.negative ? \`−\${sm.negativeMarks}\` : "no penalty"} />`, `<Tile label="गलत" value={sm.wrong} tone="bad" sub={attempt.negative && attempt.marking.wrong ? \`−\${sm.negativeMarks}\` : "कटौती नहीं"} />`);
R(`<Tile label="Unattempted" value={sm.skipped} sub="0 marks" />`, `<Tile label="छोड़े" value={sm.skipped} sub="0 अंक" />`);
R(`<Tile label="Accuracy" value={\`\${Math.round(sm.accuracy * 100)}%\`} sub="of attempted" />`, `<Tile label="सटीकता" value={\`\${Math.round(sm.accuracy * 100)}%\`} sub="किए गए प्रश्नों में" />`);
R(`<Tile label="Attempted" value={sm.correct + sm.wrong} sub={\`of \${counts.all}\`} />`, `<Tile label="प्रयास" value={sm.correct + sm.wrong} sub={\`\${counts.all} में से\`} />`);
R(`<th className="px-4 py-2.5 font-medium">Section</th>
                <th className="px-2 font-medium">Score</th>
                <th className="px-2 font-medium">Correct</th>
                <th className="px-2 font-medium">Wrong</th>
                <th className="px-2 font-medium">Skipped</th>
                <th className="px-2 font-medium">Accuracy</th>`, `<th className="px-4 py-2.5 font-medium">खण्ड</th>
                <th className="px-2 font-medium">अंक</th>
                <th className="px-2 font-medium">सही</th>
                <th className="px-2 font-medium">गलत</th>
                <th className="px-2 font-medium">छोड़े</th>
                <th className="px-2 font-medium">सटीकता</th>`);
R(
  `      {/* weak areas */}`,
  `      {/* by question type */}
      {byType.length > 1 && (
        <div className="card p-5">
          <h2 className="font-semibold">प्रश्न-प्रकार के अनुसार</h2>
          <p className="mt-1 text-xs text-muted">किस तरह के प्रश्नों में अंक कट रहे हैं।</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {byType.map((t) => {
              const att = t.correct + t.wrong;
              const pct = att ? Math.round((t.correct / att) * 100) : null;
              return (
                <li key={t.type} className="flex items-center justify-between gap-3 rounded-lg bg-surface-2 px-3 py-2 text-sm">
                  <span className="font-medium">{TYPE_LABEL[t.type] ?? t.type}</span>
                  <span className="text-xs tabular-nums">
                    <span className="text-good">{t.correct}✓</span> <span className="text-bad">{t.wrong}✗</span> <span className="text-muted">{t.skipped}–</span>
                    {pct !== null && <b className={\`ml-2 \${pct >= 70 ? "text-good" : pct >= 40 ? "text-warn" : "text-bad"}\`}>{pct}%</b>}
                  </span>
                </li>
              );
            })}
          </ul>
          {attempt.negative && attempt.marking.wrong > 0 && (
            <p className="mt-3 text-xs text-muted">
              अनुमान-नियम: चार विकल्पों में बिना सोचे अनुमान का औसत लाभ {guessEV.toFixed(2)} अंक है (+{attempt.marking.correct} / −{attempt.marking.wrong})। एक विकल्प पक्का हटा सकें तो औसत लाभ{" "}
              {((attempt.marking.correct - 2 * attempt.marking.wrong) / 3).toFixed(2)} अंक, दो हटा सकें तो {((attempt.marking.correct - attempt.marking.wrong) / 2).toFixed(2)} अंक।
            </p>
          )}
        </div>
      )}

      {/* weak areas */}`,
);
R(`<h2 className="font-semibold">Topics to revise</h2>`, `<h2 className="font-semibold">दोहराने योग्य विषय</h2>`);
R(`              Retest wrong + skipped ({wrongIds.length})`, `              गलत + छोड़े प्रश्न दोबारा ({wrongIds.length})`);
R(`<span className="text-bad">{w.wrong} wrong</span>`, `<span className="text-bad">{w.wrong} गलत</span>`);
R(`<span className="text-muted"> · {w.skipped} skipped</span>`, `<span className="text-muted"> · {w.skipped} छोड़े</span>`);
R(`<h2 className="mr-2 text-lg font-bold">Solutions</h2>`, `<h2 className="mr-2 text-lg font-bold">हल</h2>`);
R(`{{ wrong: "Incorrect", skipped: "Unattempted", correct: "Correct", all: "All" }[f]}`, `{{ wrong: "गलत", skipped: "छोड़े", correct: "सही", all: "सभी" }[f]}`);
R(`<p className="mt-4 text-muted">Loading solutions…</p>`, `<p className="mt-4 text-muted">हल लोड हो रहे हैं…</p>`);
R(`<p className="text-muted">Nothing here.</p>`, `<p className="text-muted">यहाँ कुछ नहीं है।</p>`);
R(`<p className="py-10 text-center text-muted">Loading…</p>`, `<p className="py-10 text-center text-muted">लोड हो रहा है…</p>`);
R(`<p className="text-muted">This result was not found in this browser.</p>`, `<p className="text-muted">यह परिणाम इस ब्राउज़र में नहीं मिला।</p>`);
R(`<Link href="/history" className="btn mt-4">View history</Link>`, `<Link href="/history" className="btn mt-4">इतिहास देखें</Link>`);
fs.writeFileSync(f, s);

f = "src/components/SolutionCard.tsx";
s = fs.readFileSync(f, "utf8");
R(`const TYPE_LABEL: Record<string, string> = {`, `export const TYPE_LABEL: Record<string, string> = {`);
fs.writeFileSync(f, s);
console.log("ok");
