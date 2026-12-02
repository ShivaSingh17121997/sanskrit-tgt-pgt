"use client";
import { useEffect, useState } from "react";
import { getSettings, listReports, removeReport, resetAll, saveSettings } from "@/lib/storage";
import type { Marking, Report } from "@/lib/types";

export default function SettingsPage() {
  const [m, setM] = useState<Marking | null>(null);
  const [saved, setSaved] = useState(false);
  const [reports, setReports] = useState<Report[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setM(getSettings().marking);
    setReports(listReports());
  }, []);

  if (!m) return null;
  const reportText = reports.map((r) => `${r.qid}: ${r.note || "(no note)"}`).join("\n");

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">सेटिंग्स</h1>

      <section className="card p-5">
        <h2 className="font-semibold">अंकन योजना</h2>
        <p className="mt-1 text-sm text-muted">
          डिफ़ॉल्ट UPESSC 2026 (विज्ञापन 06/2026 और 07/2026) का पैटर्न है: सही उत्तर +3, गलत उत्तर या एक से अधिक विकल्प −1। बदलाव आगे जमा होने वाले टेस्टों पर लागू होंगे।
          पुराने पैटर्न के असली प्रश्नपत्र (+4, कोई कटौती नहीं) अपने ही अंकन से जाँचे जाते हैं।
        </p>
        <div className="mt-4 flex flex-wrap items-end gap-4">
          <label className="text-sm">
            सही उत्तर के अंक
            <input type="number" step="0.25" min={0.25} value={m.correct} onChange={(e) => setM({ ...m, correct: Number(e.target.value) })} className="mt-1 block w-28 rounded-lg border border-line bg-surface px-3 py-1.5" />
          </label>
          <label className="text-sm">
            गलत उत्तर पर कटौती
            <input type="number" step="0.25" min={0} value={m.wrong} onChange={(e) => setM({ ...m, wrong: Number(e.target.value) })} className="mt-1 block w-28 rounded-lg border border-line bg-surface px-3 py-1.5" />
          </label>
          <button
            className="btn btn-primary"
            onClick={() => {
              saveSettings({ marking: { correct: Math.max(0.25, m.correct || 3), wrong: Math.max(0, m.wrong || 0) } });
              setSaved(true);
              setTimeout(() => setSaved(false), 1500);
            }}
          >
            {saved ? "सहेजा ✓" : "सहेजें"}
          </button>
          <button className="btn" onClick={() => setM({ correct: 3, wrong: 1 })}>+3 / −1 पर लौटें</button>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="font-semibold">रिपोर्ट किए गए प्रश्न ({reports.length})</h2>
        <p className="mt-1 text-sm text-muted">
          हल वाले पेज पर आपने जिन प्रश्नों में त्रुटि बताई। ये रैंडम और कस्टम टेस्ट में नहीं आते। सूची कॉपी करके भेजें ताकि प्रश्न सुधारे जा सकें।
        </p>
        {reports.length > 0 && (
          <>
            <ul className="mt-3 divide-y divide-line text-sm">
              {reports.map((r) => (
                <li key={r.qid} className="flex items-start justify-between gap-3 py-2">
                  <span><span className="font-mono text-xs">{r.qid}</span> {r.note && <span className="text-muted">— {r.note}</span>}</span>
                  <button className="text-xs text-muted underline" onClick={() => { removeReport(r.qid); setReports(listReports()); }}>हटाएँ</button>
                </li>
              ))}
            </ul>
            <button
              className="btn mt-3"
              onClick={async () => {
                try { await navigator.clipboard.writeText(reportText); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {}
              }}
            >
              {copied ? "कॉपी हुआ ✓" : "सूची कॉपी करें"}
            </button>
          </>
        )}
      </section>

      <section className="card border-bad/40 p-5">
        <h2 className="font-semibold text-bad">सब मिटाएँ</h2>
        <p className="mt-1 text-sm text-muted">इस ब्राउज़र में सहेजे सभी परिणाम, अधूरे टेस्ट, आँकड़े और रिपोर्ट मिट जाएँगे।</p>
        <button
          className="btn btn-danger mt-3"
          onClick={() => {
            if (confirm("इस ब्राउज़र से आपका पूरा टेस्ट-इतिहास और प्रगति मिटा दें? यह वापस नहीं होगा।")) {
              resetAll();
              location.href = "/";
            }
          }}
        >
          सारा डेटा मिटाएँ
        </button>
      </section>
    </div>
  );
}
