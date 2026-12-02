#!/usr/bin/env node
// Turns downloaded source PDFs into searchable text for checking questions.
//   sources/ncert/  <- NCERT "Download complete book" .zip files (or chapter .pdf files)
//   sources/pyq/    <- UP TGT question papers and official answer keys (.pdf)
// Output: sources/text/<folder>/<book-or-file>/<chapter>.txt   (needs pdftotext and unzip on PATH)
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { ROOT } from "./bank.mjs";

const SRC = path.join(ROOT, "sources");
const OUT = path.join(SRC, "text");
let made = 0, skipped = 0;
const problems = [];

function pdfToText(pdf, txt) {
  if (fs.existsSync(txt) && fs.statSync(txt).mtimeMs >= fs.statSync(pdf).mtimeMs) { skipped++; return; }
  fs.mkdirSync(path.dirname(txt), { recursive: true });
  try {
    execFileSync("pdftotext", ["-layout", "-enc", "UTF-8", pdf, txt], { stdio: "pipe" });
    const chars = fs.readFileSync(txt, "utf8").replace(/\s+/g, "").length;
    if (chars < 200) problems.push(`${path.relative(ROOT, pdf)}: almost no text (${chars} chars) — probably a scanned image; needs OCR`);
    made++;
  } catch (e) {
    problems.push(`${path.relative(ROOT, pdf)}: pdftotext failed — ${String(e.stderr || e.message).trim().slice(0, 120)}`);
  }
}

for (const kind of ["ncert", "pyq"]) {
  const dir = path.join(SRC, kind);
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (/\.zip$/i.test(f)) {
      // must be a real zip (NCERT serves an HTML page when blocked)
      const head = fs.readFileSync(p).subarray(0, 2).toString("latin1");
      if (head !== "PK") { problems.push(`${kind}/${f}: not a zip file (the site probably returned a web page) — download it again from the browser`); continue; }
      const book = f.replace(/dd\.zip$|\.zip$/i, "");
      const tmp = path.join(SRC, ".unzipped", kind, book);
      fs.mkdirSync(tmp, { recursive: true });
      execFileSync("unzip", ["-o", "-q", p, "-d", tmp]);
      const pdfs = [];
      (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const q = path.join(d, e.name); e.isDirectory() ? walk(q) : /\.pdf$/i.test(e.name) && pdfs.push(q); } })(tmp);
      for (const pdf of pdfs) pdfToText(pdf, path.join(OUT, kind, book, path.basename(pdf).replace(/\.pdf$/i, ".txt")));
    } else if (/\.pdf$/i.test(f)) {
      const m = kind === "ncert" ? f.match(/^([a-z]{4}\d)\d{2}\.pdf$/i) : null; // chapter file like iess101.pdf
      const book = m ? m[1] : f.replace(/\.pdf$/i, "");
      pdfToText(p, path.join(OUT, kind, book, f.replace(/\.pdf$/i, ".txt")));
    }
  }
}

const books = fs.existsSync(path.join(OUT, "ncert")) ? fs.readdirSync(path.join(OUT, "ncert")) : [];
const pyq = fs.existsSync(path.join(OUT, "pyq")) ? fs.readdirSync(path.join(OUT, "pyq")) : [];
console.log(`extracted ${made} PDF(s), ${skipped} already up to date`);
console.log(`NCERT books ready: ${books.length ? books.sort().join(", ") : "none — put the downloaded .zip files in sources/ncert/"}`);
console.log(`Question papers ready: ${pyq.length ? pyq.join(", ") : "none — put PDFs in sources/pyq/"}`);
for (const p of problems) console.log("PROBLEM " + p);
