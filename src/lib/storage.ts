"use client";
// All browser persistence goes through this module so it can be swapped for a server DB later.
import { DEFAULT_MARKING, type Attempt, type Marking, type QStat, type Report, type Session, type Summary } from "./types";

const K = {
  attempts: "skt:attempts", // AttemptIndex[]
  attempt: (id: string) => `skt:attempt:${id}`,
  session: (sid: string) => `skt:session:${sid}`,
  activeByTest: "skt:active", // { [testId]: sid }
  qstats: "skt:qstats",
  settings: "skt:settings",
  reports: "skt:reports",
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn("localStorage write failed", key, e);
  }
}
function remove(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {}
}

export function newId(prefix = "") {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/* ---------- settings ---------- */
export interface Settings {
  marking: Marking;
}
export function getSettings(): Settings {
  const s = read<Partial<Settings>>(K.settings, {});
  return { marking: { ...DEFAULT_MARKING, ...(s.marking ?? {}) } };
}
export function saveSettings(s: Settings) {
  write(K.settings, s);
}

/* ---------- in-progress sessions ---------- */
export function getActiveSid(testId: string): string | undefined {
  return read<Record<string, string>>(K.activeByTest, {})[testId];
}
export function getSession(sid: string): Session | null {
  return read<Session | null>(K.session(sid), null);
}
export function saveSession(s: Session) {
  write(K.session(s.sid), s);
  const active = read<Record<string, string>>(K.activeByTest, {});
  if (active[s.test.id] !== s.sid) {
    active[s.test.id] = s.sid;
    write(K.activeByTest, active);
  }
}
export function dropSession(s: Pick<Session, "sid" | "test">) {
  remove(K.session(s.sid));
  const active = read<Record<string, string>>(K.activeByTest, {});
  if (active[s.test.id] === s.sid) {
    delete active[s.test.id];
    write(K.activeByTest, active);
  }
}

/* ---------- attempts ---------- */
export interface AttemptIndex {
  id: string;
  exam?: Attempt["exam"];
  testId: string;
  mode: Attempt["mode"];
  title: string;
  submittedAt: number;
  timeTakenSec: number;
  score: number;
  max: number;
  correct: number;
  wrong: number;
  skipped: number;
  sections: Pick<Summary["sections"][number], "subject" | "score" | "max">[];
}
export function listAttempts(): AttemptIndex[] {
  return read<AttemptIndex[]>(K.attempts, []);
}
export function getAttempt(id: string): Attempt | null {
  return read<Attempt | null>(K.attempt(id), null);
}
export function saveAttempt(a: Attempt) {
  write(K.attempt(a.id), a);
  const idx = listAttempts().filter((x) => x.id !== a.id);
  idx.unshift({
    id: a.id,
    exam: a.exam,
    testId: a.testId,
    mode: a.mode,
    title: a.title,
    submittedAt: a.submittedAt,
    timeTakenSec: a.timeTakenSec,
    score: a.summary.score,
    max: a.summary.max,
    correct: a.summary.correct,
    wrong: a.summary.wrong,
    skipped: a.summary.skipped,
    sections: a.summary.sections.map((s) => ({ subject: s.subject, score: s.score, max: s.max })),
  });
  write(K.attempts, idx);
}
export function deleteAttempt(id: string) {
  remove(K.attempt(id));
  write(K.attempts, listAttempts().filter((x) => x.id !== id));
}

/* ---------- per-question stats (for "my mistakes" / "unseen first" / topic accuracy) ---------- */
export function getQStats(): Record<string, QStat> {
  return read<Record<string, QStat>>(K.qstats, {});
}
export function recordQStats(results: { qid: string; outcome: "correct" | "wrong" | "skipped" }[], at = Date.now()) {
  const all = getQStats();
  for (const { qid, outcome } of results) {
    const s = (all[qid] ??= { seen: 0, correct: 0, wrong: 0, lastWrong: false, last: 0 });
    s.seen++;
    s.last = at;
    if (outcome === "correct") { s.correct++; s.lastWrong = false; }
    else if (outcome === "wrong") { s.wrong++; s.lastWrong = true; }
    // a skip leaves lastWrong unchanged: the mistake is still unresolved
  }
  write(K.qstats, all);
}

/* ---------- error reports ---------- */
export function listReports(): Report[] {
  return read<Report[]>(K.reports, []);
}
export function addReport(r: Report) {
  write(K.reports, [r, ...listReports().filter((x) => x.qid !== r.qid)]);
}
export function removeReport(qid: string) {
  write(K.reports, listReports().filter((x) => x.qid !== qid));
}
export function reportedIds(): string[] {
  return listReports().map((r) => r.qid);
}

export function resetAll() {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith("skt:")).forEach((k) => localStorage.removeItem(k));
  } catch {}
}
