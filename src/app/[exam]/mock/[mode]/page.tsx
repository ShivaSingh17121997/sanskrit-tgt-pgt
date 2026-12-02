import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import AttemptBadge from "@/components/AttemptBadge";
import RandomButton from "@/components/RandomButton";
import { getBank, isExam } from "@/lib/bank.server";
import { PAPERS } from "@/lib/gen-core.mjs";
import { pageOpenGraph } from "@/lib/site";
import { EXAM_INFO, type ExamId } from "@/lib/types";

export const dynamic = "force-dynamic";
const MODES = ["full", "short", "sectional"] as const;
type Mode = (typeof MODES)[number];
const isMode = (m: string): m is Mode => (MODES as readonly string[]).includes(m);

const HEAD: Record<Mode, (ex: string, n: number) => [string, string]> = {
  full: (ex, n) => [`${ex} प्रैक्टिस सेट 2026 – ${n} फुल मॉक टेस्ट (120 प्रश्न)`, `${n} मुफ़्त फुल-लेंथ ${ex} मॉक टेस्ट: 90 संस्कृत + 30 सामान्य ज्ञान, 2 घंटे, 360 अंक, −1 ऋणात्मक अंकन, हिन्दी में हल।`],
  short: (ex, n) => [`${ex} शॉर्ट प्रैक्टिस सेट – ${n} छोटे टेस्ट (40 प्रश्न)`, `${n} छोटे ${ex} टेस्ट (30 संस्कृत + 10 सामान्य ज्ञान), 40 मिनट में, +3/−1 अंकन और हल के साथ।`],
  sectional: (ex, n) => [`${ex} संस्कृत सेक्शनल टेस्ट – ${n} सेट (90 प्रश्न)`, `${n} संस्कृत-केवल ${ex} टेस्ट: 90 प्रश्न, 90 मिनट, असली परीक्षा के संस्कृत भाग जैसा।`],
};

export async function generateMetadata({ params }: { params: Promise<{ exam: string; mode: string }> }): Promise<Metadata> {
  const { exam, mode } = await params;
  if (!isExam(exam) || !isMode(mode)) return { robots: { index: false } };
  const n = getBank(exam).tests.filter((t) => t.mode === mode).length;
  const [title, description] = HEAD[mode](EXAM_INFO[exam].name, n);
  return { title: { absolute: title }, description, alternates: { canonical: `/${exam}/mock/${mode}` }, openGraph: pageOpenGraph(title, description, `/${exam}/mock/${mode}`) };
}

export default async function MockList({ params }: { params: Promise<{ exam: string; mode: string }> }) {
  const { exam: ex, mode } = await params;
  if (!isMode(mode)) notFound();
  const exam = ex as ExamId;
  const paper = PAPERS[mode];
  const tests = getBank(exam).tests.filter((t) => t.mode === mode);
  const total = Object.values(paper.spec).reduce((a, b) => a + (b ?? 0), 0);
  const [title] = HEAD[mode](EXAM_INFO[exam].name, tests.length);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{title.split(" – ")[0]}</h1>
          <p className="mt-1 text-muted">
            {total} प्रश्न ({paper.spec.sanskrit} संस्कृत{paper.spec.gk ? ` + ${paper.spec.gk} सामान्य ज्ञान` : ""}) · {paper.durationMin} मिनट · {total * 3} अंक · गलत उत्तर −1
          </p>
        </div>
        {mode !== "sectional" && <RandomButton exam={exam} kind={mode === "full" ? "random-full" : "random-short"} label="नया रैंडम प्रश्नपत्र बनाएँ" className="btn btn-primary" />}
      </div>
      <p className="mt-2 text-sm text-muted">क्रमांकित सेट स्थायी हैं, इसलिए आप दोबारा देकर अंकों की तुलना कर सकते हैं। रैंडम प्रश्नपत्र पहले वे प्रश्न चुनता है जो आपने नहीं देखे।</p>

      {tests.length === 0 ? (
        <p className="card mt-6 p-6 text-muted">अभी सेट नहीं बने: इस प्रश्नपत्र के लिए प्रश्न बैंक में पर्याप्त प्रश्न नहीं हैं।</p>
      ) : (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tests.map((t) => (
            <li key={t.id}>
              <Link href={`/test/${t.id}`} className="card flex h-full flex-col gap-3 p-4 transition hover:border-primary">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold">{t.title}</span>
                  <span className="text-xs text-muted">{t.durationMin} मिनट</span>
                </div>
                <div className="text-xs text-muted">{t.sections.map((s) => `${s.name} ${s.questionIds.length}`).join(" · ")}</div>
                <AttemptBadge testId={t.id} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
