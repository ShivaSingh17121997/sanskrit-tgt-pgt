"use client";
import { useEffect, useState } from "react";
import { isAdvanced } from "@/lib/gen-core.mjs";
import { addReport, listReports, removeReport } from "@/lib/storage";
import type { Question, SubtopicInfo } from "@/lib/types";

export type SubLookup = Record<string, Pick<SubtopicInfo, "name" | "topicName" | "unitName" | "subject">>;
const LETTERS = ["A", "B", "C", "D"];
export const TYPE_LABEL: Record<string, string> = {
  "sukti-source": "सूक्ति-स्रोत",
  speaker: "वक्ता",
  shabdartha: "शब्दार्थ",
  "verse-ref": "श्लोक-स्थान",
  character: "पात्र",
  context: "प्रसंग",
  "vibhakti-in-text": "पद-व्याकरण",
  "author-work": "कवि-कृति",
  genre: "विधा",
  "rasa-chhanda": "रस/छन्द",
  sandhi: "सन्धि",
  samasa: "समास",
  karaka: "कारक",
  pratyahara: "प्रत्याहार",
  shabdarupa: "शब्दरूप",
  sarvanama: "सर्वनाम",
  dhaturupa: "धातुरूप",
  lakara: "लकार",
  sankhya: "संख्या",
  vachya: "वाच्य",
  ashuddhi: "अशुद्धि",
  pratyaya: "प्रत्यय",
  sutra: "सूत्र",
  alankara: "अलंकार",
  "kavya-lakshana": "काव्य-लक्षण",
  shabdavritti: "शब्दवृत्ति",
  dasharupaka: "दशरूपक",
  paribhasha: "पारिभाषिक",
  sukta: "सूक्त",
  "vedic-history": "वैदिक साहित्य",
  darshana: "दर्शन",
  linguistics: "भाषाविज्ञान",
  pedagogy: "शिक्षण-विधि",
  concept: "अवधारणा",
  factual: "तथ्य",
  statement: "कथन-आधारित",
  "assertion-reason": "कथन-कारण",
  match: "सुमेलन",
  chronology: "कालक्रम",
  application: "अनुप्रयोग",
  exception: "अपवाद",
  numerical: "गणना",
};

const CHECK_LABEL: Record<NonNullable<Question["check"]>, string> = {
  "machine-checked+double-solved": "✓✓ जाँचा गया",
  "double-solved": "✓ दो बार हल",
  "machine-checked": "✓ स्वतः जाँचा",
  disputed: "समीक्षाधीन",
  "official-key": "✓ आधिकारिक उत्तरमाला",
  "official-key-debated": "आधिकारिक उत्तर (विवादित)",
  "table-checked": "✓ रूप-तालिका से जाँचा",
  "quote-checked": "✓ मूल पाठ से मिलाया",
  reviewed: "✓ हाथ से जाँचा",
};
const CHECK_HELP: Record<NonNullable<Question["check"]>, string> = {
  "machine-checked+double-solved": "उत्तर कोड से जाँचा गया और एक स्वतंत्र हल से भी मेल खाया।",
  "double-solved": "उत्तर एक स्वतंत्र हल (बिना उत्तर देखे) से मेल खाया।",
  "machine-checked": "उत्तर कोड से जाँचा गया।",
  disputed: "स्वतंत्र हल इस उत्तर से सहमत नहीं था; समीक्षा चल रही है।",
  "official-key": "असली परीक्षा का प्रश्न; उत्तर बोर्ड की अंतिम उत्तरमाला से है।",
  "official-key-debated": "असली परीक्षा का प्रश्न; बोर्ड का उत्तर दिखाया गया है, पर उस पर मतभेद है। टिप्पणी देखें।",
  "table-checked": "उत्तर दो स्वतंत्र रूप से बनी और मिलान की गई शब्दरूप/धातुरूप तालिकाओं से जाँचा गया।",
  "quote-checked": "उद्धरण को ग्रन्थ के मूल पाठ में खोजकर मिलाया गया।",
  reviewed: "एक स्वतंत्र हल इस उत्तर से असहमत था; उत्तर को हाथ से जाँचकर सही पाया गया।",
};

export default function SolutionCard(props: {
  n: number;
  q: Question;
  section: string;
  response?: number;
  timeSec?: number;
  subtopics: SubLookup;
}) {
  const { n, q, section, response, timeSec, subtopics } = props;
  const outcome = response === undefined ? "skipped" : response === q.answer ? "correct" : "wrong";
  const [reported, setReported] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => setReported(listReports().some((r) => r.qid === q.id)), [q.id]);

  return (
    <article className="card overflow-hidden">
      <header className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5 text-sm">
        <span className="font-bold">प्र.{n}</span>
        <span
          className={`chip ${outcome === "correct" ? "bg-good-bg text-good" : outcome === "wrong" ? "bg-bad-bg text-bad" : ""}`}
        >
          {q.dropped ? "निरस्त" : outcome === "correct" ? "सही" : outcome === "wrong" ? "गलत" : "छोड़ा"}
        </span>
        <span className="chip">{section}</span>
        <span className="chip" title={subtopics[q.subtopic]?.topicName}>{subtopics[q.subtopic]?.name ?? q.subtopic}</span>
        <span className="chip">{TYPE_LABEL[q.type] ?? q.type}</span>
        {q.pyq && <span className="chip bg-primary-soft text-primary" title={q.pyq.paper}>असली प्रश्न · {q.pyq.exam} · प्र. {q.pyq.qno}</span>}
        {isAdvanced(q) && (
          <span className="chip bg-review-bg text-review" title="कथन/सुमेलन/कथन-कारण प्रकार: असली प्रश्नपत्र में ऐसे प्रश्न नहीं थे, इसलिए मॉक टेस्ट इन्हें नहीं लेते">
            भिन्न शैली
          </span>
        )}
        <span className="flex-1" />
        {q.check && (
          <span
            className={`chip ${q.check === "disputed" || q.check === "official-key-debated" ? "bg-warn-bg text-warn" : "bg-good-bg text-good"}`}
            title={CHECK_HELP[q.check]}
          >
            {CHECK_LABEL[q.check]}
          </span>
        )}
        {timeSec ? <span className="text-xs text-muted">{timeSec}s</span> : null}
        <span className="font-mono text-xs text-muted">{q.id}</span>
      </header>

      <div className="p-4">
        {q.quote && <div className="verse mb-3">{q.quote}</div>}
        <p className={`qtext ${q.id.startsWith("SKT") ? "skt" : ""}`}>{q.question}</p>
        {q.hi && <p className="qtext mt-1 text-muted" lang="hi">{q.hi.question}</p>}
        {q.dropped && <p className="mt-2 rounded-lg bg-warn-bg px-3 py-2 text-sm text-warn">बोर्ड ने अंतिम उत्तरमाला में यह प्रश्न निरस्त कर दिया था; इसके अंक नहीं जोड़े गए।</p>}
        <ul className="mt-4 space-y-2">
          {q.options.map((o, i) => {
            const isAns = !q.dropped && i === q.answer, isYours = i === response;
            return (
              <li
                key={i}
                className={`rounded-xl border px-3 py-2.5 ${isAns ? "border-good/50 bg-good-bg" : isYours ? "border-bad/50 bg-bad-bg" : "border-line"}`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${isAns ? "bg-good text-white" : isYours ? "bg-bad text-white" : "bg-surface-2 text-muted"}`}
                  >
                    {LETTERS[i]}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className={`qtext ${q.id.startsWith("SKT") ? "skt" : ""}`}>
                      {o}
                      {q.hi?.options?.[i] && q.hi.options[i] !== o && <span className="block text-sm text-muted" lang="hi">{q.hi.options[i]}</span>}
                      {isAns && (
                        <span className="ml-2 text-xs font-semibold text-good">
                          {q.check === "official-key-debated" ? "✓ बोर्ड का उत्तर" : "✓ सही उत्तर"}
                        </span>
                      )}
                      {isYours && !isAns && <span className="ml-2 text-xs font-semibold text-bad">✗ आपका उत्तर</span>}
                    </div>
                    {(q.hi?.optionNotes?.[i] ?? q.solution.optionNotes?.[i]) && <p className="mt-1 text-sm text-muted">{q.hi?.optionNotes?.[i] ?? q.solution.optionNotes[i]}</p>}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-4 rounded-xl bg-surface-2 p-4 text-sm">
          <h3 className="font-semibold">हल</h3>
          <p className="qtext mt-1">{q.hi?.concept ?? q.solution.concept}</p>
          {q.solution.anvaya && (
            <p className="qtext mt-2">
              <b>अन्वय:</b> <span className="skt">{q.solution.anvaya}</span>
            </p>
          )}
          {q.solution.arth && (
            <p className="qtext mt-1">
              <b>अर्थ:</b> {q.solution.arth}
            </p>
          )}
          {q.boardNote && <p className="mt-3 rounded-lg bg-warn-bg px-3 py-2 text-warn"><b>उत्तरमाला पर टिप्पणी:</b> {q.boardNote}</p>}
          {q.solution.steps && q.solution.steps.length > 0 && (
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              {q.solution.steps.map((s, i) => (
                <li key={i} className="qtext">{s}</li>
              ))}
            </ol>
          )}
          {q.solution.trap && (
            <p className="mt-3 rounded-lg bg-warn-bg px-3 py-2 text-warn">
              <b>सामान्य भूल:</b> {q.hi?.trap ?? q.solution.trap}
            </p>
          )}
          {q.source && (
            <p className="mt-2 text-xs text-muted">
              स्रोत: {q.source}
              {q.asOf ? ` (as of ${q.asOf})` : ""}
              {q.sourceCheck?.status === "ncert-verified" && (
                <span className="ml-1 text-good" title={q.sourceCheck.quote ? `NCERT text: “${q.sourceCheck.quote}”` : undefined}>
                  · ✓ NCERT पाठ से मिलाया
                </span>
              )}
              {q.constitutionCheck?.status === "verified" && (
                <span className="ml-1 text-good" title={q.constitutionCheck.quote ? `Constitution text: “${q.constitutionCheck.quote}”` : undefined}>
                  · ✓ संविधान के पाठ से मिलाया
                </span>
              )}
            </p>
          )}
        </div>

        <div className="mt-3 text-right text-xs">
          {reported ? (
            <span className="text-muted">
              रिपोर्ट किया गया।{" "}
              <button className="underline" onClick={() => { removeReport(q.id); setReported(false); }}>वापस लें</button>
            </span>
          ) : reporting ? (
            <div className="flex flex-col gap-2 text-left sm:flex-row">
              <input
                className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm"
                placeholder="क्या गलत है? (जैसे: उत्तर C होना चाहिए क्योंकि…)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                autoFocus
              />
              <button className="btn" onClick={() => { addReport({ qid: q.id, note, at: Date.now() }); setReported(true); setReporting(false); }}>
                रिपोर्ट सहेजें
              </button>
            </div>
          ) : (
            <button className="text-muted underline hover:text-ink" onClick={() => setReporting(true)}>इस प्रश्न में त्रुटि बताएँ</button>
          )}
        </div>
      </div>
    </article>
  );
}
