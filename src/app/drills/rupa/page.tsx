import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import RupaDrill, { type Tables } from "@/components/RupaDrill";
import { pageOpenGraph } from "@/lib/site";

export const dynamic = "force-dynamic";

const TITLE = "संस्कृत शब्दरूप-धातुरूप अभ्यास – UP TGT/PGT पाठ्यक्रम के सभी रूप";
const DESC = "UP TGT संस्कृत पाठ्यक्रम के 16 धातु × 5 लकार और 31 शब्द/सर्वनाम के रूपों का त्वरित अभ्यास, पूरी तालिका के साथ। दो स्वतंत्र रूप से बनी तालिकाओं से जाँचे रूप।";
export const metadata: Metadata = { title: { absolute: TITLE }, description: DESC, alternates: { canonical: "/drills/rupa" }, openGraph: pageOpenGraph(TITLE, DESC, "/drills/rupa") };

export default function RupaPage() {
  const read = (f: string) => {
    const j = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "tables", f), "utf8"));
    delete j._note;
    return j;
  };
  const tables: Tables = { dhatu: read("dhaturupa.json"), shabda: read("shabdarupa.json") };
  return <RupaDrill tables={tables} />;
}
