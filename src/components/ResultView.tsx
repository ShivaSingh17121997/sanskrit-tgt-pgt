"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { formatDuration } from "@/lib/scoring";
import { getAttempt } from "@/lib/storage";
import { fetchQuestions } from "@/lib/submit";
import { launchGenerated } from "@/lib/launch";
import { examOfTestId, type Attempt, type Question } from "@/lib/types";
import SolutionCard, { TYPE_LABEL, type SubLookup } from "./SolutionCard";

type Filter = "wrong" | "skipped" | "correct" | "all";

export default function ResultView({ attemptId, subtopics }: { attemptId: string; subtopics: SubLookup }) {
  const router = useRouter();
  const [attempt, setAttempt] = useState<Attempt | null | undefined>(undefined);
  const [questions, setQuestions] = useState<Map<string, Question> | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const a = getAttempt(attemptId);
    setAttempt(a);
    if (!a) return;
    fetchQuestions(a.sections.flatMap((s) => s.questionIds))
      .then((qs) => setQuestions(new Map(qs.map((q) => [q.id, q]))))
      .catch((e: Error) => setLoadError(e.message));
  }, [attemptId]);

  const rows = useMemo(() => {
    if (!attempt || !questions) return [];
    let n = 0;
    return attempt.sections.flatMap((sec) =>
      sec.questionIds.flatMap((id) => {
        const q = questions.get(id);
        if (!q) return [];
        n++;
        const r = attempt.responses[id];
        const outcome: Exclude<Filter, "all"> = q.dropped || r === undefined ? "skipped" : r === q.answer ? "correct" : "wrong";
        return [{ n, q, section: sec.name, response: r, outcome, time: attempt.qTime?.[id] ?? 0 }];
      }),
    );
  }, [attempt, questions]);

  if (attempt === undefined) return <p className="py-10 text-center text-muted">लोड हो रहा है…</p>;
  if (attempt === null)
    return (
      <div className="py-10 text-center">
        <p className="text-muted">यह परिणाम इस ब्राउज़र में नहीं मिला।</p>
        <Link href="/history" className="btn mt-4">इतिहास देखें</Link>
      </div>
    );

  const sm = attempt.summary;
  const pct = sm.max ? (sm.score / sm.max) * 100 : 0;
  const counts = { wrong: sm.wrong, skipped: sm.skipped, correct: sm.correct, all: sm.correct + sm.wrong + sm.skipped };
  const active: Filter = filter ?? (sm.wrong ? "wrong" : "all");
  const shown = rows.filter((r) => active === "all" || r.outcome === active);
  const wrongIds = rows.filter((r) => r.outcome !== "correct").map((r) => r.q.id);

  const weak = Object.entries(sm.bySubtopic)
    .map(([id, v]) => ({ id, ...v, total: v.correct + v.wrong + v.skipped }))
    .filter((x) => x.wrong + x.skipped > 0)
    .sort((a, b) => b.wrong + b.skipped - (a.wrong + a.skipped) || a.correct - b.correct)
    .slice(0, 8);

  // accuracy by question type (where marks are lost: source / speaker / रूप / सन्धि …)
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

  async function retestMistakes() {
    setBusy(true);
    try {
      router.push(await launchGenerated({ exam, kind: "custom", source: "mistakes", onlyIds: wrongIds, count: wrongIds.length, durationMin: wrongIds.length }));
    } catch (e) {
      alert((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link href="/history" className="text-sm text-muted hover:text-ink">← इतिहास</Link>
        <h1 className="mt-2 text-2xl font-bold">{attempt.title}</h1>
        <p className="text-sm text-muted">
          {new Date(attempt.submittedAt).toLocaleString("hi-IN", { dateStyle: "medium", timeStyle: "short" })} · लगा समय {formatDuration(attempt.timeTakenSec)}
          {attempt.durationMin ? ` / ${attempt.durationMin}:00` : ""}
          {attempt.autoSubmitted && <span className="chip ml-2 bg-warn-bg text-warn">समय समाप्त होने पर स्वतः जमा</span>}
        </p>
      </div>

      {/* score */}
      <div className="card grid gap-6 p-5 md:grid-cols-[auto_1fr]">
        <div className="text-center md:border-r md:border-line md:pr-8">
          <div className="text-sm text-muted">आपके अंक</div>
          <div className="text-5xl font-bold tabular-nums">{sm.score}</div>
          <div className="text-muted">{sm.max} में से</div>
          <div className={`mt-2 text-lg font-semibold ${pct >= 60 ? "text-good" : pct >= 40 ? "text-warn" : "text-bad"}`}>{pct.toFixed(1)}%</div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <Tile label="सही" value={sm.correct} tone="good" sub={`+${sm.correct * attempt.marking.correct}`} />
          <Tile label="गलत" value={sm.wrong} tone="bad" sub={attempt.negative && attempt.marking.wrong ? `−${sm.negativeMarks}` : "कटौती नहीं"} />
          <Tile label="छोड़े" value={sm.skipped} sub="0 अंक" />
          <Tile label="सटीकता" value={`${Math.round(sm.accuracy * 100)}%`} sub="किए गए प्रश्नों में" />
          <Tile label="प्रयास" value={sm.correct + sm.wrong} sub={`${counts.all} में से`} />
        </div>
      </div>

      {/* sections */}
      {sm.sections.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="text-left text-xs text-muted">
              <tr className="border-b border-line">
                <th className="px-4 py-2.5 font-medium">खण्ड</th>
                <th className="px-2 font-medium">अंक</th>
                <th className="px-2 font-medium">सही</th>
                <th className="px-2 font-medium">गलत</th>
                <th className="px-2 font-medium">छोड़े</th>
                <th className="px-2 font-medium">सटीकता</th>
              </tr>
            </thead>
            <tbody>
              {sm.sections.map((s) => {
                const att = s.correct + s.wrong;
                return (
                  <tr key={s.subject} className="border-b border-line last:border-0">
                    <td className="px-4 py-2.5 font-medium">{s.name}</td>
                    <td className="px-2 tabular-nums"><b>{s.score}</b> / {s.max}</td>
                    <td className="px-2 text-good tabular-nums">{s.correct}</td>
                    <td className="px-2 text-bad tabular-nums">{s.wrong}</td>
                    <td className="px-2 tabular-nums text-muted">{s.skipped}</td>
                    <td className="px-2 tabular-nums">{att ? Math.round((s.correct / att) * 100) : 0}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* by question type */}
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
                    {pct !== null && <b className={`ml-2 ${pct >= 70 ? "text-good" : pct >= 40 ? "text-warn" : "text-bad"}`}>{pct}%</b>}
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

      {/* weak areas */}
      {weak.length > 0 && (
        <div className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold">दोहराने योग्य विषय</h2>
            <button className="btn btn-primary" onClick={retestMistakes} disabled={busy || !wrongIds.length}>
              गलत + छोड़े प्रश्न दोबारा ({wrongIds.length})
            </button>
          </div>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {weak.map((w) => (
              <li key={w.id} className="flex items-center justify-between gap-3 rounded-lg bg-surface-2 px-3 py-2 text-sm">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{subtopics[w.id]?.name ?? w.id}</span>
                  <span className="text-xs text-muted">{subtopics[w.id]?.topicName}</span>
                </span>
                <span className="shrink-0 text-xs">
                  <span className="text-bad">{w.wrong} गलत</span>
                  {w.skipped > 0 && <span className="text-muted"> · {w.skipped} छोड़े</span>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* solutions */}
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="mr-2 text-lg font-bold">हल</h2>
          {(["wrong", "skipped", "correct", "all"] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full border px-3 py-1 text-sm font-medium ${active === f ? "border-primary bg-primary-soft text-primary" : "border-line text-muted hover:text-ink"}`}
            >
              {{ wrong: "गलत", skipped: "छोड़े", correct: "सही", all: "सभी" }[f]} ({counts[f]})
            </button>
          ))}
        </div>
        {loadError && <p className="mt-4 text-bad">{loadError}</p>}
        {!questions && !loadError && <p className="mt-4 text-muted">हल लोड हो रहे हैं…</p>}
        <div className="mt-4 space-y-4">
          {shown.map((r) => (
            <SolutionCard key={r.q.id} n={r.n} q={r.q} section={r.section} response={r.response} timeSec={r.time} subtopics={subtopics} />
          ))}
          {questions && !shown.length && <p className="text-muted">यहाँ कुछ नहीं है।</p>}
        </div>
      </div>
    </div>
  );
}

function Tile({ label, value, sub, tone }: { label: string; value: number | string; sub?: string; tone?: "good" | "bad" }) {
  return (
    <div className={`rounded-xl px-3 py-3 ${tone === "good" ? "bg-good-bg" : tone === "bad" ? "bg-bad-bg" : "bg-surface-2"}`}>
      <div className={`text-2xl font-bold tabular-nums ${tone === "good" ? "text-good" : tone === "bad" ? "text-bad" : ""}`}>{value}</div>
      <div className="text-xs font-medium">{label}</div>
      {sub && <div className="text-xs text-muted">{sub}</div>}
    </div>
  );
}
