"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { modeLabel } from "@/components/TestShell";
import { formatDuration } from "@/lib/scoring";
import { deleteAttempt, listAttempts, type AttemptIndex } from "@/lib/storage";
import { SUBJECT_NAMES, SUBJECT_ORDER } from "@/lib/types";

type F = "all" | "mock" | "topic" | "custom";

export default function HistoryPage() {
  const [rows, setRows] = useState<AttemptIndex[] | null>(null);
  const [f, setF] = useState<F>("all");
  useEffect(() => setRows(listAttempts()), []);

  const shown = useMemo(
    () =>
      (rows ?? []).filter((a) =>
        f === "all" ? true
        : f === "mock" ? ["full", "short", "sectional", "pyq", "random-full", "random-short"].includes(a.mode)
        : f === "topic" ? a.mode === "topic" || a.mode === "unit"
        : a.mode === "custom",
      ),
    [rows, f],
  );

  const subjectAvg = SUBJECT_ORDER.map((s) => {
    const secs = (rows ?? []).flatMap((a) => a.sections.filter((x) => x.subject === s));
    const sc = secs.reduce((a, x) => a + x.score, 0), mx = secs.reduce((a, x) => a + x.max, 0);
    return { s, pct: mx ? (sc / mx) * 100 : null, n: secs.length };
  });

  if (!rows) return <p className="py-10 text-center text-muted">लोड हो रहा है…</p>;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">इतिहास</h1>
      {rows.length === 0 ? (
        <p className="card p-6 text-muted">अभी कोई टेस्ट नहीं दिया।</p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {subjectAvg.map(({ s, pct, n }) => (
              <div key={s} className="card p-4">
                <div className="text-sm text-muted">{SUBJECT_NAMES[s]}: औसत अंक</div>
                <div className="mt-1 text-2xl font-bold">{pct === null ? "—" : `${pct.toFixed(1)}%`}</div>
                <div className="text-xs text-muted">{n} खण्डों में</div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {(["all", "mock", "topic", "custom"] as F[]).map((x) => (
              <button
                key={x}
                onClick={() => setF(x)}
                className={`rounded-full border px-3 py-1 text-sm font-medium ${f === x ? "border-primary bg-primary-soft text-primary" : "border-line text-muted"}`}
              >
                {{ all: "सभी", mock: "मॉक टेस्ट", topic: "टॉपिक टेस्ट", custom: "कस्टम" }[x]}
              </button>
            ))}
          </div>

          <div className="card overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="text-left text-xs text-muted">
                <tr className="border-b border-line">
                  <th className="px-4 py-2.5 font-medium">टेस्ट</th>
                  <th className="px-2 font-medium">तिथि</th>
                  <th className="px-2 font-medium">अंक</th>
                  <th className="px-2 font-medium">%</th>
                  <th className="px-2 font-medium">✓ / ✗ / –</th>
                  <th className="px-2 font-medium">समय</th>
                  <th className="px-2" />
                </tr>
              </thead>
              <tbody>
                {shown.map((a) => {
                  const pct = a.max ? (a.score / a.max) * 100 : 0;
                  return (
                    <tr key={a.id} className="border-b border-line last:border-0">
                      <td className="px-4 py-2.5">
                        <Link href={`/result/${a.id}`} className="font-medium hover:text-primary">{a.title}</Link>
                        <div className="text-xs text-muted">{modeLabel(a.mode)}</div>
                      </td>
                      <td className="px-2 text-muted">{new Date(a.submittedAt).toLocaleString("hi-IN", { dateStyle: "medium", timeStyle: "short" })}</td>
                      <td className="px-2 tabular-nums"><b>{a.score}</b>/{a.max}</td>
                      <td className={`px-2 tabular-nums font-semibold ${pct >= 60 ? "text-good" : pct >= 40 ? "text-warn" : "text-bad"}`}>{pct.toFixed(1)}</td>
                      <td className="px-2 tabular-nums">
                        <span className="text-good">{a.correct}</span> / <span className="text-bad">{a.wrong}</span> / <span className="text-muted">{a.skipped}</span>
                      </td>
                      <td className="px-2 tabular-nums text-muted">{formatDuration(a.timeTakenSec)}</td>
                      <td className="px-2 text-right">
                        <button
                          className="text-xs text-muted underline hover:text-bad"
                          onClick={() => {
                            if (confirm(`यह परिणाम मिटाएँ (${a.title})?`)) {
                              deleteAttempt(a.id);
                              setRows(listAttempts());
                            }
                          }}
                        >
                          मिटाएँ
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
