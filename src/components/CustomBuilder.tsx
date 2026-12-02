"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { launchGenerated } from "@/lib/launch";
import { getQStats } from "@/lib/storage";
import type { ExamId, SubjectId } from "@/lib/types";

export interface TreeSubject {
  id: SubjectId;
  name: string;
  units: { id: string; name: string; topics: { id: string; name: string; count: number }[] }[];
}
type Source = "all" | "unseen" | "mistakes" | "pyq";

export default function CustomBuilder({ exam, examName, tree, initialTopics, initialSource, pyqCount }: { exam: ExamId; examName: string; tree: TreeSubject[]; initialTopics: string[]; initialSource: Source; pyqCount: number }) {
  const router = useRouter();
  const [picked, setPicked] = useState<Set<string>>(new Set(initialTopics));
  const [count, setCount] = useState(25);
  const [timed, setTimed] = useState(true);
  const [minutes, setMinutes] = useState<number | null>(null);
  const [negative, setNegative] = useState(true);
  const [advanced, setAdvanced] = useState(false);
  const [source, setSource] = useState<Source>(initialSource);
  const [mistakes, setMistakes] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => setMistakes(Object.values(getQStats()).filter((s) => s.lastWrong).length), []);

  const allTopics = useMemo(() => tree.flatMap((s) => s.units.flatMap((u) => u.topics)), [tree]);
  const available = (picked.size ? allTopics.filter((t) => picked.has(t.id)) : allTopics).reduce((a, t) => a + t.count, 0);

  const toggle = (ids: string[], on: boolean) =>
    setPicked((p) => {
      const n = new Set(p);
      ids.forEach((id) => (on ? n.add(id) : n.delete(id)));
      return n;
    });

  async function go() {
    setBusy(true);
    setErr(null);
    try {
      const n = source === "mistakes" ? Math.min(count, mistakes || count) : count;
      const url = await launchGenerated({
        exam,
        kind: "custom",
        topics: [...picked],
        count: n,
        durationMin: timed ? minutes ?? n : 0,
        negative,
        source,
        excludeAdvanced: !advanced,
      });
      router.push(url);
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div>
        <h1 className="text-2xl font-bold">{examName}: कस्टम टेस्ट</h1>
        <p className="mt-1 text-muted">विषय चुनें (कुछ न चुनें तो पूरा पाठ्यक्रम), फिर प्रश्नों की संख्या और नियम तय करें।</p>
        <div className="mt-4 flex gap-2 text-sm">
          <button className="btn" onClick={() => setPicked(new Set())}>चयन हटाएँ</button>
        </div>
        <div className="mt-4 space-y-4">
          {tree.map((s) => {
            const ids = s.units.flatMap((u) => u.topics.map((t) => t.id));
            const all = ids.every((id) => picked.has(id));
            return (
              <section key={s.id} className="card p-4">
                <label className="flex items-center gap-2 font-semibold">
                  <input type="checkbox" checked={all} onChange={(e) => toggle(ids, e.target.checked)} className="h-4 w-4 accent-[var(--primary)]" />
                  {s.name}
                </label>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  {s.units.map((u) => {
                    const uids = u.topics.map((t) => t.id);
                    const uall = uids.every((id) => picked.has(id));
                    return (
                      <div key={u.id}>
                        <label className="flex items-center gap-2 text-sm font-medium">
                          <input type="checkbox" checked={uall} onChange={(e) => toggle(uids, e.target.checked)} className="h-4 w-4 accent-[var(--primary)]" />
                          {u.name}
                        </label>
                        <ul className="mt-1.5 space-y-1 pl-6">
                          {u.topics.map((t) => (
                            <li key={t.id}>
                              <label className={`flex items-center gap-2 text-sm ${t.count ? "" : "opacity-50"}`}>
                                <input
                                  type="checkbox"
                                  checked={picked.has(t.id)}
                                  disabled={!t.count}
                                  onChange={(e) => toggle([t.id], e.target.checked)}
                                  className="h-3.5 w-3.5 accent-[var(--primary)]"
                                />
                                <span className="flex-1">{t.name}</span>
                                <span className="text-xs text-muted">{t.count}</span>
                              </label>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      <aside className="lg:sticky lg:top-20 lg:self-start">
        <div className="card space-y-5 p-5">
          <div>
            <div className="text-sm font-semibold">प्रश्न कहाँ से</div>
            <div className="mt-2 grid gap-1.5 text-sm">
              {([
                ["all", "सभी प्रश्न"],
                ["unseen", "पहले न देखे गए"],
                ["mistakes", `केवल मेरी पिछली गलतियाँ (${mistakes})`],
                ...(pyqCount ? ([["pyq", `केवल पिछले वर्षों के असली प्रश्न (${pyqCount})`]] as [Source, string][]) : []),
              ] as [Source, string][]).map(([v, l]) => (
                <label key={v} className="flex items-center gap-2">
                  <input type="radio" name="src" checked={source === v} onChange={() => setSource(v)} className="accent-[var(--primary)]" />
                  {l}
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-semibold" htmlFor="count">प्रश्नों की संख्या: {count}</label>
            <input id="count" type="range" min={5} max={150} step={5} value={count} onChange={(e) => setCount(Number(e.target.value))} className="mt-2 w-full accent-[var(--primary)]" />
            <p className="text-xs text-muted">चयन में {available} प्रश्न उपलब्ध{source === "mistakes" ? " (गलतियों के फ़िल्टर से पहले)" : ""}</p>
          </div>
          <div className="space-y-2 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={timed} onChange={(e) => setTimed(e.target.checked)} className="accent-[var(--primary)]" />
              समयबद्ध
            </label>
            {timed && (
              <label className="flex items-center gap-2 pl-6">
                <input
                  type="number"
                  min={1}
                  max={300}
                  value={minutes ?? count}
                  onChange={(e) => setMinutes(Math.max(1, Number(e.target.value) || 1))}
                  className="w-20 rounded-lg border border-line bg-surface px-2 py-1"
                />
                मिनट <span className="text-xs text-muted">(सामान्यतः 1 मिनट/प्रश्न)</span>
              </label>
            )}
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={negative} onChange={(e) => setNegative(e.target.checked)} className="accent-[var(--primary)]" />
              ऋणात्मक अंकन
            </label>
            <label className="flex items-start gap-2">
              <input type="checkbox" checked={advanced} onChange={(e) => setAdvanced(e.target.checked)} className="mt-1 accent-[var(--primary)]" />
              <span>
                कथन/सुमेलन/कथन-कारण प्रकार के प्रश्न भी शामिल करें
                <span className="block text-xs text-muted">असली 2021 प्रश्नपत्र में ऐसे प्रश्न नहीं थे, इसलिए मॉक टेस्ट इन्हें नहीं लेते।</span>
              </span>
            </label>
          </div>
          <button className="btn btn-primary w-full" onClick={go} disabled={busy || available === 0 || (source === "mistakes" && mistakes === 0)}>
            {busy ? "तैयार हो रहा है…" : "कस्टम टेस्ट शुरू करें"}
          </button>
          {source === "mistakes" && mistakes === 0 && <p className="text-xs text-muted">अभी कोई गलती दर्ज नहीं है। पहले कोई टेस्ट दें।</p>}
          {err && <p className="text-sm text-bad">{err}</p>}
        </div>
      </aside>
    </div>
  );
}
