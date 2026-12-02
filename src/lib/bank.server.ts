import "server-only";
import fs from "node:fs";
import path from "node:path";
import { calibratedWeight, mockUnitShares, toMetas } from "./gen-core.mjs";
import { EXAM_IDS, examOfTestId, type ExamId, type QMeta, type Question, type SubjectId, type SubtopicInfo, type TestDef, type TestQuestion } from "./types";

const DATA = path.join(process.cwd(), "data");
const QDIR = path.join(DATA, "questions");

export interface SyllabusSubject {
  id: SubjectId;
  name: string;
  tierTargets: Record<"H" | "M" | "L", number>;
  units: { id: string; name: string; topics: { id: string; name: string; subtopics: { id: string; name: string; tier: "H" | "M" | "L"; desc?: string }[] }[] }[];
}
export interface Syllabus {
  exam: string;
  examId: ExamId;
  subjects: SyllabusSubject[];
}

interface Bank {
  exam: ExamId;
  syllabus: Syllabus;
  /** every question in data/questions (both exams + GK); membership in this exam = its subtopic is in this syllabus */
  questions: Map<string, Question>;
  metas: QMeta[];
  weight: (sub: string) => number;
  /** subtopic weights for Full/Short mocks, blended toward real-paper unit shares */
  mockWeight: (sub: string) => number;
  mockUnits: ReturnType<typeof mockUnitShares>;
  subtopics: Map<string, SubtopicInfo>;
  tests: TestDef[];
}

function listFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? listFiles(p) : e.name.endsWith(".json") ? [p] : [];
  });
}

const stamp = (f: string) => {
  try {
    const s = fs.statSync(f);
    return `${f}:${s.mtimeMs}:${s.size}`;
  } catch {
    return `${f}:-`;
  }
};

let qCache: { key: string; questions: Map<string, Question> } | null = null;
/** All questions, reloaded automatically when any question file changes. */
export function getAllQuestions(): Map<string, Question> {
  const files = listFiles(QDIR).sort();
  const key = files.map(stamp).join("|");
  if (qCache?.key === key) return qCache.questions;
  const questions = new Map<string, Question>();
  for (const f of files) {
    try {
      const arr = JSON.parse(fs.readFileSync(f, "utf8")) as Question[];
      for (const q of arr) questions.set(q.id, q);
    } catch (e) {
      console.error(`[bank] skipping unreadable ${path.relative(process.cwd(), f)}:`, (e as Error).message);
    }
  }
  qCache = { key, questions };
  return questions;
}

const cache = new Map<ExamId, { key: string; bank: Bank }>();

export function isExam(x: string): x is ExamId {
  return (EXAM_IDS as string[]).includes(x);
}

/** Per-exam view of the bank. */
export function getBank(exam: ExamId): Bank {
  const questions = getAllQuestions();
  const sylFile = path.join(DATA, "syllabus", `${exam}.json`);
  const setsFile = path.join(DATA, "sets", `${exam}.json`);
  const calFile = path.join(DATA, "calibration", `${exam}.json`);
  const key = [qCache?.key, stamp(sylFile), stamp(setsFile), stamp(calFile)].join("#");
  const hit = cache.get(exam);
  if (hit?.key === key) return hit.bank;

  const syllabus = JSON.parse(fs.readFileSync(sylFile, "utf8")) as Syllabus;
  const { metas, weight } = toMetas(syllabus, [...questions.values()]) as { metas: QMeta[]; weight: (s: string) => number };

  const subtopics = new Map<string, SubtopicInfo>();
  for (const s of syllabus.subjects)
    for (const u of s.units)
      for (const t of u.topics)
        for (const st of t.subtopics)
          subtopics.set(st.id, { id: st.id, name: st.name, tier: st.tier, subject: s.id, unit: u.id, unitName: u.name, topic: t.id, topicName: t.name });

  let tests: TestDef[] = [];
  try {
    tests = JSON.parse(fs.readFileSync(setsFile, "utf8")) as TestDef[];
    for (const t of tests) for (const s of t.sections) s.questionIds = s.questionIds.filter((id) => questions.has(id) && !questions.get(id)!.disabled);
    tests = tests.filter((t) => t.sections.some((s) => s.questionIds.length));
  } catch {
    tests = [];
  }

  let calibration: unknown = null;
  try {
    calibration = JSON.parse(fs.readFileSync(calFile, "utf8"));
  } catch {}
  const bank: Bank = {
    exam,
    syllabus,
    questions,
    metas,
    weight,
    mockWeight: calibratedWeight(syllabus, calibration),
    mockUnits: mockUnitShares(syllabus, calibration),
    subtopics,
    tests,
  };
  cache.set(exam, { key, bank });
  return bank;
}

let verCache: { mtime: number; data: Record<string, { status: Question["check"] }> } | null = null;
/** Answer-check status per question id, written by the verify scripts. */
export function getVerification(): Record<string, { status: Question["check"] }> {
  const f = path.join(DATA, "verification.json");
  try {
    const mtime = fs.statSync(f).mtimeMs;
    if (verCache?.mtime !== mtime) verCache = { mtime, data: JSON.parse(fs.readFileSync(f, "utf8")) };
    return verCache.data;
  } catch {
    return {};
  }
}

export function getTest(id: string): TestDef | undefined {
  const exam = examOfTestId(id);
  return exam ? getBank(exam).tests.find((t) => t.id === id) : undefined;
}

export function toTestQuestions(test: TestDef): TestQuestion[] {
  const questions = getAllQuestions();
  return test.sections.flatMap((s) =>
    s.questionIds.flatMap((id) => {
      const q = questions.get(id);
      if (!q) return [];
      const t: TestQuestion = { id: q.id, question: q.question, options: q.options, type: q.type, pyq: q.pyq, subject: s.subject };
      if (q.quote) t.quote = q.quote;
      if (q.dropped) t.dropped = true;
      if (q.hi) t.hi = { question: q.hi.question, options: q.hi.options };
      return [t];
    }),
  );
}

type SubLook = Pick<SubtopicInfo, "name" | "topicName" | "unitName" | "subject">;
/** Small serialisable lookup for client pages: subtopic id -> names (both exams). */
export function subtopicLookup(): Record<string, SubLook> {
  const out: Record<string, SubLook> = {};
  for (const exam of EXAM_IDS)
    for (const [id, s] of getBank(exam).subtopics) out[id] ??= { name: s.name, topicName: s.topicName, unitName: s.unitName, subject: s.subject };
  return out;
}

export function countsBySubtopic(exam: ExamId): Record<string, number> {
  const c: Record<string, number> = {};
  for (const m of getBank(exam).metas) c[m.subtopic] = (c[m.subtopic] ?? 0) + 1;
  return c;
}
