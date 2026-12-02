"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import TestShell from "@/components/TestShell";
import { getSession } from "@/lib/storage";
import { fetchQuestions } from "@/lib/submit";
import type { Session, TestQuestion } from "@/lib/types";

/** Runs generated tests (random / custom) whose definition lives in the browser session. */
function Practice() {
  const sid = useSearchParams().get("sid");
  const [state, setState] = useState<{ session: Session; questions: TestQuestion[] } | { error: string } | null>(null);

  useEffect(() => {
    if (!sid) return setState({ error: "कोई टेस्ट नहीं चुना गया।" });
    const session = getSession(sid);
    if (!session) return setState({ error: "यह टेस्ट पहले ही जमा हो चुका है या समाप्त हो गया है।" });
    const ids = session.test.sections.flatMap((s) => s.questionIds);
    const subjectOf = new Map(session.test.sections.flatMap((s) => s.questionIds.map((id) => [id, s.subject] as const)));
    fetchQuestions(ids)
      .then((qs) =>
        setState({
          session,
          // strip answers and solutions before they reach the exam screen
          questions: qs.map((q) => ({ id: q.id, question: q.question, options: q.options, type: q.type, pyq: q.pyq, subject: subjectOf.get(q.id)! })),
        }),
      )
      .catch((e: Error) => setState({ error: e.message }));
  }, [sid]);

  if (!state) return <p className="p-10 text-center text-muted">Loading test…</p>;
  if ("error" in state)
    return (
      <div className="p-10 text-center">
        <p className="text-muted">{state.error}</p>
        <Link className="btn mt-4" href="/history">Go to history</Link>
      </div>
    );
  return <TestShell test={state.session.test} questions={state.questions} sid={state.session.sid} />;
}

export default function PracticePage() {
  return (
    <Suspense fallback={<p className="p-10 text-center text-muted">Loading test…</p>}>
      <Practice />
    </Suspense>
  );
}
