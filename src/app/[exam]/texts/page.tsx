import type { Metadata } from "next";
import TopicTestList from "@/components/TopicTestList";
import { isExam } from "@/lib/bank.server";
import { pageOpenGraph } from "@/lib/site";
import { EXAM_INFO, type ExamId } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Units that hold prescribed texts, and topics inside them that are not single texts. */
const TEXT_UNITS: Record<ExamId, string[]> = { tgt: ["tgt-k", "tgt-kh"], pgt: ["pgt-vedic", "pgt-laukik", "pgt-sahityashastra", "pgt-darshana"] };
const NOT_A_TEXT = ["kavi-parichay", "sahitya-vidha", "vedic-itihas", "darshana-parichay", "kavya-lakshana", "alankara"];

export async function generateMetadata({ params }: { params: Promise<{ exam: string }> }): Promise<Metadata> {
  const { exam } = await params;
  if (!isExam(exam)) return {};
  const title = `${EXAM_INFO[exam].name} ग्रन्थवार टेस्ट – निर्धारित ग्रन्थों के अङ्क/सर्ग अनुसार`;
  const description = `${EXAM_INFO[exam].name} के हर निर्धारित ग्रन्थ का अलग टेस्ट: सूक्ति-स्रोत, वक्ता (कस्येयमुक्तिः), शब्दार्थ, प्रसंग, पात्र और व्याकरणात्मक टिप्पणी।`;
  return { title: { absolute: title }, description, alternates: { canonical: `/${exam}/texts` }, openGraph: pageOpenGraph(title, description, `/${exam}/texts`) };
}

export default async function TextTests({ params }: { params: Promise<{ exam: string }> }) {
  const exam = (await params).exam as ExamId;
  return (
    <div>
      <h1 className="text-2xl font-bold">{EXAM_INFO[exam].name}: ग्रन्थवार टेस्ट</h1>
      <p className="mt-1 text-muted">
        असली प्रश्नपत्र में लगभग दो-तिहाई प्रश्न निर्धारित ग्रन्थों से आते हैं: कौन-सी सूक्ति किस ग्रन्थ की है, किसकी उक्ति है, किसी पद का अर्थ या विभक्ति। यहाँ हर ग्रन्थ (निर्धारित अङ्क/सर्ग) का
        अलग टेस्ट है।
      </p>
      <TopicTestList exam={exam} showUnitTests={false} onlyTopics={{ units: TEXT_UNITS[exam], exclude: NOT_A_TEXT }} />
    </div>
  );
}
