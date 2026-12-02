// Run: npm test   (node --test with type stripping for the .ts module)
import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreAttempt, formatDuration } from "../src/lib/scoring.ts";
import { rngFrom, buildSections, deal, pickSection } from "../src/lib/gen-core.mjs";

const qmap = new Map(
  [
    ["P1", 0, "a"], ["P2", 1, "a"], ["P3", 2, "b"], ["P4", 3, "b"],
    ["C1", 0, "c"], ["C2", 1, "c"],
    ["G1", 2, "g"],
  ].map(([id, answer, subtopic]) => [id, { id, answer, subtopic }]),
);
const sections = [
  { subject: "sanskrit", name: "Physics", questionIds: ["P1", "P2", "P3", "P4"] },
  { subject: "gk", name: "Chemistry", questionIds: ["C1", "C2"] },
  { subject: "gk", name: "General Studies", questionIds: ["G1"] },
];

test("+3 / −1 marking with skips", () => {
  // P1 correct, P2 wrong, P3 skipped, P4 correct, C1 wrong, C2 correct, G1 skipped
  const r = { P1: 0, P2: 0, P4: 3, C1: 2, C2: 1 };
  const s = scoreAttempt(sections, r, qmap, { correct: 3, wrong: 1 }, true);
  assert.equal(s.correct, 3);
  assert.equal(s.wrong, 2);
  assert.equal(s.skipped, 2);
  assert.equal(s.score, 3 * 3 - 2);
  assert.equal(s.max, 21);
  assert.equal(s.negativeMarks, 2);
  assert.equal(s.accuracy, 3 / 5);
  assert.deepEqual(s.sections.map((x) => x.score), [5, 2, 0]);
  assert.deepEqual(s.bySubtopic.a, { correct: 1, wrong: 1, skipped: 0 });
  assert.deepEqual(s.bySubtopic.b, { correct: 1, wrong: 0, skipped: 1 });
});

test("negative marking off → wrong answers cost nothing", () => {
  const s = scoreAttempt(sections, { P1: 1, P2: 0 }, qmap, { correct: 3, wrong: 1 }, false);
  assert.equal(s.score, 0);
  assert.equal(s.negativeMarks, 0);
});

test("fractional penalty, all wrong → negative total", () => {
  const r = { P1: 1, P2: 0, P3: 0, P4: 0, C1: 1, C2: 0, G1: 0 };
  const s = scoreAttempt(sections, r, qmap, { correct: 3, wrong: 0.75 }, true);
  assert.equal(s.score, -5.25);
});

test("questions missing from the bank are ignored, not counted", () => {
  const s = scoreAttempt([{ subject: "sanskrit", name: "P", questionIds: ["P1", "GONE"] }], { P1: 0, GONE: 2 }, qmap, { correct: 3, wrong: 1 }, true);
  assert.equal(s.max, 3);
  assert.equal(s.score, 3);
});

test("formatDuration", () => {
  assert.equal(formatDuration(0), "00:00");
  assert.equal(formatDuration(65), "01:05");
  assert.equal(formatDuration(7200), "2:00:00");
});

test("pickSection: exact count, no duplicates, deterministic per seed", () => {
  const pool = Array.from({ length: 60 }, (_, i) => ({ id: `Q${i}`, subtopic: `s${i % 7}` }));
  const a = pickSection({ pool, n: 15, rng: rngFrom("x"), weight: () => 1 });
  const b = pickSection({ pool, n: 15, rng: rngFrom("x"), weight: () => 1 });
  assert.equal(a.length, 15);
  assert.equal(new Set(a).size, 15);
  assert.deepEqual(a, b);
  // spreads across subtopics
  assert.ok(new Set(a.map((id) => Number(id.slice(1)) % 7)).size >= 6);
});

test("pickSection: successive papers rotate to unused questions", () => {
  const pool = Array.from({ length: 30 }, (_, i) => ({ id: `Q${i}`, subtopic: `s${i % 5}` }));
  const usage = new Map(), subUsage = new Map();
  const p1 = pickSection({ pool, n: 15, rng: rngFrom(1), usage, subUsage, weight: () => 1 });
  const p2 = pickSection({ pool, n: 15, rng: rngFrom(2), usage, subUsage, weight: () => 1 });
  assert.equal(new Set([...p1, ...p2]).size, 30);
});

test("buildSections honours the spec and excludes ids", () => {
  const metas = [
    ...Array.from({ length: 100 }, (_, i) => ({ id: `P${i}`, subject: "sanskrit", subtopic: `p${i % 9}` })),
    ...Array.from({ length: 40 }, (_, i) => ({ id: `G${i}`, subject: "gk", subtopic: `g${i % 9}` })),
  ];
  const secs = buildSections({ metas, spec: { sanskrit: 90, gk: 30 }, rng: rngFrom(3), weight: () => 1, exclude: new Set(["P0", "P1"]) });
  assert.deepEqual(secs.map((s) => s.questionIds.length), [90, 30]);
  assert.ok(!secs[0].questionIds.includes("P0"));
});

test("deal splits evenly and mixes groups", () => {
  const items = Array.from({ length: 10 }, (_, i) => ({ g: i < 5 ? "x" : "y", i }));
  const b = deal(items, 2, (it) => it.g);
  assert.deepEqual(b.map((x) => x.length), [5, 5]);
  assert.ok(b.every((bucket) => new Set(bucket.map((it) => it.g)).size === 2));
});

test("caps.multi limits statement/assertion/match questions per section", () => {
  // half the pool is multi-type; a 5% cap on 40 questions allows at most 2
  const pool = Array.from({ length: 200 }, (_, i) => ({ id: `Q${i}`, subtopic: `s${i % 10}`, type: i % 2 ? "statement" : "concept" }));
  const picked = pickSection({ pool, n: 40, rng: rngFrom(7), weight: () => 1, caps: { multi: 0.05 } });
  const multi = picked.filter((id) => Number(id.slice(1)) % 2 === 1).length;
  assert.equal(picked.length, 40);
  assert.ok(multi <= 2, `multi = ${multi}`);
  // without a cap the same pool gives many more
  const free = pickSection({ pool, n: 40, rng: rngFrom(7), weight: () => 1 });
  assert.ok(free.filter((id) => Number(id.slice(1)) % 2 === 1).length > 10);
});

test("caps.hard limits difficulty-3 questions per section", () => {
  const pool = Array.from({ length: 200 }, (_, i) => ({ id: `Q${i}`, subtopic: `s${i % 7}`, type: "concept", difficulty: i % 3 === 0 ? 3 : 1 }));
  const picked = pickSection({ pool, n: 45, rng: rngFrom(11), weight: () => 1, caps: { hard: 0.1 } });
  const hard = picked.filter((id) => Number(id.slice(1)) % 3 === 0).length;
  assert.equal(picked.length, 45);
  assert.ok(hard <= 5, `hard = ${hard}`); // round(45 × 0.1) = 5
});

test("calibratedWeight shifts units toward real-paper shares", async () => {
  const { calibratedWeight } = await import("../src/lib/gen-core.mjs");
  const syl = { subjects: [{ id: "sanskrit", units: [
    { id: "u1", topics: [{ subtopics: [{ id: "a", tier: "H" }] }] },
    { id: "u2", topics: [{ subtopics: [{ id: "b", tier: "H" }] }] },
  ] }] };
  const w0 = calibratedWeight(syl, null);
  assert.equal(w0("a"), w0("b"));
  const w = calibratedWeight(syl, { units: { sanskrit: { u1: 0.9, u2: 0.1 } } }, 0.5);
  // target shares 0.7 / 0.3 -> weights in the same ratio
  assert.ok(Math.abs(w("a") / w("b") - 0.7 / 0.3) < 1e-9);
});

test("unitShares fixes the number of questions per unit", () => {
  const metas = Array.from({ length: 300 }, (_, i) => ({ id: `P${i}`, subject: "sanskrit", unit: i % 3 === 0 ? "u1" : "u2", subtopic: `s${i % 12}` }));
  const [sec] = buildSections({ metas, spec: { sanskrit: 40 }, rng: rngFrom(5), weight: () => 1, unitShares: { sanskrit: { u1: 0.75, u2: 0.25 } } });
  const u1 = sec.questionIds.filter((id) => Number(id.slice(1)) % 3 === 0).length;
  assert.equal(sec.questionIds.length, 40);
  assert.equal(u1, 30);
});

test("isAdvanced: only AI-written Sanskrit multi-part formats; never PYQ or GK", async () => {
  const { isAdvanced } = await import("../src/lib/gen-core.mjs");
  assert.equal(isAdvanced({ id: "SKT-KA-0001", difficulty: 3, type: "speaker" }), false);
  assert.equal(isAdvanced({ id: "SKT-KA-0002", difficulty: 1, type: "statement" }), true);
  assert.equal(isAdvanced({ id: "SKT-KA-0003", difficulty: 2, type: "match" }), true);
  assert.equal(isAdvanced({ id: "SKT-P21-0003", difficulty: 3, type: "match", pyq: { exam: "x" } }), false);
  assert.equal(isAdvanced({ id: "GS-GA-0001", difficulty: 3, type: "match" }), false);
});

test("dropped previous-year questions are shown but never scored", () => {
  const q = new Map([
    ["A", { id: "A", answer: 0, subtopic: "s" }],
    ["B", { id: "B", answer: 1, subtopic: "s", dropped: true }],
  ]);
  const s = scoreAttempt([{ subject: "sanskrit", name: "संस्कृत", questionIds: ["A", "B"] }], { A: 0, B: 3 }, q, { correct: 4, wrong: 0 }, false);
  assert.equal(s.max, 4);
  assert.equal(s.score, 4);
  assert.equal(s.wrong, 0);
});

test("old-pattern paper builder: +4 / no negative, dropped counted in subtitle", async () => {
  const { buildPyqTests } = await import("../src/lib/gen-core.mjs");
  const qs = Array.from({ length: 125 }, (_, i) => ({ id: `SKT-P21-${String(i + 1).padStart(4, "0")}`, dropped: i === 45, pyq: { exam: "UP TGT 2021 संस्कृत", paper: "TG-03 C", qno: i + 1 } }));
  const [t] = buildPyqTests(qs, "tgt");
  assert.equal(t.id, "tgt-pyq-tgt-2021");
  assert.deepEqual(t.marking, { correct: 4, wrong: 0 });
  assert.equal(t.negative, false);
  assert.equal(t.durationMin, 120);
  assert.equal(t.sections[0].questionIds[0], "SKT-P21-0001");
  assert.match(t.subtitle, /1 प्रश्न बोर्ड द्वारा निरस्त/);
});

test("hard quota is counted per section, not per unit (15 Q at 7% → 1 hard)", () => {
  const metas = Array.from({ length: 400 }, (_, i) => ({ id: `P${i}`, subject: "sanskrit", unit: `u${i % 5}`, subtopic: `s${i % 20}`, type: "concept", difficulty: i % 4 === 0 ? 3 : 1 }));
  const shares = { u0: 0.2, u1: 0.2, u2: 0.2, u3: 0.2, u4: 0.2 };
  for (const seed of [1, 2, 3]) {
    const [sec] = buildSections({ metas, spec: { sanskrit: 15 }, rng: rngFrom(seed), weight: () => 1, unitShares: { sanskrit: shares }, caps: { sanskrit: { hard: 0.07 } } });
    const hard = sec.questionIds.filter((id) => Number(id.slice(1)) % 4 === 0).length;
    assert.equal(sec.questionIds.length, 15);
    assert.equal(hard, 1);
  }
});
