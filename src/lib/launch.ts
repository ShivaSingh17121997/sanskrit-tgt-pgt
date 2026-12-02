"use client";
import { getQStats, newId, reportedIds, saveSession } from "./storage";
import type { ExamId, SubjectId, TestDef } from "./types";

export interface GenerateOptions {
  exam: ExamId;
  kind: "random-full" | "random-short" | "custom";
  topics?: string[];
  subjects?: SubjectId[];
  count?: number;
  durationMin?: number;
  negative?: boolean;
  source?: "all" | "unseen" | "mistakes" | "pyq";
  /** with source "mistakes": use exactly these ids instead of all past mistakes */
  onlyIds?: string[];
  title?: string;
  excludeAdvanced?: boolean;
}

/** Ask the server for a generated paper, store it as a session, return the URL to open. */
export async function launchGenerated(opts: GenerateOptions): Promise<string> {
  const stats = getQStats();
  const body = {
    ...opts,
    seenIds: Object.keys(stats),
    onlyIds:
      opts.source === "mistakes"
        ? opts.onlyIds ?? Object.entries(stats).filter(([, s]) => s.lastWrong).map(([id]) => id)
        : undefined,
    excludeIds: reportedIds(),
  };
  const res = await fetch("/api/generate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = (await res.json()) as { test?: TestDef; error?: string };
  if (!res.ok || !data.test) throw new Error(data.error ?? `Failed (${res.status})`);
  const sid = newId("s");
  saveSession({ sid, test: data.test, startedAt: Date.now(), elapsedSec: 0, responses: {}, marked: [], visited: [], current: 0, qTime: {} });
  return `/practice?sid=${sid}`;
}
