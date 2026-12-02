// Settings + history pages in Hindi.
const fs = require("fs");
let s, f;
const R = (a, b) => {
  if (!s.includes(a)) throw new Error(f + " missing: " + a.slice(0, 90));
  s = s.replace(a, b);
};
f = "src/app/settings/page.tsx";
s = fs.readFileSync(f, "utf8");
R(`<h1 className="text-2xl font-bold">Settings</h1>`, `<h1 className="text-2xl font-bold">सेटिंग्स</h1>`);
R(`<h2 className="font-semibold">Marking scheme</h2>`, `<h2 className="font-semibold">अंकन योजना</h2>`);
R(
  `Default is the UP TGT 2026 pattern from the official advertisement 07/2026: +3 per correct answer and −1 for a wrong answer (or more than one marked option).
          Changes apply to tests you submit from now on.`,
  `डिफ़ॉल्ट UPESSC 2026 (विज्ञापन 06/2026 और 07/2026) का पैटर्न है: सही उत्तर +3, गलत उत्तर या एक से अधिक विकल्प −1। बदलाव आगे जमा होने वाले टेस्टों पर लागू होंगे।
          पुराने पैटर्न के असली प्रश्नपत्र (+4, कोई कटौती नहीं) अपने ही अंकन से जाँचे जाते हैं।`,
);
R(`            Marks for correct\n`, `            सही उत्तर के अंक\n`);
R(`            Penalty per wrong answer\n`, `            गलत उत्तर पर कटौती\n`);
R(`>Reset to +3 / −1</button>`, `>+3 / −1 पर लौटें</button>`);
R(`<h2 className="font-semibold">Reported questions ({reports.length})</h2>`, `<h2 className="font-semibold">रिपोर्ट किए गए प्रश्न ({reports.length})</h2>`);
R(
  `Questions you flagged on a solution page. They are left out of random and custom tests. Copy the list and send it to get them fixed in the question files.`,
  `हल वाले पेज पर आपने जिन प्रश्नों में त्रुटि बताई। ये रैंडम और कस्टम टेस्ट में नहीं आते। सूची कॉपी करके भेजें ताकि प्रश्न सुधारे जा सकें।`,
);
R(`setReports(listReports()); }}>Remove</button>`, `setReports(listReports()); }}>हटाएँ</button>`);
R(`<h2 className="font-semibold text-bad">Reset</h2>`, `<h2 className="font-semibold text-bad">सब मिटाएँ</h2>`);
R(`Deletes all results, unfinished tests, statistics and reports stored in this browser.`, `इस ब्राउज़र में सहेजे सभी परिणाम, अधूरे टेस्ट, आँकड़े और रिपोर्ट मिट जाएँगे।`);
R(`          Reset all data\n`, `          सारा डेटा मिटाएँ\n`);
fs.writeFileSync(f, s);

f = "src/app/history/page.tsx";
s = fs.readFileSync(f, "utf8");
R(`<p className="py-10 text-center text-muted">Loading…</p>`, `<p className="py-10 text-center text-muted">लोड हो रहा है…</p>`);
R(`<h1 className="text-2xl font-bold">History</h1>`, `<h1 className="text-2xl font-bold">इतिहास</h1>`);
R(`<p className="card p-6 text-muted">No tests taken yet.</p>`, `<p className="card p-6 text-muted">अभी कोई टेस्ट नहीं दिया।</p>`);
R(`{SUBJECT_NAMES[s]}: average score`, `{SUBJECT_NAMES[s]}: औसत अंक`);
R(`across {n} section{n === 1 ? "" : "s"}`, `{n} खण्डों में`);
R(`<th className="px-4 py-2.5 font-medium">Test</th>`, `<th className="px-4 py-2.5 font-medium">टेस्ट</th>`);
R(`<th className="px-2 font-medium">Date</th>`, `<th className="px-2 font-medium">तिथि</th>`);
R(`<th className="px-2 font-medium">Score</th>`, `<th className="px-2 font-medium">अंक</th>`);
R(`<th className="px-2 font-medium">Time</th>`, `<th className="px-2 font-medium">समय</th>`);
R(`toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })`, `toLocaleString("hi-IN", { dateStyle: "medium", timeStyle: "short" })`);
R("confirm(`Delete this result (${a.title})?`)", "confirm(`यह परिणाम मिटाएँ (${a.title})?`)");
R(`                          Delete\n`, `                          मिटाएँ\n`);
fs.writeFileSync(f, s);

f = "src/components/AttemptBadge.tsx";
s = fs.readFileSync(f, "utf8");
R("label: `Best ${best.score}/${best.max} · ${mine.length} attempt${mine.length > 1 ? \"s\" : \"\"}`", "label: `सर्वश्रेष्ठ ${best.score}/${best.max} · ${mine.length} प्रयास`");
fs.writeFileSync(f, s);
console.log("ok");
