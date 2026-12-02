import type { Metadata } from "next";
import TopicTestList from "@/components/TopicTestList";
import { isExam } from "@/lib/bank.server";
import { pageOpenGraph } from "@/lib/site";
import { EXAM_INFO, type ExamId } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ exam: string }> }): Promise<Metadata> {
  const { exam } = await params;
  if (!isExam(exam)) return {};
  const title = `${EXAM_INFO[exam].name} टॉपिक-वार टेस्ट – व्याकरण, साहित्य, काव्यशास्त्र`;
  const description = `${EXAM_INFO[exam].name} के हर खण्ड और उप-विषय के अलग टेस्ट: सन्धि, समास, कारक, रूप, ग्रन्थ, काव्यशास्त्र और सामान्य ज्ञान। 1 मिनट प्रति प्रश्न, हिन्दी में हल।`;
  return { title: { absolute: title }, description, alternates: { canonical: `/${exam}/topic-tests` }, openGraph: pageOpenGraph(title, description, `/${exam}/topic-tests`) };
}

export default async function TopicTests({ params }: { params: Promise<{ exam: string }> }) {
  const exam = (await params).exam as ExamId;
  return (
    <div>
      <h1 className="text-2xl font-bold">{EXAM_INFO[exam].name}: टॉपिक-वार टेस्ट</h1>
      <p className="mt-1 text-muted">इकाई (खण्ड) टेस्ट पूरे खण्ड से 25 तक प्रश्न लेते हैं; टॉपिक टेस्ट एक विषय पर 20 तक। समय 1 मिनट प्रति प्रश्न, अंकन +3 / −1।</p>
      <TopicTestList exam={exam} />
    </div>
  );
}
