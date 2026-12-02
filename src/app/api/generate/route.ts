import { NextResponse } from "next/server";
import { getBank, isExam, toTestQuestions } from "@/lib/bank.server";
import { PAPERS, buildSections, rngFrom } from "@/lib/gen-core.mjs";
import { SUBJECT_ORDER, type SubjectId, type TestDef } from "@/lib/types";

export const dynamic = "force-dynamic";

interface GenerateBody {
  exam: string;
  kind: "random-full" | "random-short" | "custom";
  /** custom: restrict to these topic ids (empty = everything in the chosen subjects) */
  topics?: string[];
  subjects?: SubjectId[];
  count?: number;
  durationMin?: number;
  negative?: boolean;
  /** "all" | "unseen" (prefer unseen) | "mistakes" (only ids in onlyIds) */
  source?: "all" | "unseen" | "mistakes" | "pyq";
  seenIds?: string[];
  onlyIds?: string[];
  excludeIds?: string[];
  /** custom: leave out Advanced questions */
  excludeAdvanced?: boolean;
}

export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as GenerateBody | null;
  if (!b || !["random-full", "random-short", "custom"].includes(b.kind)) {
    return NextResponse.json({ error: "kind must be random-full, random-short or custom" }, { status: 400 });
  }
  if (!isExam(b.exam)) return NextResponse.json({ error: "exam must be tgt or pgt" }, { status: 400 });
  const exam = b.exam;
  const { metas, weight, mockWeight, mockUnits } = getBank(exam);
  const rng = rngFrom(Date.now() ^ Math.floor(Math.random() * 1e9));
  const exclude = new Set(b.excludeIds ?? []);
  const seen = new Set(b.seenIds ?? []);
  const unseen = b.source === "unseen" || b.kind !== "custom" ? new Set(metas.filter((m) => !seen.has(m.id)).map((m) => m.id)) : undefined;
  const stamp = new Date().toLocaleString("hi-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

  let test: TestDef;
  if (b.kind !== "custom") {
    const paper = PAPERS[b.kind === "random-full" ? "full" : "short"];
    test = {
      id: `${exam}-${b.kind}-${Date.now().toString(36)}`,
      exam,
      mode: b.kind,
      title: `रैंडम ${paper.title}`,
      subtitle: `${stamp} · पहले न देखे गए प्रश्न`,
      durationMin: paper.durationMin,
      sections: buildSections({ metas, spec: paper.spec, rng, weight: mockWeight, exclude, prefer: unseen, caps: paper.caps, unitShares: mockUnits, excludeAdvanced: paper.excludeAdvanced }),
    };
  } else {
    const topics = new Set(b.topics ?? []);
    const subjects = new Set(b.subjects?.length ? b.subjects : SUBJECT_ORDER);
    let pool = metas.filter((m) => subjects.has(m.subject) && (!topics.size || topics.has(m.topic)) && !exclude.has(m.id));
    if (b.source === "pyq") pool = pool.filter((m) => m.pyq);
    if (b.excludeAdvanced) pool = pool.filter((m) => !m.advanced);
    if (b.source === "mistakes") {
      const only = new Set(b.onlyIds ?? []);
      pool = pool.filter((m) => only.has(m.id));
    }
    const count = Math.max(1, Math.min(200, Math.floor(b.count ?? 25)));
    if (!pool.length) return NextResponse.json({ error: "इन विकल्पों से कोई प्रश्न नहीं मिला।" }, { status: 422 });
    // split the count across subjects in proportion to their pool size
    const per: Record<string, number> = {};
    const bySubj = SUBJECT_ORDER.map((s) => [s, pool.filter((m) => m.subject === s).length] as const).filter(([, n]) => n > 0);
    const total = bySubj.reduce((a, [, n]) => a + n, 0);
    let left = Math.min(count, total);
    bySubj.forEach(([s, n], i) => {
      per[s] = i === bySubj.length - 1 ? left : Math.min(n, Math.round((Math.min(count, total) * n) / total));
      left -= per[s];
    });
    const n = Object.values(per).reduce((a, c) => a + c, 0);
    test = {
      id: `${exam}-custom-${Date.now().toString(36)}`,
      exam,
      mode: "custom",
      title: b.source === "mistakes" ? "गलतियों का पुनः अभ्यास" : b.source === "pyq" ? "पिछले वर्षों के प्रश्न" : "कस्टम टेस्ट",
      subtitle: `${n} प्रश्न · ${stamp}`,
      durationMin: b.durationMin === 0 ? 0 : Math.max(1, Math.floor(b.durationMin ?? n)),
      negative: b.negative !== false,
      sections: buildSections({ metas: pool, spec: per, rng, weight, prefer: b.source === "unseen" ? unseen : undefined }),
    };
  }
  test.sections = test.sections.filter((s) => s.questionIds.length);
  return NextResponse.json({ test, questions: toTestQuestions(test) });
}
