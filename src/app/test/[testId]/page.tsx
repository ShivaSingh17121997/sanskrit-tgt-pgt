import { notFound } from "next/navigation";
import TestShell from "@/components/TestShell";
import { getTest, toTestQuestions } from "@/lib/bank.server";
import { pageOpenGraph, testSeoTitle } from "@/lib/site";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ testId: string }> }): Promise<Metadata> {
  const { testId } = await params;
  const test = getTest(testId);
  if (!test) return { title: "टेस्ट नहीं मिला", robots: { index: false } };
  const n = test.sections.reduce((a, s) => a + s.questionIds.length, 0);
  const parts = test.sections.map((s) => `${s.questionIds.length} ${s.name}`).join(", ");
  const title = testSeoTitle(test);
  const description =
    test.mode === "pyq"
      ? `${test.title}: ${n} असली प्रश्न (${parts}), ${test.durationMin} मिनट, बोर्ड की आधिकारिक अंतिम उत्तरमाला से जाँच और हर प्रश्न का हिन्दी में हल।`
      : `मुफ़्त UP TGT/PGT संस्कृत ऑनलाइन टेस्ट: ${n} प्रश्न (${parts}), ${test.durationMin} मिनट, UPESSC जैसा +3/−1 अंकन, तुरंत परिणाम और हिन्दी में हल।`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/test/${test.id}` },
    openGraph: pageOpenGraph(title, description, `/test/${test.id}`),
  };
}

export default async function TestPage({ params }: { params: Promise<{ testId: string }> }) {
  const { testId } = await params;
  const test = getTest(testId);
  if (!test) notFound();
  return <TestShell test={test} questions={toTestQuestions(test)} />;
}
