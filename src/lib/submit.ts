"use client";
import { scoreAttempt } from "./scoring";
import { dropSession, getSettings, newId, recordQStats, saveAttempt } from "./storage";
import type { Attempt, Question, Session } from "./types";

export async function fetchQuestions(ids: string[]): Promise<Question[]> {
  const res = await fetch("/api/questions", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ids }),
  });
  if (!res.ok) throw new Error(`Could not load questions (${res.status})`);
  return ((await res.json()) as { questions: Question[] }).questions;
}

/** Scores the session, stores the attempt, updates per-question stats, clears the session. Returns attempt id. */
export async function submitSession(session: Session, autoSubmitted: boolean): Promise<string> {
  const ids = session.test.sections.flatMap((s) => s.questionIds);
  const qs = await fetchQuestions(ids);
  const map = new Map(qs.map((q) => [q.id, q]));
  // old-pattern previous-year papers carry their own marking (+4, no negative); everything else uses Settings
  const marking = session.test.marking ?? getSettings().marking;
  const negative = session.test.negative !== false;
  const summary = scoreAttempt(session.test.sections, session.responses, map, marking, negative);
  const attempt: Attempt = {
    id: newId("a"),
    exam: session.test.exam,
    testId: session.test.id,
    mode: session.test.mode,
    title: session.test.title,
    startedAt: session.startedAt,
    submittedAt: Date.now(),
    timeTakenSec: session.elapsedSec,
    durationMin: session.test.durationMin,
    marking,
    negative,
    autoSubmitted,
    // keep the test definition so the result still renders if the set is rebuilt later
    sections: session.test.sections,
    responses: session.responses,
    qTime: session.qTime,
    summary,
  };
  saveAttempt(attempt);
  recordQStats(
    ids.filter((id) => map.has(id) && !map.get(id)!.dropped).map((qid) => {
      const r = session.responses[qid];
      return { qid, outcome: r === undefined ? "skipped" : r === map.get(qid)!.answer ? "correct" : "wrong" };
    }),
  );
  dropSession(session);
  return attempt.id;
}
