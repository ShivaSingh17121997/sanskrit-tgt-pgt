import ResultView from "@/components/ResultView";
import { subtopicLookup } from "@/lib/bank.server";

export const dynamic = "force-dynamic";

export default async function ResultPage({ params }: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await params;
  return <ResultView attemptId={attemptId} subtopics={subtopicLookup()} />;
}
