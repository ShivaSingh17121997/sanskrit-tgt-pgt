import Link from "next/link";
import type { Metadata } from "next";
import AttemptBadge from "@/components/AttemptBadge";
import { getBank, isExam } from "@/lib/bank.server";
import { PYQ_PAGE, pageOpenGraph } from "@/lib/site";
import { EXAM_INFO, type ExamId } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ exam: string }> }): Promise<Metadata> {
  const { exam } = await params;
  if (!isExam(exam)) return {};
  const title = `${EXAM_INFO[exam].name} पिछले वर्ष के प्रश्नपत्र – आधिकारिक उत्तरमाला के साथ ऑनलाइन टेस्ट`;
  const description = `UP TGT/PGT संस्कृत के असली प्रश्नपत्र, बोर्ड की अंतिम उत्तरमाला के साथ: समयबद्ध ऑनलाइन टेस्ट, हर प्रश्न का हिन्दी में हल, और विषयवार पिछले प्रश्न।`;
  return { title: { absolute: title }, description, alternates: { canonical: `/${exam}/pyq` }, openGraph: pageOpenGraph(title, description, `/${exam}/pyq`) };
}

export default async function PyqPage({ params }: { params: Promise<{ exam: string }> }) {
  const exam = (await params).exam as ExamId;
  const { tests, metas } = getBank(exam);
  const papers = tests.filter((t) => t.mode === "pyq");
  const inSyllabus = metas.filter((m) => m.pyq).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">पिछले वर्ष के प्रश्नपत्र</h1>
        <p className="mt-1 text-muted">
          बोर्ड की आधिकारिक अंतिम उत्तरमाला से मिलाए गए असली प्रश्नपत्र। पुराने प्रश्नपत्र 125 प्रश्न, +4 अंक और बिना ऋणात्मक अंकन के थे, इसलिए वे उसी पैटर्न में चलते हैं। बोर्ड द्वारा निरस्त प्रश्न
          दिखाए जाते हैं पर उनके अंक नहीं जुड़ते।
        </p>
      </div>

      {papers.length === 0 ? (
        <p className="card p-6 text-muted">अभी कोई प्रश्नपत्र नहीं जोड़ा गया।</p>
      ) : (
        <div className="grid gap-3">
          {papers.map((t) => (
            <div key={t.id} className="card flex flex-wrap items-center gap-3 border-primary/50 bg-primary-soft p-4">
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold uppercase tracking-wide text-primary">असली परीक्षा प्रश्नपत्र</div>
                <div className="font-semibold">{t.title}</div>
                <div className="text-xs text-muted">{t.subtitle} · {t.durationMin} मिनट</div>
              </div>
              <AttemptBadge testId={t.id} />
              <Link href={`/test/${t.id}`} className="btn btn-primary">टेस्ट दें</Link>
              <Link href={PYQ_PAGE} className="btn">पढ़ें (उत्तर सहित)</Link>
            </div>
          ))}
        </div>
      )}

      <div className="card p-5">
        <h2 className="font-semibold">विषयवार पिछले प्रश्न</h2>
        <p className="mt-1 text-sm text-muted">
          {inSyllabus} पिछले प्रश्न {EXAM_INFO[exam].name} के 2026 पाठ्यक्रम में आते हैं (बाकी उन ग्रन्थों से हैं जो अब इस पाठ्यक्रम में नहीं हैं)। इनसे अपने चुने विषयों का टेस्ट बनाएँ।
        </p>
        <Link href={`/${exam}/custom?source=pyq`} className="btn mt-3">पिछले प्रश्नों से कस्टम टेस्ट</Link>
      </div>

      <div className="card p-5 text-sm text-muted">
        <h2 className="font-semibold text-ink">और प्रश्नपत्र कब आएँगे?</h2>
        <p className="mt-1">
          बोर्ड की उत्तरमालाएँ TGT 2011, 2013, 2016 और PGT 2011, 2016, 2021 की भी उपलब्ध हैं, पर उनमें केवल प्रश्न-संख्या और उत्तर हैं। उन्हें जोड़ने के लिए उस वर्ष की मूल प्रश्न-पुस्तिका (सही सीरीज़
          के साथ) चाहिए। दिसम्बर 2026 की परीक्षा के बाद नई उत्तरमाला आते ही वह प्रश्नपत्र भी जोड़ा जाएगा।
        </p>
      </div>
    </div>
  );
}
