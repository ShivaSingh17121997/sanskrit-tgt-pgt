"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getAttempt, listAttempts } from "@/lib/storage";
import type { Syllabus } from "@/lib/bank.server";
import type { ExamId } from "@/lib/types";

type Acc = Record<string, { correct: number; wrong: number; skipped: number }>;
const TIER = { H: "उच्च", M: "मध्यम", L: "निम्न" } as const;

export default function SyllabusView({ exam, title, syllabus, counts }: { exam: ExamId; title: string; syllabus: Syllabus; counts: Record<string, number> }) {
  const [acc, setAcc] = useState<Acc>({});
  useEffect(() => {
    const out: Acc = {};
    for (const a of listAttempts()) {
      const full = getAttempt(a.id);
      for (const [st, v] of Object.entries(full?.summary.bySubtopic ?? {})) {
        const o = (out[st] ??= { correct: 0, wrong: 0, skipped: 0 });
        o.correct += v.correct; o.wrong += v.wrong; o.skipped += v.skipped;
      }
    }
    setAcc(out);
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-1 text-muted">
        आधिकारिक पाठ्यक्रम का हर उप-विषय: बैंक में कितने प्रश्न हैं (लक्ष्य के सामने; उच्च प्राथमिकता = अधिक प्रश्न) और आपके सभी टेस्टों में उस विषय पर आपकी सटीकता।
      </p>
      <div className="mt-6 space-y-8">
        {syllabus.subjects.map((s) => {
          let have = 0, target = 0;
          s.units.forEach((u) => u.topics.forEach((t) => t.subtopics.forEach((st) => { have += counts[st.id] ?? 0; target += s.tierTargets[st.tier]; })));
          return (
            <section key={s.id}>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-xl font-bold">{s.name}</h2>
                <span className="text-sm text-muted">{have} / {target} प्रश्न</span>
              </div>
              <div className="mt-3 space-y-3">
                {s.units.map((u) => (
                  <details key={u.id} className="card group" open>
                    <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 font-semibold">
                      {u.name}
                      <span className="text-muted transition group-open:rotate-90">›</span>
                    </summary>
                    <div className="overflow-x-auto border-t border-line">
                      <table className="w-full min-w-[560px] text-sm">
                        <tbody>
                          {u.topics.map((t) => (
                            <TopicRows key={t.id} exam={exam} topic={t} counts={counts} acc={acc} targets={s.tierTargets} />
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </details>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function TopicRows({
  exam,
  topic,
  counts,
  acc,
  targets,
}: {
  exam: ExamId;
  topic: Syllabus["subjects"][number]["units"][number]["topics"][number];
  counts: Record<string, number>;
  acc: Acc;
  targets: Record<"H" | "M" | "L", number>;
}) {
  return (
    <>
      <tr className="bg-surface-2">
        <td colSpan={4} className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
          {topic.name}
          <Link href={`/${exam}/custom?topics=${topic.id}`} className="ml-3 normal-case tracking-normal text-primary underline">अभ्यास करें</Link>
        </td>
      </tr>
      {topic.subtopics.map((st) => {
        const have = counts[st.id] ?? 0, target = targets[st.tier];
        const a = acc[st.id];
        const att = a ? a.correct + a.wrong : 0;
        const pct = att ? Math.round((a!.correct / att) * 100) : null;
        return (
          <tr key={st.id} className="border-t border-line">
            <td className="px-4 py-2" title={st.desc}>{st.name}</td>
            <td className="w-24 px-2 text-xs text-muted">{TIER[st.tier]}</td>
            <td className="w-40 px-2">
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-2" aria-hidden>
                  <div className={`h-full ${have >= target ? "bg-good" : "bg-primary"}`} style={{ width: `${Math.min(100, (have / target) * 100)}%` }} />
                </div>
                <span className="text-xs tabular-nums text-muted">{have}/{target}</span>
              </div>
            </td>
            <td className="w-32 px-2 text-right text-xs tabular-nums">
              {pct === null ? (
                <span className="text-muted">अभी परीक्षित नहीं</span>
              ) : (
                <span className={pct >= 70 ? "text-good" : pct >= 40 ? "text-warn" : "text-bad"}>
                  {pct}% <span className="text-muted">({a!.correct}/{att})</span>
                </span>
              )}
            </td>
          </tr>
        );
      })}
    </>
  );
}
