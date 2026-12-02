"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { formatDuration } from "@/lib/scoring";
import { getSession, listAttempts, type AttemptIndex } from "@/lib/storage";
import { examOfTestId, type ExamId, type Session } from "@/lib/types";

export default function HomeStats({ exam }: { exam: ExamId }) {
  const [attempts, setAttempts] = useState<AttemptIndex[] | null>(null);
  const [active, setActive] = useState<Session[]>([]);

  useEffect(() => {
    setAttempts(listAttempts().filter((a) => (a.exam ?? examOfTestId(a.testId)) === exam));
    try {
      const map = JSON.parse(localStorage.getItem("skt:active") ?? "{}") as Record<string, string>;
      setActive(
        Object.values(map)
          .map((sid) => getSession(sid))
          .filter((s): s is Session => !!s && (s.test.exam ?? examOfTestId(s.test.id)) === exam && (s.elapsedSec > 0 || Object.keys(s.responses).length > 0)),
      );
    } catch {
      setActive([]);
    }
  }, [exam]);

  if (!attempts) return null;
  if (!attempts.length && !active.length)
    return (
      <section className="card p-5 text-sm text-muted">
        अभी कोई टेस्ट नहीं दिया। अपनी स्थिति जानने के लिए एक <Link className="text-primary underline" href={`/${exam}/mock/short`}>शॉर्ट टेस्ट</Link> से शुरू करें।
      </section>
    );

  const recent = attempts.slice(0, 5);
  const avg = attempts.length ? attempts.reduce((a, x) => a + x.score / x.max, 0) / attempts.length : 0;
  const best = attempts.length ? Math.max(...attempts.map((x) => x.score / x.max)) : 0;

  return (
    <section className="grid gap-4 lg:grid-cols-[1fr_2fr]">
      <div className="card p-5">
        <h2 className="font-semibold">आपकी प्रगति</h2>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-surface-2 py-3"><div className="text-xl font-bold">{attempts.length}</div><div className="text-xs text-muted">टेस्ट दिए</div></div>
          <div className="rounded-xl bg-surface-2 py-3"><div className="text-xl font-bold">{Math.round(avg * 100)}%</div><div className="text-xs text-muted">औसत</div></div>
          <div className="rounded-xl bg-surface-2 py-3"><div className="text-xl font-bold">{Math.round(best * 100)}%</div><div className="text-xs text-muted">सर्वश्रेष्ठ</div></div>
        </div>
        {active.length > 0 && (
          <div className="mt-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted">अधूरे टेस्ट</div>
            <ul className="mt-2 space-y-1.5 text-sm">
              {active.map((s) => (
                <li key={s.sid}>
                  <Link className="text-primary underline" href={s.test.mode.startsWith("random") || s.test.mode === "custom" ? `/practice?sid=${s.sid}` : `/test/${s.test.id}`}>
                    जारी रखें: {s.test.title}
                  </Link>{" "}
                  <span className="text-muted">({Object.keys(s.responses).length} उत्तर · {formatDuration(s.elapsedSec)})</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className="card p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">हाल के परिणाम</h2>
          <Link href="/history" className="text-sm text-primary underline">पूरा इतिहास</Link>
        </div>
        <ul className="mt-3 divide-y divide-line">
          {recent.map((a) => (
            <li key={a.id}>
              <Link href={`/result/${a.id}`} className="flex items-center justify-between gap-3 py-2 text-sm hover:text-primary">
                <span className="min-w-0 truncate">{a.title}</span>
                <span className="shrink-0 tabular-nums">
                  <b>{a.score}</b>/{a.max} <span className="text-muted">· {new Date(a.submittedAt).toLocaleDateString("en-IN")}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
