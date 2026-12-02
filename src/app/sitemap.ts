import type { MetadataRoute } from "next";
import { getBank } from "@/lib/bank.server";
import { PYQ_PAGE, SITE_URL } from "@/lib/site";
import { EXAM_IDS } from "@/lib/types";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (path: string, priority: number, changeFrequency: "daily" | "weekly" | "monthly" = "weekly") => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  });
  const weight: Record<string, number> = { pyq: 0.9, full: 0.8, short: 0.7, sectional: 0.7, unit: 0.5, topic: 0.5 };

  return [
    page("/", 1, "daily"),
    page(PYQ_PAGE, 0.9, "monthly"),
    page("/drills/rupa", 0.6, "monthly"),
    ...EXAM_IDS.flatMap((e) => [
      page(`/${e}`, 0.95, "daily"),
      page(`/${e}/mock/full`, 0.9),
      page(`/${e}/mock/short`, 0.8),
      page(`/${e}/mock/sectional`, 0.7),
      page(`/${e}/texts`, 0.8),
      page(`/${e}/topic-tests`, 0.8),
      page(`/${e}/pyq`, 0.8),
      page(`/${e}/syllabus`, 0.8, "monthly"),
      ...getBank(e).tests.map((t) => page(`/test/${t.id}`, weight[t.mode] ?? 0.4, "monthly")),
    ]),
  ];
}
