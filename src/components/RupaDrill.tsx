"use client";
import { useCallback, useEffect, useMemo, useState } from "react";

export interface Tables {
  dhatu: Record<string, { pada: string } & Record<string, string[][]>>;
  shabda: Record<string, { linga: string; forms: string[][] }>;
}
const LAKARA = ["लट्", "लोट्", "लृट्", "लङ्", "विधिलिङ्"];
const PURUSHA = ["प्रथम", "मध्यम", "उत्तम"];
const VACHANA = ["एकवचन", "द्विवचन", "बहुवचन"];
const VIBHAKTI = ["प्रथमा", "द्वितीया", "तृतीया", "चतुर्थी", "पञ्चमी", "षष्ठी", "सप्तमी", "सम्बोधन"];
const L = ["A", "B", "C", "D"];

type Kind = "dhatu" | "shabda";
interface Item { prompt: string; options: string[]; answer: number; all: string }

const alts = (c: string) => c.split("/").filter(Boolean);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const shuffle = <T,>(a: T[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** One question: name a cell, offer its form + 3 forms from other cells of the same word (never another valid form of the asked cell). */
function makeItem(t: Tables, kind: Kind, only: string): Item | null {
  for (let tries = 0; tries < 50; tries++) {
    if (kind === "dhatu") {
      const d = only || pick(Object.keys(t.dhatu));
      const l = pick(LAKARA), p = Math.floor(Math.random() * 3), v = Math.floor(Math.random() * 3);
      const cell = t.dhatu[d][l]?.[p]?.[v];
      if (!cell) continue;
      const ok = new Set(alts(cell));
      const pool = new Set<string>();
      for (const ll of LAKARA) t.dhatu[d][ll]?.forEach((row) => row.forEach((c) => alts(c).forEach((f) => !ok.has(f) && pool.add(f))));
      const wrong = shuffle([...pool]).slice(0, 3);
      if (wrong.length < 3) continue;
      const right = alts(cell)[0];
      const options = shuffle([right, ...wrong]);
      return { prompt: `'${d}' धातु · ${l} · ${PURUSHA[p]} पुरुष · ${VACHANA[v]}`, options, answer: options.indexOf(right), all: cell.replace(/\//g, " / ") };
    } else {
      const w = only || pick(Object.keys(t.shabda));
      const b = Math.floor(Math.random() * 8), v = Math.floor(Math.random() * 3);
      const cell = t.shabda[w].forms[b]?.[v];
      if (!cell) continue;
      const ok = new Set(alts(cell));
      const pool = new Set<string>();
      t.shabda[w].forms.forEach((row) => row.forEach((c) => alts(c).forEach((f) => !ok.has(f) && pool.add(f))));
      const wrong = shuffle([...pool]).slice(0, 3);
      if (wrong.length < 3) continue;
      const right = alts(cell)[0];
      const options = shuffle([right, ...wrong]);
      const name = w.replace(/-(पुं|स्त्री|नपुं)$/, (_, g) => ` (${g === "पुं" ? "पुंलिङ्ग" : g === "स्त्री" ? "स्त्रीलिङ्ग" : "नपुंसकलिङ्ग"})`);
      return { prompt: `'${name}' · ${VIBHAKTI[b]} विभक्ति · ${VACHANA[v]}`, options, answer: options.indexOf(right), all: cell.replace(/\//g, " / ") };
    }
  }
  return null;
}

export default function RupaDrill({ tables }: { tables: Tables }) {
  const [kind, setKind] = useState<Kind>("dhatu");
  const [only, setOnly] = useState("");
  const [item, setItem] = useState<Item | null>(null);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0, streak: 0 });
  const [view, setView] = useState<"drill" | "table">("drill");

  const next = useCallback(() => {
    setItem(makeItem(tables, kind, only));
    setChosen(null);
  }, [tables, kind, only]);
  useEffect(() => next(), [next]);

  const choose = (i: number) => {
    if (chosen !== null || !item) return;
    setChosen(i);
    const ok = i === item.answer;
    setScore((s) => ({ right: s.right + (ok ? 1 : 0), total: s.total + 1, streak: ok ? s.streak + 1 : 0 }));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (view !== "drill") return;
      const k = e.key.toLowerCase();
      const i = ["1", "2", "3", "4"].indexOf(k) >= 0 ? Number(k) - 1 : ["a", "b", "c", "d"].indexOf(k);
      if (i >= 0 && chosen === null) choose(i);
      else if ((e.key === "Enter" || e.key === " ") && chosen !== null) { e.preventDefault(); next(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const words = useMemo(() => Object.keys(kind === "dhatu" ? tables.dhatu : tables.shabda), [kind, tables]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">रूप अभ्यास</h1>
        <p className="mt-1 text-muted">
          TGT पाठ्यक्रम (बाबूराम सक्सेना, संस्कृत व्याकरण प्रवेशिका) के 16 धातु × 5 लकार और 31 शब्द/सर्वनाम। रूप दो स्वतंत्र रूप से बनी तालिकाओं से मिलाए गए हैं (1,417 रूप समान, कोई विरोध नहीं)।
          जहाँ दो रूप शुद्ध हैं (जैसे मत्यै/मतये), दोनों दिखाए जाते हैं।
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(["dhatu", "shabda"] as Kind[]).map((k) => (
          <button key={k} onClick={() => { setKind(k); setOnly(""); }} className={`btn ${kind === k ? "btn-primary" : ""}`}>
            {k === "dhatu" ? "धातुरूप" : "शब्दरूप / सर्वनाम"}
          </button>
        ))}
        <select value={only} onChange={(e) => setOnly(e.target.value)} className="rounded-lg border border-line bg-surface px-3 py-2 text-sm">
          <option value="">सभी {kind === "dhatu" ? "धातु" : "शब्द"} (मिश्रित)</option>
          {words.map((w) => (
            <option key={w} value={w}>{w}</option>
          ))}
        </select>
        <span className="flex-1" />
        <button className="btn" onClick={() => setView(view === "drill" ? "table" : "drill")}>{view === "drill" ? "पूरी तालिका देखें" : "अभ्यास पर लौटें"}</button>
      </div>

      {view === "drill" ? (
        <div className="card mx-auto max-w-xl p-6">
          <div className="flex justify-between text-sm text-muted">
            <span>सही {score.right}/{score.total}</span>
            <span>लगातार सही: {score.streak}</span>
          </div>
          {item ? (
            <>
              <p className="skt mt-4 text-center text-xl">{item.prompt}</p>
              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {item.options.map((o, i) => {
                  const state =
                    chosen === null ? "border-line hover:border-muted" : i === item.answer ? "border-good bg-good-bg text-good" : i === chosen ? "border-bad bg-bad-bg text-bad" : "border-line opacity-60";
                  return (
                    <button key={i} onClick={() => choose(i)} className={`skt flex items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-lg transition ${state}`}>
                      <span className="text-xs font-bold text-muted">{L[i]}</span>
                      {o}
                    </button>
                  );
                })}
              </div>
              {chosen !== null && (
                <div className="mt-4 text-center">
                  <p className={chosen === item.answer ? "text-good" : "text-bad"}>
                    {chosen === item.answer ? "सही!" : "गलत।"} शुद्ध रूप: <b className="skt">{item.all}</b>
                  </p>
                  <button className="btn btn-primary mt-3" onClick={next} autoFocus>अगला (Enter) →</button>
                </div>
              )}
            </>
          ) : (
            <p className="mt-4 text-muted">प्रश्न नहीं बन सका।</p>
          )}
        </div>
      ) : (
        <TableView tables={tables} kind={kind} word={only || words[0]} onWord={setOnly} words={words} />
      )}
    </div>
  );
}

function TableView({ tables, kind, word, words, onWord }: { tables: Tables; kind: Kind; word: string; words: string[]; onWord: (w: string) => void }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {words.map((w) => (
          <button key={w} onClick={() => onWord(w)} className={`skt rounded-lg border px-2.5 py-1 text-sm ${w === word ? "border-primary bg-primary-soft text-primary" : "border-line"}`}>{w}</button>
        ))}
      </div>
      {kind === "dhatu" ? (
        <div className="grid gap-4 md:grid-cols-2">
          <p className="text-sm text-muted md:col-span-2">पद: {tables.dhatu[word].pada === "A" ? "आत्मनेपद" : "परस्मैपद"}</p>
          {LAKARA.map((l) => (
            <div key={l} className="card overflow-x-auto p-3">
              <h3 className="mb-2 font-semibold">{l}</h3>
              <table className="skt w-full text-sm">
                <thead className="text-xs text-muted"><tr><th className="text-left">पुरुष</th>{VACHANA.map((v) => <th key={v} className="text-left">{v}</th>)}</tr></thead>
                <tbody>
                  {tables.dhatu[word][l].map((row, p) => (
                    <tr key={p} className="border-t border-line"><td className="py-1 pr-2 text-muted">{PURUSHA[p]}</td>{row.map((c, v) => <td key={v} className="py-1 pr-2">{c.replace(/\//g, " / ")}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      ) : (
        <div className="card overflow-x-auto p-3">
          <table className="skt w-full text-sm">
            <thead className="text-xs text-muted"><tr><th className="text-left">विभक्ति</th>{VACHANA.map((v) => <th key={v} className="text-left">{v}</th>)}</tr></thead>
            <tbody>
              {tables.shabda[word].forms.map((row, b) => (
                <tr key={b} className="border-t border-line"><td className="py-1.5 pr-2 text-muted">{VIBHAKTI[b]}</td>{row.map((c, v) => <td key={v} className="py-1.5 pr-2">{c ? c.replace(/\//g, " / ") : "—"}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
