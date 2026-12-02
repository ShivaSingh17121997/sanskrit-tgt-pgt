import Link from "next/link";
import type { Metadata } from "next";
import HomeStats from "@/components/HomeStats";
import RandomButton from "@/components/RandomButton";
import { getBank, isExam } from "@/lib/bank.server";
import { PAPERS } from "@/lib/gen-core.mjs";
import { daysLeft } from "@/lib/dates";
import { pageOpenGraph } from "@/lib/site";
import { EXAM_INFO, type ExamId } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ exam: string }> }): Promise<Metadata> {
  const { exam } = await params;
  if (!isExam(exam)) return {};
  const e = EXAM_INFO[exam];
  const title = `${e.name} मॉक टेस्ट 2026 – फ्री प्रैक्टिस सेट (UPESSC)`;
  const description = `${e.full} (विषय कोड ${e.code}, विज्ञापन ${e.advt}) के लिए फुल मॉक टेस्ट, ग्रन्थवार और टॉपिक टेस्ट, पिछले वर्ष के प्रश्नपत्र। 120 प्रश्न, +3/−1, हिन्दी में हल। परीक्षा ${e.date}।`;
  return { title: { absolute: title }, description, alternates: { canonical: `/${exam}` }, openGraph: pageOpenGraph(title, description, `/${exam}`) };
}

export default async function ExamHome({ params }: { params: Promise<{ exam: string }> }) {
  const exam = (await params).exam as ExamId;
  const e = EXAM_INFO[exam];
  const { tests, metas, syllabus } = getBank(exam);
  const n = (mode: string) => tests.filter((t) => t.mode === mode).length;
  const days = daysLeft(e.dateISO);
  const skt = syllabus.subjects.find((s) => s.id === "sanskrit")!;
  const unitCounts = skt.units.map((u) => ({ u, n: metas.filter((m) => m.unit === u.id).length }));
  const gk = metas.filter((m) => m.subject === "gk").length;
  const pyqs = tests.filter((t) => t.mode === "pyq");

  return (
    <div className="space-y-8">
      <section className="card relative overflow-hidden p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-primary">UPESSC 2026 · विज्ञापन {e.advt} · विषय कोड {e.code} · {e.posts.toLocaleString("en-IN")} पद</p>
            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{e.name} मॉक टेस्ट</h1>
            <p className="mt-3 max-w-2xl text-muted">
              असली परीक्षा जैसा प्रश्नपत्र: 120 प्रश्न (90 संस्कृत + 30 सामान्य ज्ञान), 2 घंटे, सही उत्तर +3, गलत उत्तर −1। संस्कृत प्रश्न संस्कृत में, जैसे असली पेपर में; हर प्रश्न
              का हल हिन्दी में।
            </p>
          </div>
          {days >= 0 && (
            <div className="rounded-2xl bg-primary-soft px-5 py-4 text-center">
              <div className="text-4xl font-bold tabular-nums text-primary">{days}</div>
              <div className="text-sm text-muted">{days === 0 ? "परीक्षा आज है" : "दिन शेष"}</div>
              <div className="mt-1 text-xs text-muted">परीक्षा {e.date}</div>
            </div>
          )}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={`/${exam}/mock/full`} className="btn btn-primary">फुल मॉक टेस्ट दें</Link>
          <Link href={`/${exam}/mock/short`} className="btn">शॉर्ट टेस्ट (40 प्रश्न)</Link>
          <Link href={`/${exam}/texts`} className="btn">ग्रन्थवार टेस्ट</Link>
          {pyqs.length > 0 && <Link href={`/${exam}/pyq`} className="btn">पिछले वर्ष के प्रश्नपत्र</Link>}
        </div>
      </section>

      <HomeStats exam={exam} />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ModeCard href={`/${exam}/mock/full`} title="फुल मॉक टेस्ट" lines={[`${PAPERS.full.spec.sanskrit} संस्कृत + ${PAPERS.full.spec.gk} सामान्य ज्ञान`, "120 मिनट · 360 अंक"]} count={`${n("full")} सेट`} />
        <ModeCard href={`/${exam}/mock/sectional`} title="संस्कृत सेक्शनल" lines={["केवल 90 संस्कृत प्रश्न", "90 मिनट · 270 अंक"]} count={`${n("sectional")} सेट`} />
        <ModeCard href={`/${exam}/texts`} title="ग्रन्थवार टेस्ट" lines={["हर निर्धारित ग्रन्थ/अङ्क/सर्ग", "का अलग टेस्ट"]} count="ग्रन्थ" />
        <ModeCard href={`/${exam}/topic-tests`} title="टॉपिक टेस्ट" lines={["व्याकरण, काव्यशास्त्र आदि", "1 मिनट प्रति प्रश्न"]} count={`${n("topic") + n("unit")} टेस्ट`} />
      </section>

      <section className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">प्रश्न बैंक</h2>
          <div className="flex gap-2">
            <RandomButton exam={exam} kind="random-short" label="रैंडम शॉर्ट टेस्ट" />
            <RandomButton exam={exam} kind="random-full" label="रैंडम फुल टेस्ट" />
          </div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {unitCounts.map(({ u, n }) => (
            <div key={u.id} className="rounded-xl bg-surface-2 px-4 py-3">
              <div className="text-2xl font-bold tabular-nums">{n}</div>
              <div className="text-xs text-muted">{u.name}</div>
            </div>
          ))}
          <div className="rounded-xl bg-surface-2 px-4 py-3">
            <div className="text-2xl font-bold tabular-nums">{gk}</div>
            <div className="text-xs text-muted">सामान्य ज्ञान</div>
          </div>
        </div>
        <p className="mt-3 text-sm text-muted">
          हर प्रश्न आधिकारिक 2026 पाठ्यक्रम के किसी उप-विषय से जुड़ा है। <Link href={`/${exam}/syllabus`} className="text-primary underline">पाठ्यक्रम और कवरेज देखें →</Link>
        </p>
      </section>

      <section className="card p-5 sm:p-6">
        <h2 className="text-xl font-bold">{e.name} परीक्षा पैटर्न 2026</h2>
        <p className="mt-1 text-sm text-muted">स्रोत: UPESSC विज्ञापन {e.advt} और आधिकारिक पाठ्यक्रम (विषय कोड {e.code})।</p>
        <table className="mt-4 w-full min-w-[320px] text-sm">
          <tbody className="divide-y divide-line">
            {[
              ["प्रश्न", "120 बहुविकल्पीय: 30 सामान्य ज्ञान + 90 संस्कृत"],
              ["अंक", exam === "pgt" ? "360 (लिखित) + 40 (साक्षात्कार) = 400" : "360 (केवल लिखित परीक्षा की मेरिट)"],
              ["अंकन", "सही +3, गलत या एक से अधिक विकल्प −1"],
              ["समय", "2 घंटे"],
              ["भाषा", "सामान्य ज्ञान हिन्दी और अंग्रेज़ी में; भाषा-विषय (संस्कृत) का भाग संस्कृत में"],
              ["परीक्षा तिथि", e.date],
              ["संस्कृत पद", `${e.posts.toLocaleString("en-IN")}`],
            ].map(([k, v]) => (
              <tr key={k}>
                <th scope="row" className="py-2 pr-4 text-left font-medium">{k}</th>
                <td className="py-2 text-muted">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

function ModeCard({ href, title, lines, count }: { href: string; title: string; lines: string[]; count: string }) {
  return (
    <Link href={href} className="card group p-5 transition hover:border-primary">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold group-hover:text-primary">{title}</h3>
        <span className="chip shrink-0">{count}</span>
      </div>
      {lines.map((l) => (
        <p key={l} className="mt-1 text-sm text-muted">{l}</p>
      ))}
    </Link>
  );
}
