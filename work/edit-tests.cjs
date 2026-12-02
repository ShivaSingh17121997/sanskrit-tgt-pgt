const fs = require("fs");
const f = "tests/scoring.test.mjs";
let s = fs.readFileSync(f, "utf8");
const R = (a, b) => {
  if (!s.includes(a)) throw new Error("missing: " + a.slice(0, 80));
  s = s.replace(a, b);
};
R(
  `    ...Array.from({ length: 50 }, (_, i) => ({ id: \`P\${i}\`, subject: "physics", subtopic: \`p\${i % 9}\` })),
    ...Array.from({ length: 50 }, (_, i) => ({ id: \`C\${i}\`, subject: "chemistry", subtopic: \`c\${i % 9}\` })),
    ...Array.from({ length: 40 }, (_, i) => ({ id: \`G\${i}\`, subject: "gs", subtopic: \`g\${i % 9}\` })),
  ];
  const secs = buildSections({ metas, spec: { physics: 45, chemistry: 45, gs: 30 }, rng: rngFrom(3), weight: () => 1, exclude: new Set(["P0", "P1"]) });
  assert.deepEqual(secs.map((s) => s.questionIds.length), [45, 45, 30]);`,
  `    ...Array.from({ length: 100 }, (_, i) => ({ id: \`P\${i}\`, subject: "sanskrit", subtopic: \`p\${i % 9}\` })),
    ...Array.from({ length: 40 }, (_, i) => ({ id: \`G\${i}\`, subject: "gk", subtopic: \`g\${i % 9}\` })),
  ];
  const secs = buildSections({ metas, spec: { sanskrit: 90, gk: 30 }, rng: rngFrom(3), weight: () => 1, exclude: new Set(["P0", "P1"]) });
  assert.deepEqual(secs.map((s) => s.questionIds.length), [90, 30]);`,
);
R(
  `test("isAdvanced: hard or multi-type AI physics/chemistry only; never PYQ or GS", async () => {
  const { isAdvanced } = await import("../src/lib/gen-core.mjs");
  assert.equal(isAdvanced({ id: "PHY-MA-0001", difficulty: 3, type: "concept" }), true);
  assert.equal(isAdvanced({ id: "CHE-CA-0001", difficulty: 1, type: "statement" }), true);
  assert.equal(isAdvanced({ id: "PHY-MA-0002", difficulty: 2, type: "numerical" }), false);
  assert.equal(isAdvanced({ id: "PHY-PYQ21-0003", difficulty: 3, type: "concept", pyq: { exam: "x" } }), false);
  assert.equal(isAdvanced({ id: "GS-GA-0001", difficulty: 3, type: "match" }), false);
});`,
  `test("isAdvanced: only AI-written Sanskrit multi-part formats; never PYQ or GK", async () => {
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
  const qs = Array.from({ length: 125 }, (_, i) => ({ id: \`SKT-P21-\${String(i + 1).padStart(4, "0")}\`, dropped: i === 45, pyq: { exam: "UP TGT 2021 संस्कृत", paper: "TG-03 C", qno: i + 1 } }));
  const [t] = buildPyqTests(qs, "tgt");
  assert.equal(t.id, "tgt-pyq-tgt-2021");
  assert.deepEqual(t.marking, { correct: 4, wrong: 0 });
  assert.equal(t.negative, false);
  assert.equal(t.durationMin, 120);
  assert.equal(t.sections[0].questionIds[0], "SKT-P21-0001");
  assert.match(t.subtitle, /1 प्रश्न बोर्ड द्वारा निरस्त/);
});`,
);
s = s.replace(/"physics"/g, '"sanskrit"').replace(/physics:/g, "sanskrit:").replace(/"chemistry"/g, '"gk"').replace(/"gs"/g, '"gk"');
fs.writeFileSync(f, s);
console.log("ok");
