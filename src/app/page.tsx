import Link from "next/link";
import type { Metadata } from "next";
import { getBank } from "@/lib/bank.server";
import { daysLeft } from "@/lib/dates";
import { PYQ_PAGE, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL, pageOpenGraph } from "@/lib/site";
import { EXAM_IDS, EXAM_INFO } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { alternates: { canonical: "/" }, openGraph: pageOpenGraph(SITE_TITLE, SITE_DESCRIPTION, "/") };

export default function Home() {
  const banks = Object.fromEntries(EXAM_IDS.map((e) => [e, getBank(e)]));
  const hasPyq = banks.tgt.tests.some((t) => t.mode === "pyq");

  return (
    <div className="space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="card p-6 sm:p-8">
        <p className="text-sm font-semibold text-primary">meri pyari kuchhu k liye divya meri jaan UPESSC 2026 · प्रशिक्षित स्नातक (TGT) एवं प्रवक्ता (PGT) संस्कृत</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Divya singh meri jaan  UP TGT / PGT संस्कृत मॉक टेस्ट 2026</h1>
        <p className="mt-3 max-w-2xl text-muted">
          आधिकारिक 2026 पाठ्यक्रम पर बने मुफ़्त मॉक टेस्ट। प्रश्न संस्कृत में (असली प्रश्नपत्र की तरह), हल हिन्दी में। निर्धारित ग्रन्थों के ग्रन्थवार टेस्ट, व्याकरण के रूप-अभ्यास, और TGT
          2021 का असली प्रश्नपत्र आधिकारिक उत्तरमाला के साथ। कोई लॉग-इन नहीं; आपके परिणाम आपके ब्राउज़र में ही रहते हैं।
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {EXAM_IDS.map((id) => {
          const e = EXAM_INFO[id];
          const b = banks[id];
          const days = daysLeft(e.dateISO);
          const skt = b.metas.filter((m) => m.subject === "sanskrit").length;
          return (
            <Link key={id} href={`/${id}`} className="card group flex flex-col gap-3 p-6 transition hover:border-primary">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-primary">विज्ञापन {e.advt} · कोड {e.code}</div>
                  <h2 className="mt-1 text-2xl font-bold group-hover:text-primary">{e.name}</h2>
                  <p className="text-sm text-muted">{e.full}</p>
                </div>
                {days >= 0 && (
                  <div className="rounded-xl bg-primary-soft px-3 py-2 text-center">
                    <div className="text-2xl font-bold tabular-nums text-primary">{days}</div>
                    <div className="text-xs text-muted">दिन शेष</div>
                  </div>
                )}
              </div>
              <ul className="space-y-1 text-sm text-muted">
                <li>परीक्षा: {e.date} · {e.posts.toLocaleString("en-IN")} पद</li>
                <li>{skt} संस्कृत प्रश्न · {b.tests.filter((t) => t.mode === "full").length} फुल मॉक · {b.tests.filter((t) => t.mode === "topic").length} टॉपिक/ग्रन्थ टेस्ट</li>
              </ul>
              <span className="btn btn-primary mt-1 self-start">{e.short} की तैयारी शुरू करें →</span>
            </Link>
          );
        })}
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Link href="/drills/rupa" className="card p-5 transition hover:border-primary">
          <h3 className="font-semibold">रूप अभ्यास</h3>
          <p className="mt-1 text-sm text-muted">पाठ्यक्रम के 16 धातु × 5 लकार और 31 शब्द/सर्वनाम के रूपों का त्वरित अभ्यास।</p>
        </Link>
        {hasPyq && (
          <Link href={PYQ_PAGE} className="card p-5 transition hover:border-primary">
            <h3 className="font-semibold">TGT 2021 संस्कृत प्रश्नपत्र</h3>
            <p className="mt-1 text-sm text-muted">125 असली प्रश्न, बोर्ड की अंतिम उत्तरमाला के साथ, पढ़ें या समयबद्ध टेस्ट दें।</p>
          </Link>
        )}
        <Link href="/history" className="card p-5 transition hover:border-primary">
          <h3 className="font-semibold">मेरे परिणाम</h3>
          <p className="mt-1 text-sm text-muted">पिछले टेस्ट, अंक और गलतियों का पुनः अभ्यास।</p>
        </Link>
      </section>

      <section className="card p-5 sm:p-6">
        <h2 className="text-xl font-bold">अक्सर पूछे जाने वाले प्रश्न</h2>
        <div className="mt-3 divide-y divide-line">
          {FAQ.map(([q, a]) => (
            <details key={q} className="py-3">
              <summary className="cursor-pointer font-semibold">{q}</summary>
              <p className="mt-2 text-sm text-muted">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}

const FAQ: [string, string][] = [
  ["UP TGT/PGT संस्कृत 2026 में कितने प्रश्न होंगे?", "दोनों में 120 बहुविकल्पीय प्रश्न: 30 सामान्य ज्ञान और 90 संस्कृत। सही उत्तर पर 3 अंक, गलत उत्तर या एक से अधिक विकल्प भरने पर 1 अंक कटेगा। समय 2 घंटे। PGT में 40 अंक का साक्षात्कार भी है।"],
  ["क्या संस्कृत के प्रश्न हिन्दी में होंगे?", "नहीं। विज्ञापन के अनुसार प्रश्नपत्र हिन्दी और अंग्रेज़ी दोनों में होता है, पर भाषा-विषयों को छोड़कर। TGT 2021 का संस्कृत भाग पूरी तरह संस्कृत में था। इसलिए यहाँ प्रश्न संस्कृत में हैं और हल हिन्दी में।"],
  ["2026 के TGT संस्कृत पाठ्यक्रम में क्या बदला?", "नए पाठ्यक्रम से मेघदूतम् और नीतिशतकम् हट गए हैं; रघुवंशम् (द्वितीय सर्ग), हितोपदेश और साहित्यदर्पण (प्रथम परिच्छेद) जुड़े हैं। PGT में मेघदूत (पूर्वमेघ) और नीतिशतक अभी भी हैं।"],
  ["पिछले वर्ष के प्रश्नपत्र कहाँ हैं?", "TGT 2021 (सीरीज़ C) का पूरा प्रश्नपत्र बोर्ड की अंतिम उत्तरमाला के साथ उपलब्ध है। पुराने प्रश्नपत्र 125 प्रश्न, +4 अंक और बिना ऋणात्मक अंकन के थे; उन्हें उसी पैटर्न में चलाया जाता है।"],
  ["क्या यह मुफ़्त है?", "हाँ। कोई लॉग-इन नहीं; आपके अंक और इतिहास केवल आपके ब्राउज़र में सहेजे जाते हैं।"],
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: SITE_NAME, description: SITE_DESCRIPTION, inLanguage: "hi-IN" },
    { "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ],
};
