#!/usr/bin/env node
// Writes sources/text/ncert/INDEX.md: each downloaded NCERT book with its chapters (file → first heading).
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./bank.mjs";

const BOOKS = {
  iess1: "Class 9 Geography — Contemporary India I",
  iess2: "Class 9 Economics",
  iesc1: "Class 9 Science",
  jess1: "Class 10 Geography — Contemporary India II",
  jess3: "Class 10 History — India and the Contemporary World II",
  jesc1: "Class 10 Science",
  hesc1: "Class 8 Science",
  hess2: "Class 8 History — Our Pasts III",
  kebo1: "Class 11 Biology",
  lebo1: "Class 12 Biology",
  keec1: "Class 11 Economics — Indian Economic Development",
  leec1: "Class 12 Economics — Introductory Macroeconomics",
  leec2: "Class 12 Economics — Introductory Microeconomics",
  kegy1: "Class 11 Geography — India: Physical Environment",
  kegy2: "Class 11 Geography — Fundamentals of Physical Geography",
  keps1: "Class 11 Political Science — Political Theory",
  keps2: "Class 11 Political Science — Indian Constitution at Work",
  lehs1: "Class 12 History — Themes in Indian History I",
  lehs2: "Class 12 History — Themes in Indian History II",
  lehs3: "Class 12 History — Themes in Indian History III",
  kefa1: "Class 11 Fine Arts — An Introduction to Indian Art I",
};
const DIR = path.join(ROOT, "sources", "text", "ncert");
const lines = ["# NCERT text index", "", "Book folders under sources/text/ncert/<code>/; one .txt per chapter (archived copies, edition may predate 2023 rationalisation, so cite chapters by TITLE).", ""];
for (const code of fs.readdirSync(DIR).filter((d) => fs.statSync(path.join(DIR, d)).isDirectory()).sort()) {
  lines.push(`## ${code} — ${BOOKS[code] ?? "?"}`);
  for (const f of fs.readdirSync(path.join(DIR, code)).sort()) {
    const text = fs.readFileSync(path.join(DIR, code, f), "utf8");
    const head = text.split(/\n/).map((l) => l.trim()).filter((l) => l.length > 3 && !/^\d+$/.test(l)).slice(0, 2).join(" / ").replace(/\s+/g, " ").slice(0, 110);
    lines.push(`- ${code}/${f}: ${head}`);
  }
  lines.push("");
}
fs.writeFileSync(path.join(DIR, "INDEX.md"), lines.join("\n"));
console.log(`index: ${lines.filter((l) => l.startsWith("- ")).length} chapters in ${lines.filter((l) => l.startsWith("## ")).length} books`);
