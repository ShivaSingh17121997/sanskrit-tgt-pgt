import Link from "next/link";
import type { Metadata } from "next";
import { getAllQuestions, getBank } from "@/lib/bank.server";
import { PYQ_PAGE, pageOpenGraph } from "@/lib/site";

export const dynamic = "force-dynamic";

const TITLE = "UP TGT संस्कृत 2021 प्रश्नपत्र – आधिकारिक उत्तरमाला और हल सहित (TG-03 सीरीज़ C)";
const DESC =
  "UP TGT 2021 संस्कृत (विज्ञापन 01/2021) का असली प्रश्नपत्र: सभी 125 प्रश्न, बोर्ड की अंतिम उत्तरमाला (सीरीज़ C) के अनुसार उत्तर, 3 निरस्त प्रश्नों की जानकारी और हर प्रश्न का हिन्दी में हल। ऑनलाइन टेस्ट भी दें।";

export const metadata: Metadata = { title: { absolute: TITLE }, description: DESC, alternates: { canonical: PYQ_PAGE }, openGraph: pageOpenGraph(TITLE, DESC, PYQ_PAGE, "article") };

const L = ["A", "B", "C", "D"];

export default function Pyq2021() {
  const qs = [...getAllQuestions().values()].filter((q) => q.pyq?.exam === "UP TGT 2021 संस्कृत").sort((a, b) => a.pyq!.qno - b.pyq!.qno);
  const test = getBank("tgt").tests.find((t) => t.mode === "pyq");
  const notIn2026 = qs.filter((q) => q.pyq?.inSyllabus2026 && !q.pyq.inSyllabus2026.tgt).length;

  return (
    <article className="space-y-6">
      <header className="card p-6">
        <p className="text-sm font-semibold text-primary">असली प्रश्नपत्र · UPESSC (तत्कालीन UPSESSB) · विज्ञापन 01/2021</p>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">UP TGT संस्कृत 2021 प्रश्नपत्र (उत्तरमाला सहित)</h1>
        <p className="mt-3 text-muted">
          यह TGT 2021 संस्कृत प्रश्न-पुस्तिका (कोड TG-03, सीरीज़ C) के सभी {qs.length} प्रश्न हैं। उत्तर बोर्ड की अंतिम उत्तरमाला से हैं, जो अभ्यर्थियों की आपत्तियों पर विषय-विशेषज्ञ की रिपोर्ट के बाद जारी
          हुई थी। उसमें प्रश्न 46, 81 और 111 निरस्त (F) हैं। यह पुराना पैटर्न था: 125 प्रश्न, 500 अंक, 2 घंटे। प्रश्न ठीक वैसे लिखे गए हैं जैसे छपे थे, छपाई की भूलों सहित।
          {notIn2026 > 0 && ` इनमें से ${notIn2026} प्रश्न उन ग्रन्थों से हैं जो 2026 के TGT पाठ्यक्रम में नहीं हैं (जैसे मेघदूत, नीतिशतक), पर PGT में हैं।`}
        </p>
        {test && (
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href={`/test/${test.id}`} className="btn btn-primary">समयबद्ध ऑनलाइन टेस्ट दें</Link>
            <Link href="/tgt" className="btn">TGT मॉक टेस्ट</Link>
          </div>
        )}
      </header>

      <ol className="space-y-4">
        {qs.map((q) => (
          <li key={q.id} className="card p-5">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-bold">प्रश्न {q.pyq!.qno}</span>
              {q.dropped && <span className="chip bg-warn-bg text-warn">बोर्ड द्वारा निरस्त</span>}
              {q.pyq?.inSyllabus2026 && !q.pyq.inSyllabus2026.tgt && <span className="chip">2026 TGT पाठ्यक्रम से बाहर</span>}
            </div>
            {q.quote && <div className="verse mt-3">{q.quote}</div>}
            <p className="qtext skt mt-3">{q.question}</p>
            <ol className="mt-2 grid gap-1 sm:grid-cols-2">
              {q.options.map((o, i) => (
                <li key={i} className="skt">
                  ({L[i]}) {o}
                </li>
              ))}
            </ol>
            <details className="mt-3 rounded-lg bg-surface-2 px-4 py-2 text-sm">
              <summary className="cursor-pointer font-semibold">{q.dropped ? "निरस्त प्रश्न: विवरण" : "उत्तर और हल देखें"}</summary>
              {!q.dropped && (
                <p className="mt-2">
                  <b className="text-good">
                    उत्तर: ({L[q.answer]}) <span className="skt">{q.options[q.answer]}</span>
                  </b>
                </p>
              )}
              {q.solution.concept && <p className="qtext mt-1">{q.solution.concept}</p>}
              {q.boardNote && <p className="mt-2 text-warn">टिप्पणी: {q.boardNote}</p>}
            </details>
          </li>
        ))}
      </ol>
    </article>
  );
}
