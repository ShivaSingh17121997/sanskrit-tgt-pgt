// SolutionCard: Hindi labels, verse box, Sanskrit font, Hindi GK text, anvaya/arth, board notes, dropped questions.
const fs = require("fs");
let s, f;
const R = (a, b) => {
  if (!s.includes(a)) throw new Error(f + " missing: " + a.slice(0, 90));
  s = s.replace(a, b);
};
f = "src/components/SolutionCard.tsx";
s = fs.readFileSync(f, "utf8");
const a = s.indexOf("const TYPE_LABEL"), b = s.indexOf("export default function SolutionCard");
s =
  s.slice(0, a) +
  `const TYPE_LABEL: Record<string, string> = {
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
};

` +
  s.slice(b);
R(`{outcome === "correct" ? "Correct" : outcome === "wrong" ? "Incorrect" : "Not attempted"}`, `{q.dropped ? "निरस्त" : outcome === "correct" ? "सही" : outcome === "wrong" ? "गलत" : "छोड़ा"}`);
R(`<span className="font-bold">Q{n}</span>`, `<span className="font-bold">प्र.{n}</span>`);
R(`PYQ · {q.pyq.exam} · Q{q.pyq.qno}`, `असली प्रश्न · {q.pyq.exam} · प्र. {q.pyq.qno}`);
R(`title="Harder or differently styled than the real UP TGT paper. Statement/assertion types are left out of Full and Short tests; hard one-liners are kept to about 7% of them"`, `title="कथन/सुमेलन/कथन-कारण प्रकार: असली प्रश्नपत्र में ऐसे प्रश्न नहीं थे, इसलिए मॉक टेस्ट इन्हें नहीं लेते"`);
R(`            Advanced
`, `            भिन्न शैली
`);
R(
  `<p className="qtext">{q.question}</p>`,
  `{q.quote && <div className="verse mb-3">{q.quote}</div>}
        <p className={\`qtext \${q.id.startsWith("SKT") ? "skt" : ""}\`}>{q.question}</p>
        {q.hi && <p className="qtext mt-1 text-muted" lang="hi">{q.hi.question}</p>}
        {q.dropped && <p className="mt-2 rounded-lg bg-warn-bg px-3 py-2 text-sm text-warn">बोर्ड ने अंतिम उत्तरमाला में यह प्रश्न निरस्त कर दिया था; इसके अंक नहीं जोड़े गए।</p>}`,
);
R(`const isAns = i === q.answer, isYours = i === response;`, `const isAns = !q.dropped && i === q.answer, isYours = i === response;`);
R(
  `<div className="qtext">
                      {o}`,
  `<div className={\`qtext \${q.id.startsWith("SKT") ? "skt" : ""}\`}>
                      {o}
                      {q.hi?.options?.[i] && q.hi.options[i] !== o && <span className="block text-sm text-muted" lang="hi">{q.hi.options[i]}</span>}`,
);
R(`{q.check === "official-key-debated" ? "✓ Board's answer" : "✓ Correct answer"}`, `{q.check === "official-key-debated" ? "✓ बोर्ड का उत्तर" : "✓ सही उत्तर"}`);
R(`<span className="ml-2 text-xs font-semibold text-bad">✗ Your answer</span>`, `<span className="ml-2 text-xs font-semibold text-bad">✗ आपका उत्तर</span>`);
R(`{q.solution.optionNotes?.[i] && <p className="mt-1 text-sm text-muted">{q.solution.optionNotes[i]}</p>}`, `{(q.hi?.optionNotes?.[i] ?? q.solution.optionNotes?.[i]) && <p className="mt-1 text-sm text-muted">{q.hi?.optionNotes?.[i] ?? q.solution.optionNotes[i]}</p>}`);
R(
  `<h3 className="font-semibold">Solution</h3>
          <p className="qtext mt-1">{q.solution.concept}</p>`,
  `<h3 className="font-semibold">हल</h3>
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
          {q.boardNote && <p className="mt-3 rounded-lg bg-warn-bg px-3 py-2 text-warn"><b>उत्तरमाला पर टिप्पणी:</b> {q.boardNote}</p>}`,
);
R(
  `<b>Common trap:</b> {q.solution.trap}`,
  `<b>सामान्य भूल:</b> {q.hi?.trap ?? q.solution.trap}`,
);
R(`              Source: {q.source}`, `              स्रोत: {q.source}`);
R(`· ✓ checked against NCERT text`, `· ✓ NCERT पाठ से मिलाया`);
R(`· ✓ checked against the Constitution text`, `· ✓ संविधान के पाठ से मिलाया`);
R(`              Reported.{" "}`, `              रिपोर्ट किया गया।{" "}`);
R(`removeReport(q.id); setReported(false); }}>Undo</button>`, `removeReport(q.id); setReported(false); }}>वापस लें</button>`);
R(`placeholder="What's wrong? (e.g. answer should be C because…)"`, `placeholder="क्या गलत है? (जैसे: उत्तर C होना चाहिए क्योंकि…)"`);
R(`                Save report\n`, `                रिपोर्ट सहेजें\n`);
R(`onClick={() => setReporting(true)}>Report an error in this question</button>`, `onClick={() => setReporting(true)}>इस प्रश्न में त्रुटि बताएँ</button>`);
fs.writeFileSync(f, s);

// Question type: board note
f = "src/lib/types.ts";
s = fs.readFileSync(f, "utf8");
R(`  dropped?: boolean;\n  disabled?: boolean;`, `  dropped?: boolean;\n  /** PYQ: note on a debatable official answer */\n  boardNote?: string;\n  disabled?: boolean;`);
fs.writeFileSync(f, s);
console.log("ok");
