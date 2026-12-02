"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getActiveSid, getSession, getSettings, dropSession, newId, saveSession } from "@/lib/storage";
import { formatDuration } from "@/lib/scoring";
import type { Marking, Session, TestDef, TestQuestion } from "@/lib/types";
import TestRunner from "./TestRunner";

/** Instructions / resume gate, then the exam screen. */
export default function TestShell({ test, questions, sid }: { test: TestDef; questions: TestQuestion[]; sid?: string }) {
  const [phase, setPhase] = useState<"loading" | "gate" | "running">("loading");
  const [existing, setExisting] = useState<Session | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [marking, setMarking] = useState<Marking | null>(null);

  useEffect(() => {
    setMarking(test.marking ?? getSettings().marking);
    const id = sid ?? getActiveSid(test.id);
    const s = id ? getSession(id) : null;
    setExisting(s && s.test.id === test.id ? s : null);
    setPhase("gate");
  }, [sid, test.id, test.marking]);

  const hasProgress = !!existing && (existing.elapsedSec > 0 || Object.keys(existing.responses).length > 0);

  function start(fresh: boolean) {
    let s: Session;
    if (!fresh && existing) s = existing;
    else {
      if (existing && fresh && existing.sid !== sid) dropSession(existing);
      s = {
        sid: sid ?? newId("s"),
        test,
        startedAt: Date.now(),
        elapsedSec: 0,
        responses: {},
        marked: [],
        visited: [],
        current: 0,
        qTime: {},
      };
    }
    saveSession(s);
    setSession(s);
    setPhase("running");
  }

  if (phase === "running" && session) return <TestRunner initial={session} questions={questions} />;

  const negative = test.negative !== false;
  const total = questions.length;
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link href={`/${test.exam ?? ""}`} className="text-sm text-muted hover:text-ink">← वापस</Link>
      <div className="card mt-3 p-6">
        <p className="text-sm font-medium text-primary">{modeLabel(test.mode)}</p>
        <h1 className="mt-1 text-2xl font-bold">{test.title}</h1>
        {test.subtitle && <p className="mt-1 text-sm text-muted">{test.subtitle}</p>}

        <div className="mt-6 grid grid-cols-3 gap-3 text-center">
          <Stat label="प्रश्न" value={String(total)} />
          <Stat label="समय" value={test.durationMin ? `${test.durationMin} मिनट` : "असीमित"} />
          <Stat label="पूर्णांक" value={marking ? String(questions.filter((q) => !q.dropped).length * marking.correct) : "…"} />
        </div>

        <div className="mt-6">
          <h2 className="text-sm font-semibold">खण्ड</h2>
          <ul className="mt-2 divide-y divide-line rounded-lg border border-line text-sm">
            {test.sections.map((s) => (
              <li key={s.subject} className="flex justify-between px-3 py-2">
                <span>{s.name}</span>
                <span className="text-muted">{s.questionIds.length} प्रश्न</span>
              </li>
            ))}
          </ul>
        </div>

        <ul className="mt-6 list-disc space-y-1.5 pl-5 text-sm text-muted">
          <li>
            अंकन: सही उत्तर <b className="text-good">+{marking?.correct ?? 3}</b>, गलत उत्तर{" "}
            {negative && (marking?.wrong ?? 1) > 0 ? <b className="text-bad">−{marking?.wrong ?? 1}</b> : <b>0</b>}, छोड़ा गया प्रश्न 0।
            {test.marking && " (यह पुराने पैटर्न का असली प्रश्नपत्र है, इसलिए उसी के अंकन से जाँचा जाएगा।)"}
          </li>
          {test.durationMin > 0 && <li>समय 00:00 होते ही टेस्ट अपने-आप जमा हो जाएगा।</li>}
          <li>आपके उत्तर साथ-साथ सहेजे जाते हैं। पेज बंद हो जाए तो वहीं से जारी रख सकते हैं (आपकी अनुपस्थिति में घड़ी रुकी रहती है)।</li>
          <li><b>चिह्नित करें</b> से बाद में प्रश्न पर लौटें। चिह्नित प्रश्न का उत्तर दिया हो तो वह भी जाँचा जाता है।</li>
          {questions.some((q) => q.dropped) && <li>बोर्ड द्वारा निरस्त प्रश्न दिखाए गए हैं, पर उनके अंक नहीं जुड़ते।</li>}
          <li>कीबोर्ड: विकल्प के लिए 1–4 या A–D, ← → से आगे-पीछे, M से चिह्नित।</li>
        </ul>

        <div className="mt-8 flex flex-wrap gap-3">
          {phase === "loading" ? null : hasProgress ? (
            <>
              <button className="btn btn-primary" onClick={() => start(false)}>
                जारी रखें ({Object.keys(existing!.responses).length}/{total} उत्तर · {formatDuration(existing!.elapsedSec)} बीते)
              </button>
              <button className="btn" onClick={() => start(true)}>नए सिरे से शुरू करें</button>
            </>
          ) : (
            <button className="btn btn-primary px-6" onClick={() => start(true)} disabled={!total}>
              टेस्ट शुरू करें
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-surface-2 px-2 py-3">
      <div className="text-xl font-bold">{value}</div>
      <div className="text-xs text-muted">{label}</div>
    </div>
  );
}

export function modeLabel(mode: TestDef["mode"]) {
  return {
    full: "फुल मॉक टेस्ट",
    sectional: "संस्कृत सेक्शनल टेस्ट",
    short: "शॉर्ट टेस्ट",
    pyq: "पिछले वर्ष का असली प्रश्नपत्र",
    unit: "खण्ड (इकाई) टेस्ट",
    topic: "टॉपिक टेस्ट",
    "random-full": "रैंडम फुल टेस्ट",
    "random-short": "रैंडम शॉर्ट टेस्ट",
    custom: "कस्टम टेस्ट",
  }[mode];
}
