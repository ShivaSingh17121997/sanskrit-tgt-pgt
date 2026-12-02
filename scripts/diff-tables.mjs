// Compares two independently built form tables cell by cell: same / alternatives differ / CONFLICT.
import fs from "node:fs";
const [A, B] = process.argv.slice(2);
const L = ["लट्", "लोट्", "लृट्", "लङ्", "विधिलिङ्"], P = ["प्र", "म", "उ"], V = ["एक", "द्वि", "बहु"];
const VB = ["प्रथमा", "द्वितीया", "तृतीया", "चतुर्थी", "पञ्चमी", "षष्ठी", "सप्तमी", "सम्बोधन"];
const set = (c) => new Set(String(c ?? "").normalize("NFC").split("/").map((x) => x.trim()).filter(Boolean));
let same = 0; const alt = [], conflict = [];
const cmp = (label, x, y) => {
  const a = set(x), b = set(y);
  if (a.size === b.size && [...a].every((v) => b.has(v))) return same++;
  if ([...a].some((v) => b.has(v))) alt.push(`${label}: A=${[...a].join("/")}  B=${[...b].join("/")}`);
  else conflict.push(`${label}: A=${[...a].join("/") || "∅"}  B=${[...b].join("/") || "∅"}`);
};
for (const f of ["dhaturupa.json", "shabdarupa.json"]) {
  const a = JSON.parse(fs.readFileSync(`${A}/${f}`, "utf8")), b = JSON.parse(fs.readFileSync(`${B}/${f}`, "utf8"));
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (!a[k] || !b[k]) { conflict.push(`${k}: missing in ${a[k] ? "B" : "A"}`); continue; }
    if (f === "dhaturupa.json") {
      if (a[k].pada !== b[k].pada) conflict.push(`${k} pada A=${a[k].pada} B=${b[k].pada}`);
      for (const l of L) for (let p = 0; p < 3; p++) for (let v = 0; v < 3; v++) cmp(`${k} ${l} ${P[p]}-${V[v]}`, a[k][l]?.[p]?.[v], b[k][l]?.[p]?.[v]);
    } else for (let r = 0; r < 8; r++) for (let v = 0; v < 3; v++) cmp(`${k} ${VB[r]}-${V[v]}`, a[k].forms?.[r]?.[v], b[k].forms?.[r]?.[v]);
  }
}
console.log(`same ${same}, alternatives differ ${alt.length}, CONFLICT ${conflict.length}`);
console.log("\n--- CONFLICTS ---\n" + conflict.join("\n"));
console.log("\n--- alternatives ---\n" + alt.join("\n"));
