// One-off UI edits (Hindi strings, verse box, dropped label). Run from the project root: node work/edit-runner.cjs
const fs = require("fs");
let s, f;
const R = (a, b) => {
  if (!s.includes(a)) throw new Error(f + " missing: " + a.slice(0, 90));
  s = s.replace(a, b);
};

f = "src/components/TestRunner.tsx";
s = fs.readFileSync(f, "utf8");
R(
  `<p className="qtext mt-4 text-[1.05rem]">{q.question}</p>`,
  `{q.quote && <div className="verse mt-4">{q.quote}</div>}
              <p className={\`qtext mt-4 text-[1.05rem] \${q.subject === "sanskrit" ? "skt" : ""}\`}>{q.question}</p>
              {q.hi && <p className="qtext mt-1 text-[1.02rem] text-muted" lang="hi">{q.hi.question}</p>}`,
);
R(
  `<span className="qtext pt-0.5">{o}</span>`,
  `<span className={\`qtext pt-0.5 \${q.subject === "sanskrit" ? "skt" : ""}\`}>
                        {o}
                        {q.hi?.options[i] && q.hi.options[i] !== o && <span className="block text-sm text-muted" lang="hi">{q.hi.options[i]}</span>}
                      </span>`,
);
R(
  `<span className="font-bold">Question {cur + 1}</span>
                <span className="text-muted">of {total}</span>`,
  `<span className="font-bold">प्रश्न {cur + 1}</span>
                <span className="text-muted">/ {total}</span>`,
);
R(
  `{q.pyq && <span className="chip bg-primary-soft text-primary">Asked in {q.pyq.exam}</span>}`,
  `{q.pyq && <span className="chip bg-primary-soft text-primary">{q.pyq.exam} · प्र. {q.pyq.qno}</span>}
                {q.dropped && <span className="chip bg-warn-bg text-warn" title="बोर्ड की अंतिम उत्तरमाला में यह प्रश्न निरस्त है; इसके अंक नहीं जुड़ते">बोर्ड द्वारा निरस्त · अंक नहीं</span>}`,
);
R(`<span className="chip bg-review-bg text-review">Marked for review</span>`, `<span className="chip bg-review-bg text-review">समीक्षा हेतु चिह्नित</span>`);
R(`<div className="text-xs text-muted">{answeredCount}/{total} answered</div>`, `<div className="text-xs text-muted">{answeredCount}/{total} उत्तर दिए</div>`);
R(`aria-label="Time remaining"`, `aria-label="शेष समय"`);
R(`title={remaining === null ? "Time used" : "Time remaining"}`, `title={remaining === null ? "लगा समय" : "शेष समय"}`);
R(`          Palette\n`, `          प्रश्न-सूची\n`);
R(`disabled={submitting}>\n          Submit\n`, `disabled={submitting}>\n          जमा करें\n`);
R(`>← Previous</button>`, `>← पिछला</button>`);
R(`disabled={selected === undefined}>Clear</button>`, `disabled={selected === undefined}>उत्तर हटाएँ</button>`);
R(`{marked.has(q.id) ? "Unmark" : "Mark for review & next"}`, `{marked.has(q.id) ? "चिह्न हटाएँ" : "चिह्नित करें और आगे"}`);
R(`onClick={() => go(cur + 1)}>Save & next →</button>`, `onClick={() => go(cur + 1)}>सहेजें और आगे →</button>`);
R(`onClick={() => setConfirm(true)}>Finish</button>`, `onClick={() => setConfirm(true)}>समाप्त करें</button>`);
R(`This test has no questions.`, `इस टेस्ट में कोई प्रश्न नहीं है।`);
R(`" — your answers are saved; try again."`, `" — आपके उत्तर सहेजे हुए हैं; फिर से प्रयास करें।"`);
R(`["answered", "Answered"],`, `["answered", "उत्तर दिया"],`);
R(`["not-answered", "Not answered"],`, `["not-answered", "उत्तर नहीं दिया"],`);
R(`["not-visited", "Not visited"],`, `["not-visited", "नहीं देखा"],`);
R(`["marked", "Marked"],`, `["marked", "चिह्नित"],`);
R(`["answered-marked", "Answered + marked"],`, `["answered-marked", "उत्तर + चिह्नित"],`);
R(`>Submit test?</h2>`, `>टेस्ट जमा करें?</h2>`);
R(`Time left: {formatDuration(props.remaining)}`, `शेष समय: {formatDuration(props.remaining)}`);
R(
  `<th className="py-1 font-medium">Section</th><th className="font-medium">Answered</th><th className="font-medium">Not answered</th><th className="font-medium">Marked</th>`,
  `<th className="py-1 font-medium">खण्ड</th><th className="font-medium">उत्तर दिए</th><th className="font-medium">शेष</th><th className="font-medium">चिह्नित</th>`,
);
R(`{unanswered} question{unanswered > 1 ? "s are" : " is"} unanswered.`, `{unanswered} प्रश्नों का उत्तर नहीं दिया गया है।`);
R(`>Keep working</button>`, `>टेस्ट जारी रखें</button>`);
R(`{props.submitting ? "Submitting…" : "Submit"}`, `{props.submitting ? "जमा हो रहा है…" : "जमा करें"}`);
R(`text-white">Submitting…</div>`, `text-white">जमा हो रहा है…</div>`);
fs.writeFileSync(f, s);

f = "src/components/TestShell.tsx";
s = fs.readFileSync(f, "utf8");
R(`    setMarking(getSettings().marking);`, `    setMarking(test.marking ?? getSettings().marking);`);
R(`}, [sid, test.id]);`, `}, [sid, test.id, test.marking]);`);
R(`<Link href="/" className="text-sm text-muted hover:text-ink">← Back</Link>`, `<Link href={\`/\${test.exam ?? ""}\`} className="text-sm text-muted hover:text-ink">← वापस</Link>`);
R(`<Stat label="Questions" value={String(total)} />`, `<Stat label="प्रश्न" value={String(total)} />`);
R(`<Stat label="Time" value={test.durationMin ? \`\${test.durationMin} min\` : "Untimed"} />`, `<Stat label="समय" value={test.durationMin ? \`\${test.durationMin} मिनट\` : "असीमित"} />`);
R(`<Stat label="Max marks" value={marking ? String(total * marking.correct) : "…"} />`, `<Stat label="पूर्णांक" value={marking ? String(questions.filter((q) => !q.dropped).length * marking.correct) : "…"} />`);
R(`<h2 className="text-sm font-semibold">Sections</h2>`, `<h2 className="text-sm font-semibold">खण्ड</h2>`);
R(`{s.questionIds.length} questions</span>`, `{s.questionIds.length} प्रश्न</span>`);
R(
  `Marking: <b className="text-good">+{marking?.correct ?? 3}</b> for a correct answer,{" "}
            {negative ? <b className="text-bad">−{marking?.wrong ?? 1}</b> : <b>0</b>} for a wrong answer, 0 for unattempted.`,
  `अंकन: सही उत्तर <b className="text-good">+{marking?.correct ?? 3}</b>, गलत उत्तर{" "}
            {negative && (marking?.wrong ?? 1) > 0 ? <b className="text-bad">−{marking?.wrong ?? 1}</b> : <b>0</b>}, छोड़ा गया प्रश्न 0।
            {test.marking && " (यह पुराने पैटर्न का असली प्रश्नपत्र है, इसलिए उसी के अंकन से जाँचा जाएगा।)"}`,
);
R(`<li>The test submits automatically when the timer reaches 00:00.</li>`, `<li>समय 00:00 होते ही टेस्ट अपने-आप जमा हो जाएगा।</li>`);
R(
  `<li>Your answers save as you go. If the page closes, you can resume from where you left off (the timer pauses while you are away).</li>`,
  `<li>आपके उत्तर साथ-साथ सहेजे जाते हैं। पेज बंद हो जाए तो वहीं से जारी रख सकते हैं (आपकी अनुपस्थिति में घड़ी रुकी रहती है)।</li>`,
);
R(
  `<li>Use <b>Mark for review</b> to come back to a question. Marked questions that have an answer are still scored.</li>`,
  `<li><b>चिह्नित करें</b> से बाद में प्रश्न पर लौटें। चिह्नित प्रश्न का उत्तर दिया हो तो वह भी जाँचा जाता है।</li>
          {questions.some((q) => q.dropped) && <li>बोर्ड द्वारा निरस्त प्रश्न दिखाए गए हैं, पर उनके अंक नहीं जुड़ते।</li>}`,
);
R(`<li>Keyboard: 1–4 or A–D to choose, ← → to move, M to mark.</li>`, `<li>कीबोर्ड: विकल्प के लिए 1–4 या A–D, ← → से आगे-पीछे, M से चिह्नित।</li>`);
R(`Resume ({Object.keys(existing!.responses).length}/{total} answered · {formatDuration(existing!.elapsedSec)} used)`, `जारी रखें ({Object.keys(existing!.responses).length}/{total} उत्तर · {formatDuration(existing!.elapsedSec)} बीते)`);
R(`onClick={() => start(true)}>Start over</button>`, `onClick={() => start(true)}>नए सिरे से शुरू करें</button>`);
R(`              Start test\n`, `              टेस्ट शुरू करें\n`);
R(`full: "Full mock test",`, `full: "फुल मॉक टेस्ट",\n    sectional: "संस्कृत सेक्शनल टेस्ट",`);
R(`short: "Short test",`, `short: "शॉर्ट टेस्ट",`);
R(`pyq: "Real previous-year paper",`, `pyq: "पिछले वर्ष का असली प्रश्नपत्र",`);
R(`unit: "Unit test",`, `unit: "खण्ड (इकाई) टेस्ट",`);
R(`topic: "Topic test",`, `topic: "टॉपिक टेस्ट",`);
R(`"random-full": "Random full test",`, `"random-full": "रैंडम फुल टेस्ट",`);
R(`"random-short": "Random short test",`, `"random-short": "रैंडम शॉर्ट टेस्ट",`);
R(`custom: "Custom test",`, `custom: "कस्टम टेस्ट",`);
fs.writeFileSync(f, s);
console.log("ok");
