"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { launchGenerated } from "@/lib/launch";
import type { ExamId } from "@/lib/types";

export default function RandomButton({ exam, kind, label, className = "btn" }: { exam: ExamId; kind: "random-full" | "random-short"; label: string; className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  return (
    <span className="inline-flex flex-col">
      <button
        className={className}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setErr(null);
          try {
            router.push(await launchGenerated({ exam, kind }));
          } catch (e) {
            setErr((e as Error).message);
            setBusy(false);
          }
        }}
      >
        {busy ? "बन रहा है…" : label}
      </button>
      {err && <span className="mt-1 text-xs text-bad">{err}</span>}
    </span>
  );
}
