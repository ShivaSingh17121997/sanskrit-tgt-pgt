// Pure paper-generation logic, shared by scripts/build-sets.mjs (Node) and /api/generate (Next).
// No fs / no Node APIs here.

export const PAPERS = {
  // UPESSC 2026 pattern (Advt 06/2026 PGT, 07/2026 TGT): 120 MCQ = 90 subject + 30 GK, +3 / −1, 2 hours.
  // multi = statement / assertion-reason / match / chronology: the real 2021 TGT Sanskrit paper had none, so they are capped low.
  full: { title: "फुल मॉक टेस्ट", durationMin: 120, spec: { sanskrit: 90, gk: 30 }, excludeAdvanced: true, caps: { sanskrit: { multi: 0.03, hard: 0.05 } } },
  short: { title: "शॉर्ट टेस्ट", durationMin: 40, spec: { sanskrit: 30, gk: 10 }, excludeAdvanced: true, caps: { sanskrit: { multi: 0.03, hard: 0.05 } } },
  sectional: { title: "संस्कृत सेक्शनल", durationMin: 90, spec: { sanskrit: 90 }, excludeAdvanced: true, caps: { sanskrit: { multi: 0.03, hard: 0.05 } } },
};
export const SUBJECTS = ["sanskrit", "gk"];
export const SUBJECT_NAMES = { sanskrit: "संस्कृत", gk: "सामान्य ज्ञान" };
export const TIER_WEIGHT = { H: 3, M: 1.6, L: 0.7 };
export const MULTI_TYPES = new Set(["statement", "assertion-reason", "match", "chronology"]);
/** Old-pattern previous-year papers (2011–2021, and the June-2026 exam of Advt 2022): 125 Q × 4 marks, no negative marking. */
export const OLD_PATTERN_MARKING = { correct: 4, wrong: 0 };

/**
 * "Advanced" = styled differently from the real paper: an AI-written Sanskrit question in statement / assertion /
 * match / chronology form. Left out of mocks (the real 2021 paper had none); available in custom tests.
 */
export function isAdvanced(q) {
  if (q.pyq) return false;
  if (!/^SKT-/.test(q.id)) return false;
  return MULTI_TYPES.has(q.type);
}

/** Deterministic RNG (mulberry32). */
export function rngFrom(seed) {
  let a = typeof seed === "number" ? seed >>> 0 : hash(String(seed));
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
export function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Pick n questions from one subject's pool, spreading across subtopics weighted by tier,
 * rotating away from subtopics/questions already used in earlier papers.
 * @param {object} o
 * @param {{id:string,subtopic:string}[]} o.pool
 * @param {number} o.n
 * @param {() => number} o.rng
 * @param {Map<string, number>} [o.usage]      question id -> times used so far (mutated)
 * @param {Map<string, number>} [o.subUsage]   subtopic -> times used so far (mutated)
 * @param {(subtopic:string)=>number} o.weight
 * @param {Set<string>} [o.prefer]             ids to prefer (e.g. unseen); preferred first, then the rest
 * @returns {string[]}
 */
export function pickSection({ pool, n, rng, usage = new Map(), subUsage = new Map(), weight, prefer, caps }) {
  if (pool.length <= n) return shuffle(pool, rng).map((q) => q.id);
  const bySub = new Map();
  for (const q of shuffle(pool, rng)) {
    if (!bySub.has(q.subtopic)) bySub.set(q.subtopic, []);
    bySub.get(q.subtopic).push(q);
  }
  const inPaper = new Map();
  const chosen = [];
  const limit = (share) => (share === undefined ? Infinity : Math.round(n * share));
  const multiCap = limit(caps?.multi), hardCap = caps?.hardMax ?? limit(caps?.hard);
  let multi = 0, hard = 0;
  const isMulti = (q) => MULTI_TYPES.has(q.type), isHard = (q) => q.difficulty === 3;
  const overCap = (q) => (multi >= multiCap && isMulti(q)) || (hard >= hardCap && isHard(q));
  // when a hard quota is set, the paper should contain about that many hard questions (the real paper had ~7%),
  // so hard questions are slightly preferred until the quota is filled
  const wantHard = (q) => (caps?.hard !== undefined || caps?.hardMax !== undefined) && hard < hardCap && isHard(q);
  const rank = (q) =>
    (prefer && !prefer.has(q.id) ? 1e6 : 0) + (overCap(q) ? 5e5 : 0) + (usage.get(q.id) ?? 0) - (wantHard(q) ? 0.5 : 0);
  while (chosen.length < n) {
    const subs = [...bySub.keys()].filter((s) => bySub.get(s).length);
    if (!subs.length) break;
    // best (least-used / preferred) question available in each subtopic
    const best = subs.map((s) => Math.min(...bySub.get(s).map(rank)));
    const floor = Math.min(...best);
    const ws = subs.map((s, k) => {
      // strongly avoid subtopics whose remaining questions are all more-used than what exists elsewhere
      const fresh = best[k] === floor ? 1 : 0.01;
      // a subtopic with only over-cap questions left is skipped while any other subtopic can supply one
      const capped = best[k] % 1e6 >= 5e5 && floor % 1e6 < 5e5 ? 1e-12 : 1;
      return (weight(s) / (1 + (subUsage.get(s) ?? 0))) * Math.pow(0.3, inPaper.get(s) ?? 0) * fresh * capped;
    });
    const total = ws.reduce((a, b) => a + b, 0);
    let r = rng() * total, k = 0;
    while (k < subs.length - 1 && (r -= ws[k]) > 0) k++;
    const sub = subs[k];
    const list = bySub.get(sub);
    // least-used question, preferred ones first (list is already shuffled → random tie-break)
    let bi = 0;
    for (let i = 1; i < list.length; i++) if (rank(list[i]) < rank(list[bi])) bi = i;
    const [q] = list.splice(bi, 1);
    chosen.push(q.id);
    if (isMulti(q)) multi++;
    if (isHard(q)) hard++;
    usage.set(q.id, (usage.get(q.id) ?? 0) + 1);
    subUsage.set(sub, (subUsage.get(sub) ?? 0) + 1);
    inPaper.set(sub, (inPaper.get(sub) ?? 0) + 1);
  }
  return shuffle(chosen, rng);
}

/**
 * Build a paper's sections.
 * @param {object} o
 * @param {{id:string,subject:string,subtopic:string}[]} o.metas
 * @param {Record<string, number>} o.spec   e.g. { physics: 45, chemistry: 45, gs: 30 }
 */
export function buildSections({ metas, spec, rng, usage, subUsage, weight, exclude, prefer, caps, unitShares, excludeAdvanced }) {
  return SUBJECTS.filter((s) => spec[s] > 0).map((subject) => {
    const pool = metas.filter((m) => m.subject === subject && !(exclude && exclude.has(m.id)) && !(excludeAdvanced && m.advanced && MULTI_TYPES.has(m.type)));
    const common = { rng, usage, subUsage, weight, prefer, caps: caps?.[subject] };
    const shares = unitShares?.[subject];
    if (!shares) return { subject, name: SUBJECT_NAMES[subject], questionIds: pickSection({ pool, n: spec[subject], ...common }) };
    // fixed number of questions per unit (largest remainder), then pick inside each unit
    const n = spec[subject];
    const units = Object.keys(shares);
    const raw = units.map((u) => shares[u] * n);
    const counts = raw.map(Math.floor);
    let left = n - counts.reduce((a, b) => a + b, 0);
    raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { counts[i]++; left--; } });
    const chosen = [];
    const byId = new Map(pool.map((m) => [m.id, m]));
    const sectionCaps = caps?.[subject];
    let hardLeft = sectionCaps?.hard === undefined ? undefined : Math.round(n * sectionCaps.hard);
    // biggest units first, so the hard quota lands where there is most room
    units
      .map((u, i) => [u, counts[i]])
      .sort((a, b) => b[1] - a[1])
      .forEach(([u, c]) => {
        if (!c) return;
        const unitCaps = sectionCaps ? { ...sectionCaps, hardMax: hardLeft } : undefined;
        const picked = pickSection({ pool: pool.filter((m) => m.unit === u), n: c, ...common, caps: unitCaps });
        if (hardLeft !== undefined) hardLeft -= picked.filter((id) => byId.get(id)?.difficulty === 3).length;
        chosen.push(...picked);
      });
    // a unit with too few questions leaves a gap: fill it from the rest of the subject
    if (chosen.length < n) {
      const taken = new Set(chosen);
      chosen.push(...pickSection({ pool: pool.filter((m) => !taken.has(m.id)), n: n - chosen.length, ...common }));
    }
    return { subject, name: SUBJECT_NAMES[subject], questionIds: shuffle(chosen, rng) };
  });
}

/** Target unit shares for mock papers: blend × real-paper share + (1 − blend) × syllabus-tier share. */
export function mockUnitShares(syllabus, calibration, blend = 0.5) {
  const out = {};
  for (const s of syllabus.subjects) {
    const real = calibration?.units?.[s.id];
    if (!real) continue;
    const tier = {};
    let total = 0;
    for (const u of s.units) {
      tier[u.id] = u.topics.reduce((a, t) => a + t.subtopics.reduce((b, st) => b + TIER_WEIGHT[st.tier], 0), 0);
      total += tier[u.id];
    }
    out[s.id] = Object.fromEntries(s.units.map((u) => [u.id, blend * (real[u.id] ?? 0) + (1 - blend) * (tier[u.id] / total)]));
  }
  return out;
}

/** Split a list into k buckets dealing round-robin after grouping by key, so each bucket mixes groups. */
export function deal(items, k, key) {
  const groups = new Map();
  for (const it of items) {
    const g = key(it);
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(it);
  }
  // walk group after group, dealing to buckets in rotation: each group is spread over all buckets
  // and bucket sizes differ by at most one
  const buckets = Array.from({ length: k }, () => []);
  let i = 0;
  for (const list of groups.values()) for (const it of list) buckets[i++ % k].push(it);
  return buckets;
}

export const TOPIC_TEST_MAX = 20;
export const UNIT_TEST_MAX = 25;
export const MIN_TEST_SIZE = 5;

/**
 * Topic + unit tests from the syllabus tree. Regenerated every build so they grow with the bank.
 * @param {any} syllabus
 * @param {{id:string,subject:string,unit:string,topic:string,subtopic:string}[]} metas
 */
export function buildTopicAndUnitTests(syllabus, metas, exam) {
  const tests = [];
  for (const s of syllabus.subjects) {
    for (const u of s.units) {
      const unitQs = metas.filter((m) => m.subject === s.id && m.unit === u.id).sort((a, b) => a.id.localeCompare(b.id));
      for (const t of u.topics) {
        const qs = unitQs.filter((m) => m.topic === t.id);
        if (qs.length < MIN_TEST_SIZE) continue;
        const k = Math.ceil(qs.length / TOPIC_TEST_MAX);
        deal(qs, k, (m) => m.subtopic).forEach((b, i) =>
          tests.push({
            id: `${exam}-topic-${t.id}-${i + 1}`,
            exam,
            mode: "topic",
            title: `${t.name}${k > 1 ? ` — टेस्ट ${i + 1}` : ""}`,
            subtitle: `${SUBJECT_NAMES[s.id]} · ${u.name}`,
            durationMin: b.length,
            subject: s.id,
            unit: u.id,
            topic: t.id,
            sections: [{ subject: s.id, name: SUBJECT_NAMES[s.id], questionIds: b.map((m) => m.id) }],
          }),
        );
      }
      if (u.topics.length > 1 && unitQs.length >= 10) {
        const k = Math.ceil(unitQs.length / UNIT_TEST_MAX);
        deal(unitQs, k, (m) => m.topic).forEach((b, i) =>
          tests.push({
            id: `${exam}-unit-${u.id}-${i + 1}`,
            exam,
            mode: "unit",
            title: `${u.name} — इकाई टेस्ट ${i + 1}`,
            subtitle: SUBJECT_NAMES[s.id],
            durationMin: b.length,
            subject: s.id,
            unit: u.id,
            sections: [{ subject: s.id, name: SUBJECT_NAMES[s.id], questionIds: b.map((m) => m.id) }],
          }),
        );
      }
    }
  }
  return tests;
}

/**
 * One test per real previous-year paper: its questions in original order. Old-pattern papers (125 Q) run at their own
 * marking (+4, no negative) and time (2 h). Dropped questions are shown but never scored. Every exam lists every paper.
 */
export function buildPyqTests(questions, exam) {
  const papers = new Map();
  for (const q of questions) {
    if (!q.pyq) continue;
    const key = q.pyq.exam + "|" + q.pyq.paper;
    if (!papers.has(key)) papers.set(key, []);
    papers.get(key).push(q);
  }
  return [...papers.entries()].map(([key, qs]) => {
    const [paperExam, paper] = key.split("|");
    const subjectOf = (q) => (q.id.startsWith("SKT") ? "sanskrit" : "gk");
    const sections = SUBJECTS.map((subject) => ({
      subject,
      name: SUBJECT_NAMES[subject],
      questionIds: qs.filter((q) => subjectOf(q) === subject).sort((a, b) => a.pyq.qno - b.pyq.qno).map((q) => q.id),
    })).filter((s) => s.questionIds.length);
    const year = (paperExam.match(/\d{4}/) || [""])[0];
    const kind = /PGT/i.test(paperExam) ? "pgt" : "tgt";
    const old = qs.length >= 121 && !qs.some((q) => !q.id.startsWith("SKT"));
    const dropped = qs.filter((q) => q.dropped).length;
    return {
      id: `${exam}-pyq-${kind}-${year || "x"}`,
      exam,
      mode: "pyq",
      title: paperExam + " — असली प्रश्नपत्र",
      subtitle: `${paper} · ${qs.length} प्रश्न, आधिकारिक अंतिम उत्तरमाला${dropped ? ` (${dropped} प्रश्न बोर्ड द्वारा निरस्त)` : ""}${old ? " · पुराना पैटर्न: +4, ऋणात्मक अंकन नहीं" : ""}`,
      durationMin: old ? 120 : Math.round((qs.length * 120) / 120),
      ...(old ? { marking: OLD_PATTERN_MARKING, negative: false } : {}),
      sections,
    };
  });
}

/** Flatten syllabus + questions to metas. */
/**
 * Mock-paper subtopic weights blended toward real-paper unit shares.
 * calibration.units[subject][unitId] = share of that unit in real papers (0..1).
 * target unit share = blend × real + (1 − blend) × syllabus-tier share; subtopic weight = tier weight × target/syllabus.
 */
export function calibratedWeight(syllabus, calibration, blend = 0.5) {
  const info = new Map();
  const model = {};
  for (const s of syllabus.subjects)
    for (const u of s.units)
      for (const t of u.topics)
        for (const st of t.subtopics) {
          const w = TIER_WEIGHT[st.tier];
          info.set(st.id, { subject: s.id, unit: u.id, w });
          ((model[s.id] ??= { total: 0, units: {} }).units[u.id] ??= 0);
          model[s.id].units[u.id] += w;
          model[s.id].total += w;
        }
  const factor = (subject, unit) => {
    const real = calibration?.units?.[subject];
    if (!real) return 1;
    const m = model[subject].units[unit] / model[subject].total;
    const r = real[unit] ?? 0;
    return (blend * r + (1 - blend) * m) / m;
  };
  return (sub) => {
    const i = info.get(sub);
    return i ? i.w * factor(i.subject, i.unit) : TIER_WEIGHT.M;
  };
}

export function toMetas(syllabus, questions) {
  const info = new Map();
  for (const s of syllabus.subjects)
    for (const u of s.units)
      for (const t of u.topics)
        for (const st of t.subtopics) info.set(st.id, { subject: s.id, unit: u.id, topic: t.id, tier: st.tier });
  const metas = [];
  for (const q of questions) {
    const i = info.get(q.subtopic);
    if (!i || q.disabled || q.dropped) continue;
    metas.push({ id: q.id, subject: i.subject, unit: i.unit, topic: i.topic, subtopic: q.subtopic, difficulty: q.difficulty, type: q.type, pyq: !!q.pyq, advanced: isAdvanced(q) });
  }
  const weight = (sub) => TIER_WEIGHT[info.get(sub)?.tier ?? "M"];
  return { metas, weight };
}
