#!/usr/bin/env node
// Downloads NCERT chapter PDFs from the Internet Archive (Wayback Machine) into sources/ncert/.
// ncert.nic.in refuses scripted downloads, but the archive keeps copies of the same files.
// Picks the most recent archived copy of each chapter. Usage: node scripts/fetch-ncert-archive.mjs iess1 jess1 ...
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./bank.mjs";

const OUT = path.join(ROOT, "sources", "ncert");
fs.mkdirSync(OUT, { recursive: true });
const PATHS = ["ncert.nic.in/textbook/pdf/", "www.ncert.nic.in/textbook/pdf/", "ncert.nic.in/ncerts/l/"];
const books = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url, tries = 4) {
  for (let i = 1; i <= tries; i++) {
    try {
      const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(180_000) });
      if (res.ok) return res;
      if (res.status === 404) return null;
    } catch {}
    await sleep(2000 * i);
  }
  return null;
}

async function latestCaptures(book) {
  const best = new Map(); // file -> {ts, original}
  for (const p of PATHS) {
    const res = await get(`http://web.archive.org/cdx/search/cdx?url=${p}${book}*&output=json&filter=statuscode:200&filter=mimetype:application/pdf`);
    if (!res) continue;
    const rows = (await res.json()).slice(1);
    for (const [, ts, original] of rows) {
      const f = original.split("/").pop().split("?")[0].toLowerCase();
      if (!new RegExp(`^${book}\\d{2}\\.pdf$`).test(f)) continue;
      if (!best.has(f) || ts > best.get(f).ts) best.set(f, { ts, original });
    }
  }
  return best;
}

let ok = 0, failed = [];
for (const book of books) {
  const caps = await latestCaptures(book);
  for (const [file, { ts, original }] of [...caps].sort()) {
    const dest = path.join(OUT, file);
    if (fs.existsSync(dest) && fs.readFileSync(dest).subarray(-1024).toString("latin1").includes("%%EOF")) { ok++; continue; }
    const res = await get(`https://web.archive.org/web/${ts}id_/${original}`);
    const buf = res ? Buffer.from(await res.arrayBuffer()) : null;
    if (buf && buf.subarray(0, 5).toString("latin1") === "%PDF-" && buf.subarray(-2048).toString("latin1").includes("%%EOF")) {
      fs.writeFileSync(dest, buf);
      ok++;
      console.log(`  ${file}  (${ts.slice(0, 4)} copy, ${Math.round(buf.length / 1024)} KB)`);
    } else failed.push(`${file} @${ts}`);
  }
  console.log(`${book}: ${caps.size} chapters found in the archive`);
}
console.log(`\ndone: ${ok} chapter PDFs ready in sources/ncert/; failed: ${failed.length ? failed.join(", ") : "none"}`);
