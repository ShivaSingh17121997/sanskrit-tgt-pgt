import type { Metadata } from "next";
import CustomBuilder, { type TreeSubject } from "@/components/CustomBuilder";
import { getBank } from "@/lib/bank.server";
import { EXAM_INFO, type ExamId } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "कस्टम टेस्ट बनाएँ", robots: { index: false } };

export default async function CustomPage({ params, searchParams }: { params: Promise<{ exam: string }>; searchParams: Promise<{ topics?: string; source?: string }> }) {
  const exam = (await params).exam as ExamId;
  const sp = await searchParams;
  const { syllabus, metas } = getBank(exam);
  const tree: TreeSubject[] = syllabus.subjects.map((s) => ({
    id: s.id,
    name: s.name,
    units: s.units.map((u) => ({
      id: u.id,
      name: u.name,
      topics: u.topics.map((t) => ({ id: t.id, name: t.name, count: metas.filter((m) => m.topic === t.id && m.subject === s.id).length })),
    })),
  }));
  return (
    <CustomBuilder
      exam={exam}
      examName={EXAM_INFO[exam].name}
      tree={tree}
      initialTopics={sp.topics ? sp.topics.split(",") : []}
      initialSource={sp.source === "mistakes" ? "mistakes" : sp.source === "unseen" ? "unseen" : sp.source === "pyq" ? "pyq" : "all"}
      pyqCount={metas.filter((m) => m.pyq).length}
    />
  );
}
