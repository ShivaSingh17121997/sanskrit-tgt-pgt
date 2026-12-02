const fs = require("fs");
let f = "src/app/test/[testId]/page.tsx", s = fs.readFileSync(f, "utf8");
const a = s.indexOf("  const description ="), b = s.indexOf("  return {\n    title: { absolute: title },");
s = s.slice(0, a) + "  const description =\n    test.mode === \"pyq\"\n      ? `${test.title}: ${n} असली प्रश्न (${parts}), ${test.durationMin} मिनट, बोर्ड की आधिकारिक अंतिम उत्तरमाला से जाँच और हर प्रश्न का हिन्दी में हल।`\n      : `मुफ़्त UP TGT/PGT संस्कृत ऑनलाइन टेस्ट: ${n} प्रश्न (${parts}), ${test.durationMin} मिनट, UPESSC जैसा +3/−1 अंकन, तुरंत परिणाम और हिन्दी में हल।`;\n" + s.slice(b);
s = s.replace('if (!test) return { title: "Test not found", robots: { index: false } };', 'if (!test) return { title: "टेस्ट नहीं मिला", robots: { index: false } };');
fs.writeFileSync(f, s);
console.log("ok");
