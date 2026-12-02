import { notFound } from "next/navigation";
import { isExam } from "@/lib/bank.server";

export default async function ExamLayout({ children, params }: { children: React.ReactNode; params: Promise<{ exam: string }> }) {
  const { exam } = await params;
  if (!isExam(exam)) notFound();
  return children;
}
