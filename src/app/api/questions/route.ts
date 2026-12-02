import { NextResponse } from "next/server";
import { getAllQuestions, getVerification } from "@/lib/bank.server";

export const dynamic = "force-dynamic";

/** POST { ids: string[] } -> full questions (with answers + solutions), in the same order. Used after submit. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { ids?: unknown } | null;
  if (!body || !Array.isArray(body.ids) || body.ids.length > 1000) {
    return NextResponse.json({ error: "ids must be an array of at most 1000 ids" }, { status: 400 });
  }
  const questions = getAllQuestions();
  const ver = getVerification();
  const out = body.ids.flatMap((id) => {
    const q = typeof id === "string" ? questions.get(id) : undefined;
    if (!q) return [];
    const check = ver[q.id]?.status ?? (q.pyq ? "official-key" : undefined);
    return [{ ...q, check }];
  });
  return NextResponse.json({ questions: out });
}
