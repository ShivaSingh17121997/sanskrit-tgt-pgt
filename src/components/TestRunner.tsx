"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { formatDuration } from "@/lib/scoring";
import { saveSession } from "@/lib/storage";
import { submitSession } from "@/lib/submit";
import type { Session, TestQuestion } from "@/lib/types";

type Status = "not-visited" | "not-answered" | "answered" | "marked" | "answered-marked";
const LETTERS = ["A", "B", "C", "D"];

export default function TestRunner({ initial, questions }: { initial: Session; questions: TestQuestion[] }) {
  const router = useRouter();
  const [s, setS] = useState<Session>(initial);
  const [showPalette, setShowPalette] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submittedRef = useRef(false);

  const total = questions.length;
  const cur = Math.min(s.current, total - 1);
  const q = questions[cur];
  const durationSec = s.test.durationMin * 60;
  const remaining = durationSec ? durationSec - s.elapsedSec : null;

  const sections = useMemo(() => {
    const out: { subject: string; name: string; start: number; end: number }[] = [];
    let i = 0;
    for (const sec of s.test.sections) {
      const n = sec.questionIds.filter((id) => questions.some((x) => x.id === id)).length;
      if (n) out.push({ subject: sec.subject, name: sec.name, start: i, end: i + n });
      i += n;
    }
    return out;
  }, [s.test.sections, questions]);
  const curSection = sections.find((x) => cur >= x.start && cur < x.end) ?? sections[0];

  const marked = useMemo(() => new Set(s.marked), [s.marked]);
  const visited = useMemo(() => new Set(s.visited), [s.visited]);
  const status = useCallback(
    (id: string): Status => {
      const a = s.responses[id] !== undefined, m = marked.has(id);
      if (a && m) return "answered-marked";
      if (m) return "marked";
      if (a) return "answered";
      return visited.has(id) ? "not-answered" : "not-visited";
    },
    [s.responses, marked, visited],
  );

  // persist every change
  useEffect(() => saveSession(s), [s]);

  // mark current question visited
  useEffect(() => {
    if (q && !s.visited.includes(q.id)) setS((p) => ({ ...p, visited: [...p.visited, q.id] }));
  }, [q, s.visited]);

  // clock: only runs while the tab is visible
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState !== "visible" || submittedRef.current) return;
      setS((p) => {
        const qid = questions[Math.min(p.current, questions.length - 1)]?.id;
        return { ...p, elapsedSec: p.elapsedSec + 1, qTime: qid ? { ...p.qTime, [qid]: (p.qTime[qid] ?? 0) + 1 } : p.qTime };
      });
    }, 1000);
    return () => clearInterval(t);
  }, [questions]);

  const doSubmit = useCallback(
    async (auto: boolean) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      setSubmitting(true);
      setError(null);
      try {
        const id = await submitSession(s, auto);
        router.replace(`/result/${id}`);
      } catch (e) {
        submittedRef.current = false;
        setSubmitting(false);
        setError((e as Error).message + " — आपके उत्तर सहेजे हुए हैं; फिर से प्रयास करें।");
      }
    },
    [s, router],
  );

  useEffect(() => {
    if (remaining !== null && remaining <= 0 && !submittedRef.current) void doSubmit(true);
  }, [remaining, doSubmit]);

  const go = useCallback((i: number) => {
    setS((p) => ({ ...p, current: Math.max(0, Math.min(total - 1, i)) }));
    setShowPalette(false);
  }, [total]);
  const choose = useCallback((opt: number) => {
    if (!q) return;
    setS((p) => ({ ...p, responses: { ...p.responses, [q.id]: opt } }));
  }, [q]);
  const clear = () => {
    if (!q) return;
    setS((p) => {
      const r = { ...p.responses };
      delete r[q.id];
      return { ...p, responses: r };
    });
  };
  const toggleMark = useCallback(() => {
    if (!q) return;
    setS((p) => ({ ...p, marked: p.marked.includes(q.id) ? p.marked.filter((x) => x !== q.id) : [...p.marked, q.id] }));
  }, [q]);

  // keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (confirm || submitting || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.target as HTMLElement)?.tagName === "INPUT" || (e.target as HTMLElement)?.tagName === "TEXTAREA") return;
      const k = e.key.toLowerCase();
      const idx = ["1", "2", "3", "4"].indexOf(k) >= 0 ? Number(k) - 1 : ["a", "b", "c", "d"].indexOf(k);
      if (idx >= 0) { choose(idx); e.preventDefault(); }
      else if (e.key === "ArrowRight") go(cur + 1);
      else if (e.key === "ArrowLeft") go(cur - 1);
      else if (k === "m") toggleMark();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirm, submitting, choose, go, toggleMark, cur]);

  if (!q) return <div className="p-10 text-center text-muted">इस टेस्ट में कोई प्रश्न नहीं है।</div>;

  const answeredCount = Object.keys(s.responses).length;
  const lowTime = remaining !== null && remaining <= 300;
  const selected = s.responses[q.id];

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-bg">
      {/* top bar */}
      <div className="flex items-center gap-3 border-b border-line bg-surface px-4 py-2.5">
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold">{s.test.title}</div>
          <div className="text-xs text-muted">{answeredCount}/{total} उत्तर दिए</div>
        </div>
        <div
          className={`rounded-lg px-3 py-1.5 font-mono text-lg font-bold tabular-nums ${lowTime ? "bg-bad-bg text-bad" : "bg-surface-2"}`}
          aria-label="शेष समय"
          title={remaining === null ? "लगा समय" : "शेष समय"}
        >
          {remaining === null ? formatDuration(s.elapsedSec) : formatDuration(remaining)}
        </div>
        <button className="btn lg:hidden" onClick={() => setShowPalette((v) => !v)} aria-expanded={showPalette}>
          प्रश्न-सूची
        </button>
        <button className="btn btn-primary" onClick={() => setConfirm(true)} disabled={submitting}>
          जमा करें
        </button>
      </div>

      {/* section tabs */}
      {sections.length > 1 && (
        <div className="flex gap-1 overflow-x-auto border-b border-line bg-surface px-4">
          {sections.map((sec) => {
            const ids = questions.slice(sec.start, sec.end).map((x) => x.id);
            const done = ids.filter((id) => s.responses[id] !== undefined).length;
            const active = sec === curSection;
            return (
              <button
                key={sec.subject}
                onClick={() => go(sec.start)}
                className={`shrink-0 border-b-2 px-3 py-2 text-sm font-medium ${active ? "border-primary text-primary" : "border-transparent text-muted hover:text-ink"}`}
              >
                {sec.name} <span className="text-xs opacity-75">({done}/{ids.length})</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        {/* question */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex-1 overflow-y-auto px-4 py-5">
            <div className="mx-auto max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-bold">प्रश्न {cur + 1}</span>
                <span className="text-muted">/ {total}</span>
                <span className="chip">{curSection?.name}</span>
                {q.pyq && <span className="chip bg-primary-soft text-primary">{q.pyq.exam} · प्र. {q.pyq.qno}</span>}
                {q.dropped && <span className="chip bg-warn-bg text-warn" title="बोर्ड की अंतिम उत्तरमाला में यह प्रश्न निरस्त है; इसके अंक नहीं जुड़ते">बोर्ड द्वारा निरस्त · अंक नहीं</span>}
                {marked.has(q.id) && <span className="chip bg-review-bg text-review">समीक्षा हेतु चिह्नित</span>}
              </div>
              {q.quote && <div className="verse mt-4">{q.quote}</div>}
              <p className={`qtext mt-4 text-[1.05rem] ${q.subject === "sanskrit" ? "skt" : ""}`}>{q.question}</p>
              {q.hi && <p className="qtext mt-1 text-[1.02rem] text-muted" lang="hi">{q.hi.question}</p>}
              <div className="mt-5 space-y-2.5" role="radiogroup" aria-label={`Options for question ${cur + 1}`}>
                {q.options.map((o, i) => {
                  const on = selected === i;
                  return (
                    <button
                      key={i}
                      role="radio"
                      aria-checked={on}
                      onClick={() => choose(i)}
                      className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition ${on ? "border-primary bg-primary-soft" : "border-line bg-surface hover:border-muted"}`}
                    >
                      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-sm font-semibold ${on ? "border-primary bg-primary text-primary-ink" : "border-line"}`}>
                        {LETTERS[i]}
                      </span>
                      <span className={`qtext pt-0.5 ${q.subject === "sanskrit" ? "skt" : ""}`}>
                        {o}
                        {q.hi?.options[i] && q.hi.options[i] !== o && <span className="block text-sm text-muted" lang="hi">{q.hi.options[i]}</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* actions */}
          <div className="border-t border-line bg-surface px-4 py-3">
            <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-2">
              <button className="btn" onClick={() => go(cur - 1)} disabled={cur === 0}>← पिछला</button>
              <button className="btn" onClick={clear} disabled={selected === undefined}>उत्तर हटाएँ</button>
              <button className={`btn ${marked.has(q.id) ? "border-review text-review" : ""}`} onClick={() => { toggleMark(); if (!marked.has(q.id)) go(cur + 1); }}>
                {marked.has(q.id) ? "चिह्न हटाएँ" : "चिह्नित करें और आगे"}
              </button>
              <div className="flex-1" />
              {cur < total - 1 ? (
                <button className="btn btn-primary" onClick={() => go(cur + 1)}>सहेजें और आगे →</button>
              ) : (
                <button className="btn btn-primary" onClick={() => setConfirm(true)}>समाप्त करें</button>
              )}
            </div>
          </div>
        </div>

        {/* palette */}
        <aside
          className={`${showPalette ? "fixed inset-x-0 bottom-0 top-[52px] z-50 block" : "hidden"} w-full overflow-y-auto border-l border-line bg-surface p-4 lg:static lg:block lg:w-80`}
        >
          <Legend />
          {sections.map((sec) => (
            <div key={sec.subject} className="mt-4">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{sec.name}</div>
              <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-8 lg:grid-cols-6">
                {questions.slice(sec.start, sec.end).map((x, k) => {
                  const i = sec.start + k;
                  return (
                    <button
                      key={x.id}
                      onClick={() => go(i)}
                      className={`relative h-9 rounded-md text-sm font-semibold ${PAL[status(x.id)]} ${i === cur ? "ring-2 ring-primary ring-offset-1 ring-offset-surface" : ""}`}
                      aria-label={`Question ${i + 1}: ${status(x.id).replace("-", " ")}`}
                    >
                      {i + 1}
                      {status(x.id) === "answered-marked" && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border border-surface bg-good" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </aside>
      </div>

      {confirm && (
        <SubmitDialog
          sections={sections.map((sec) => {
            const ids = questions.slice(sec.start, sec.end).map((x) => x.id);
            return {
              name: sec.name,
              total: ids.length,
              answered: ids.filter((id) => s.responses[id] !== undefined).length,
              marked: ids.filter((id) => marked.has(id)).length,
            };
          })}
          remaining={remaining}
          submitting={submitting}
          error={error}
          onCancel={() => setConfirm(false)}
          onSubmit={() => doSubmit(false)}
        />
      )}
      {submitting && !confirm && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 text-white">जमा हो रहा है…</div>
      )}
    </div>
  );
}

const PAL: Record<Status, string> = {
  "not-visited": "bg-surface-2 text-muted border border-line",
  "not-answered": "bg-bad-bg text-bad border border-bad/40",
  answered: "bg-good-bg text-good border border-good/40",
  marked: "bg-review-bg text-review border border-review/40",
  "answered-marked": "bg-review-bg text-review border border-review/40",
};

function Legend() {
  const items: [Status, string][] = [
    ["answered", "उत्तर दिया"],
    ["not-answered", "उत्तर नहीं दिया"],
    ["not-visited", "नहीं देखा"],
    ["marked", "चिह्नित"],
    ["answered-marked", "उत्तर + चिह्नित"],
  ];
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-muted">
      {items.map(([st, label]) => (
        <div key={st} className="flex items-center gap-2">
          <span className={`relative h-4 w-4 rounded ${PAL[st]}`}>
            {st === "answered-marked" && <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-good" />}
          </span>
          {label}
        </div>
      ))}
    </div>
  );
}

function SubmitDialog(props: {
  sections: { name: string; total: number; answered: number; marked: number }[];
  remaining: number | null;
  submitting: boolean;
  error: string | null;
  onCancel: () => void;
  onSubmit: () => void;
}) {
  const unanswered = props.sections.reduce((a, s) => a + s.total - s.answered, 0);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="submit-title">
      <div className="card w-full max-w-md p-5">
        <h2 id="submit-title" className="text-lg font-bold">टेस्ट जमा करें?</h2>
        {props.remaining !== null && <p className="mt-1 text-sm text-muted">शेष समय: {formatDuration(props.remaining)}</p>}
        <table className="mt-4 w-full text-sm">
          <thead className="text-left text-xs text-muted">
            <tr><th className="py-1 font-medium">खण्ड</th><th className="font-medium">उत्तर दिए</th><th className="font-medium">शेष</th><th className="font-medium">चिह्नित</th></tr>
          </thead>
          <tbody>
            {props.sections.map((s) => (
              <tr key={s.name} className="border-t border-line">
                <td className="py-1.5">{s.name}</td>
                <td className="text-good">{s.answered}</td>
                <td className="text-bad">{s.total - s.answered}</td>
                <td className="text-review">{s.marked}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {unanswered > 0 && <p className="mt-3 text-sm text-warn">{unanswered} प्रश्नों का उत्तर नहीं दिया गया है।</p>}
        {props.error && <p className="mt-3 text-sm text-bad">{props.error}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button className="btn" onClick={props.onCancel} disabled={props.submitting}>टेस्ट जारी रखें</button>
          <button className="btn btn-primary" onClick={props.onSubmit} disabled={props.submitting}>
            {props.submitting ? "जमा हो रहा है…" : "जमा करें"}
          </button>
        </div>
      </div>
    </div>
  );
}
