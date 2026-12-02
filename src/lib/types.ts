export type ExamId = "tgt" | "pgt";
export const EXAM_IDS: ExamId[] = ["tgt", "pgt"];
export const EXAM_INFO: Record<ExamId, { short: string; name: string; full: string; date: string; dateISO: string; posts: number; advt: string; code: string }> = {
  tgt: { short: "TGT", name: "UP TGT संस्कृत", full: "प्रशिक्षित स्नातक (TGT) संस्कृत", date: "23–24 दिसम्बर 2026", dateISO: "2026-12-23", posts: 1289, advt: "07/2026", code: "02" },
  pgt: { short: "PGT", name: "UP PGT संस्कृत", full: "प्रवक्ता (PGT) संस्कृत", date: "15–16 दिसम्बर 2026", dateISO: "2026-12-15", posts: 264, advt: "06/2026", code: "05" },
};
export function examOfTestId(id: string): ExamId | undefined {
  const e = id.split("-")[0];
  return e === "tgt" || e === "pgt" ? e : undefined;
}

export type SubjectId = "sanskrit" | "gk";

export const SUBJECT_NAMES: Record<SubjectId, string> = {
  sanskrit: "संस्कृत",
  gk: "सामान्य ज्ञान",
};
export const SUBJECT_ORDER: SubjectId[] = ["sanskrit", "gk"];

export interface Solution {
  concept: string;
  steps?: string[];
  optionNotes: string[];
  trap?: string;
  anvaya?: string;
  arth?: string;
}

/** Hindi version of an English (GK) question. */
export interface HindiText {
  question: string;
  options: string[];
  concept?: string;
  optionNotes?: string[];
  trap?: string;
}

export interface Question {
  id: string;
  subtopic: string;
  type: string;
  difficulty: 1 | 2 | 3;
  /** verse or line the question is about, shown in a verse box above the stem */
  quote?: string;
  question: string;
  options: string[];
  answer: number;
  textRef?: { text: string; part?: string; verse?: number | string; edition?: string };
  form?: Record<string, unknown>;
  calc?: string;
  source?: string;
  asOf?: string;
  hi?: HindiText;
  solution: Solution;
  /** real previous-year question dropped by the board ("F" in the final key): shown, never scored */
  dropped?: boolean;
  /** PYQ: note on a debatable official answer */
  boardNote?: string;
  disabled?: boolean;
  sourceCheck?: { status: "ncert-verified" | "ncert-partial" | "ncert-not-found"; file?: string | null; quote?: string | null; note?: string | null; at?: string };
  constitutionCheck?: { status: "verified"; quote?: string | null; text?: string; at?: string };
  /** set on real previous-year exam questions */
  pyq?: { exam: string; paper: string; qno: number; inSyllabus2026?: { tgt: boolean; pgt: boolean }; note?: string };
  /** filled by the API from data/verification.json */
  check?: "machine-checked+double-solved" | "double-solved" | "disputed" | "machine-checked" | "official-key" | "official-key-debated" | "table-checked" | "quote-checked" | "reviewed";
}

/** What the test screen receives: no answer key, no solution. */
export type TestQuestion = Pick<Question, "id" | "question" | "options" | "type" | "pyq" | "quote" | "dropped"> & { subject: SubjectId; hi?: Pick<HindiText, "question" | "options"> };

export interface SubtopicInfo {
  id: string;
  name: string;
  tier: "H" | "M" | "L";
  subject: SubjectId;
  unit: string;
  unitName: string;
  topic: string;
  topicName: string;
}

export interface QMeta {
  id: string;
  subject: SubjectId;
  unit: string;
  topic: string;
  subtopic: string;
  difficulty: number;
  type?: string;
  pyq?: boolean;
  advanced?: boolean;
}

export type TestMode = "full" | "short" | "sectional" | "pyq" | "unit" | "topic" | "random-full" | "random-short" | "custom";

export interface TestSection {
  subject: SubjectId;
  name: string;
  questionIds: string[];
}

export interface TestDef {
  id: string;
  exam: ExamId;
  mode: TestMode;
  title: string;
  subtitle?: string;
  /** 0 = untimed */
  durationMin: number;
  /** false = no negative marking for this test (custom option) */
  negative?: boolean;
  sections: TestSection[];
  subject?: SubjectId;
  unit?: string;
  topic?: string;
  /** fixed marking for this test (old-pattern previous-year papers: +4, no negative); overrides Settings */
  marking?: Marking;
}

export interface Marking {
  correct: number;
  /** penalty per wrong answer, stored positive (1 means −1) */
  wrong: number;
}

export const DEFAULT_MARKING: Marking = { correct: 3, wrong: 1 };

export interface Session {
  sid: string;
  test: TestDef;
  startedAt: number;
  elapsedSec: number;
  responses: Record<string, number>;
  marked: string[];
  visited: string[];
  current: number;
  qTime: Record<string, number>;
}

export interface SectionScore {
  subject: SubjectId;
  name: string;
  score: number;
  max: number;
  correct: number;
  wrong: number;
  skipped: number;
}

export interface Summary {
  score: number;
  max: number;
  correct: number;
  wrong: number;
  skipped: number;
  negativeMarks: number;
  /** correct / attempted, 0..1 */
  accuracy: number;
  sections: SectionScore[];
  bySubtopic: Record<string, { correct: number; wrong: number; skipped: number }>;
}

export interface Attempt {
  id: string;
  exam?: ExamId;
  testId: string;
  mode: TestMode;
  title: string;
  startedAt: number;
  submittedAt: number;
  timeTakenSec: number;
  durationMin: number;
  marking: Marking;
  negative: boolean;
  autoSubmitted: boolean;
  sections: TestSection[];
  responses: Record<string, number>;
  qTime: Record<string, number>;
  summary: Summary;
}

export interface QStat {
  seen: number;
  correct: number;
  wrong: number;
  lastWrong: boolean;
  last: number;
}

export interface Report {
  qid: string;
  note: string;
  at: number;
}
