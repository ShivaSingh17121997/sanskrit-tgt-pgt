"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { ExamId } from "@/lib/types";

const examLinks = (e: ExamId) => [
  { href: `/${e}`, label: "डैशबोर्ड", exact: true },
  { href: `/${e}/mock/full`, label: "फुल मॉक" },
  { href: `/${e}/mock/short`, label: "शॉर्ट टेस्ट" },
  { href: `/${e}/texts`, label: "ग्रन्थवार" },
  { href: `/${e}/topic-tests`, label: "टॉपिक टेस्ट" },
  { href: `/${e}/pyq`, label: "पिछले प्रश्नपत्र" },
  { href: `/${e}/custom`, label: "कस्टम" },
  { href: `/${e}/syllabus`, label: "पाठ्यक्रम" },
];
const COMMON = [
  { href: "/drills/rupa", label: "रूप अभ्यास" },
  { href: "/history", label: "इतिहास" },
  { href: "/settings", label: "सेटिंग्स" },
];

export default function Nav() {
  const path = usePathname();
  const seg = path.split("/")[1];
  const fromPath = seg === "tgt" || seg === "pgt" ? (seg as ExamId) : null;
  const [lastExam, setLastExam] = useState<ExamId | null>(null);
  useEffect(() => {
    if (fromPath) localStorage.setItem("skt:exam", fromPath);
    else {
      const v = localStorage.getItem("skt:exam");
      setLastExam(v === "tgt" || v === "pgt" ? v : null);
    }
  }, [fromPath]);
  if (path.startsWith("/test/") || path.startsWith("/practice")) return null; // distraction-free exam screen
  const exam = fromPath ?? lastExam;
  const links = [...(exam ? examLinks(exam) : [{ href: "/", label: "होम", exact: true }]), ...COMMON];

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-bold">
          <span className="skt grid h-8 w-8 place-items-center rounded-lg bg-primary text-base text-primary-ink">सं</span>
          <span className="hidden md:inline">संस्कृत TGT–PGT</span>
        </Link>
        <div className="flex shrink-0 overflow-hidden rounded-lg border border-line text-xs font-semibold">
          {(["tgt", "pgt"] as const).map((e) => (
            <Link
              key={e}
              href={fromPath ? path.replace(/^\/(tgt|pgt)/, `/${e}`) : `/${e}`}
              className={`px-2.5 py-1.5 ${exam === e ? "bg-primary text-primary-ink" : "text-muted hover:bg-surface-2"}`}
            >
              {e.toUpperCase()}
            </Link>
          ))}
        </div>
        <nav className="-mx-1 flex flex-1 gap-1 overflow-x-auto text-sm">
          {links.map((l) => {
            const active = "exact" in l && l.exact ? path === l.href : path.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`shrink-0 rounded-lg px-2.5 py-1.5 font-medium ${active ? "bg-primary-soft text-primary" : "text-muted hover:bg-surface-2 hover:text-ink"}`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
