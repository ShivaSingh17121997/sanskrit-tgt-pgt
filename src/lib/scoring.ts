import type { Marking, Question, SectionScore, Summary, TestSection } from "./types";

/**
 * Score a submitted test.
 * - correct: +marking.correct
 * - wrong:   −marking.wrong (only when negative marking is on)
 * - skipped: 0
 */
export function scoreAttempt(
  sections: TestSection[],
  responses: Record<string, number>,
  questions: Map<string, Pick<Question, "id" | "answer" | "subtopic" | "dropped">>,
  marking: Marking,
  negative: boolean,
): Summary {
  const penalty = negative ? marking.wrong : 0;
  const bySubtopic: Summary["bySubtopic"] = {};
  const sectionScores: SectionScore[] = [];
  let correct = 0, wrong = 0, skipped = 0;

  for (const sec of sections) {
    const s: SectionScore = { subject: sec.subject, name: sec.name, score: 0, max: 0, correct: 0, wrong: 0, skipped: 0 };
    for (const qid of sec.questionIds) {
      const q = questions.get(qid);
      if (!q || q.dropped) continue; // removed from the bank since the test was taken, or dropped by the board (never scored)
      s.max += marking.correct;
      const st = (bySubtopic[q.subtopic] ??= { correct: 0, wrong: 0, skipped: 0 });
      const r = responses[qid];
      if (r === undefined || r === null || r < 0) {
        s.skipped++; st.skipped++;
      } else if (r === q.answer) {
        s.correct++; st.correct++; s.score += marking.correct;
      } else {
        s.wrong++; st.wrong++; s.score -= penalty;
      }
    }
    correct += s.correct; wrong += s.wrong; skipped += s.skipped;
    sectionScores.push(s);
  }

  const max = sectionScores.reduce((a, s) => a + s.max, 0);
  const score = sectionScores.reduce((a, s) => a + s.score, 0);
  const attempted = correct + wrong;
  return {
    score: round2(score),
    max,
    correct,
    wrong,
    skipped,
    negativeMarks: round2(wrong * penalty),
    accuracy: attempted ? correct / attempted : 0,
    sections: sectionScores.map((s) => ({ ...s, score: round2(s.score) })),
    bySubtopic,
  };
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

export function formatDuration(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  const mm = String(m).padStart(2, "0"), ss = String(r).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
