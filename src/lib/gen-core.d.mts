import type { ExamId, Marking, QMeta, SubjectId, TestDef, TestSection } from "./types";

export type Spec = Partial<Record<SubjectId, number>>;
export interface Paper {
  title: string;
  durationMin: number;
  spec: Partial<Record<SubjectId, number>>;
  caps?: Partial<Record<SubjectId, Caps>>;
  excludeAdvanced?: boolean;
}
export interface Caps {
  multi?: number;
  hard?: number;
  /** absolute limit on hard questions (overrides hard) */
  hardMax?: number;
}
export const PAPERS: { full: Paper; short: Paper; sectional: Paper };
export const OLD_PATTERN_MARKING: Marking;
export const SUBJECTS: SubjectId[];
export const SUBJECT_NAMES: Record<SubjectId, string>;
export const MULTI_TYPES: Set<string>;
export function isAdvanced(q: { id: string; difficulty: number; type?: string; pyq?: unknown }): boolean;
export const TIER_WEIGHT: Record<"H" | "M" | "L", number>;
export const TOPIC_TEST_MAX: number;
export const UNIT_TEST_MAX: number;
export const MIN_TEST_SIZE: number;

export function rngFrom(seed: number | string): () => number;
export function shuffle<T>(arr: T[], rng: () => number): T[];

interface PickOpts {
  rng: () => number;
  usage?: Map<string, number>;
  subUsage?: Map<string, number>;
  weight: (subtopic: string) => number;
  prefer?: Set<string>;
  caps?: Caps;
}
export function pickSection(o: PickOpts & { pool: (Pick<QMeta, "id" | "subtopic"> & { type?: string; difficulty?: number })[]; n: number }): string[];
export function buildSections(
  o: Omit<PickOpts, "caps"> & {
    metas: QMeta[];
    spec: Spec;
    exclude?: Set<string>;
    caps?: Partial<Record<SubjectId, Caps>>;
    unitShares?: Partial<Record<SubjectId, Record<string, number>>>;
    excludeAdvanced?: boolean;
  },
): TestSection[];
export function mockUnitShares(syllabus: unknown, calibration: unknown, blend?: number): Partial<Record<SubjectId, Record<string, number>>>;
export function buildPyqTests(questions: { id: string; dropped?: boolean; pyq?: { exam: string; paper: string; qno: number } }[], exam: ExamId): TestDef[];
export function deal<T>(items: T[], k: number, key: (it: T) => string): T[][];
export function buildTopicAndUnitTests(syllabus: unknown, metas: QMeta[], exam: ExamId): TestDef[];
export function calibratedWeight(syllabus: unknown, calibration: unknown, blend?: number): (subtopic: string) => number;
export function toMetas(syllabus: unknown, questions: { id: string; subtopic: string; difficulty: number; type?: string; disabled?: boolean; dropped?: boolean }[]): {
  metas: QMeta[];
  weight: (subtopic: string) => number;
};
