"use client";
import { useEffect, useState } from "react";
import { getActiveSid, getSession, listAttempts } from "@/lib/storage";

/** "Best 96/120 · 2 attempts" / "In progress" / "Not attempted" for one fixed test. */
export default function AttemptBadge({ testId }: { testId: string }) {
  const [txt, setTxt] = useState<{ label: string; tone: string } | null>(null);
  useEffect(() => {
    const mine = listAttempts().filter((a) => a.testId === testId);
    const sid = getActiveSid(testId);
    const s = sid ? getSession(sid) : null;
    const inProgress = s && (s.elapsedSec > 0 || Object.keys(s.responses).length > 0);
    if (inProgress) setTxt({ label: "जारी", tone: "bg-warn-bg text-warn" });
    else if (mine.length) {
      const best = mine.reduce((a, b) => (b.score / b.max > a.score / a.max ? b : a));
      setTxt({ label: `सर्वश्रेष्ठ ${best.score}/${best.max} · ${mine.length} प्रयास`, tone: "bg-good-bg text-good" });
    } else setTxt({ label: "नहीं दिया", tone: "" });
  }, [testId]);
  if (!txt) return <span className="chip invisible">…</span>;
  return <span className={`chip ${txt.tone}`}>{txt.label}</span>;
}
