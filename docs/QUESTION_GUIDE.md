# Question writing guide: UP TGT / PGT संस्कृत mock-test bank

Target exams: **UP TGT संस्कृत (subject code 02)** and **UP PGT/प्रवक्ता संस्कृत (subject code 05)**, UPESSC 2026.
Exam dates: PGT 15–16 Dec 2026, TGT 23–24 Dec 2026.
Each paper has 120 MCQs (30 GK + 90 संस्कृत), +3 for a correct answer and −1 for a wrong one, in 2 hours.

The syllabus trees are `data/syllabus/tgt.json` and `data/syllabus/pgt.json`. Every subtopic has a `desc` that sets its scope; read it.
A subtopic id found in both files is **shared**: its questions serve both exams.
Complete examples are in `docs/example-questions.json`. Read them before writing.

## 1. What the real paper looks like (copy this style)

The real UP TGT 2021 Sanskrit booklet is **entirely in Sanskrit**: stems, options and instructions. Options are four short items.
About two-thirds of the questions come from the prescribed texts; the rest are grammar.

Real stems, to imitate (do not reuse these exact questions):

- `कविशब्दस्य तृतीयाविभक्तेः रूपं नास्ति` — रूप, negative
- `'न खलु धीमतां कश्चिदविषयो नाम'; कस्येयमुक्तिः?` — speaker
- `'कामार्ता हि प्रकृतिकृपणाश्चेतनाचेतनेषु' इतीयं सूक्तिर्विद्यते` — source text
- `यत्पूर्वं विधिना ललाटलिखितं तन्मार्जितुं कः क्षमः॥ सूक्तिरियं कस्य ग्रन्थस्य?`
- `किरातार्जुनीये कस्य रसस्य प्रधानता?`
- `सन्धिं करोतु – पितृ + नाम्`
- `पञ्चगङ्गम् इति समस्तपदे कः समासः?`
- `'भू' धातोः लङ्लकारस्य मध्यमपुरुषस्य बहुवचने रूपं भवति`
- `'राजराज' इति शब्दस्य कोऽर्थः?` — word meaning in a text's context
- `'…हितैषिणः' इति पदे विभक्तिवचने स्तः` — case and number of a word in a quoted verse
- `संख्यायाः कृते संस्कृते कः शब्दः प्रयुज्यते?`
- `यस्मिन् श्लोके वस्तुनिर्देशात्मकं मङ्गलाचरणमस्ति`
- `महाकविबाणभट्टकृतकादम्बर्यन्तर्गतः ग्रन्थः`
- `गुणसन्धेरुदाहरणमस्ति`
- `राष्ट्रभक्तिभावनापूर्णं गद्यकाव्यमस्ति`

Mix:
- About **90% direct single-answer one-liners**.
- At most 5% each of statement, match, assertion-reason or chronology formats, and only where they fit naturally.
- Difficulty: about 40% easy (1), 45% medium (2), 15% hard (3). "Hard" means a less famous verse or a finer grammar point, never trick wording.

## 2. Language rules

- `quote`, `question` and `options`: **Sanskrit in Devanagari only**. No Latin letters. Avoid Western digits, except reference numbers such as `4/18` or `1.154`.
- `solution`: **Hindi** (Devanagari), plain and short. Sanskrit words stay in Sanskrit.
- Use correct Unicode: visarga `ः` (not colon `:`), avagraha `ऽ`, danda `।`, double danda `॥`, halant `्`, anusvara `ं` vs chandrabindu `ँ`, `ॡ` and `ॠ` where needed.
- Quote marks: use straight `'…'` around quoted words inside the stem.

## 3. File format

A question file is a JSON **array** saved as `data/questions/sanskrit/<your-prefix-lowercase>-<n>.json`, e.g. `data/questions/sanskrit/ka-1.json`.
Keep each file to **40 questions or fewer**.

```jsonc
{
  "id": "SKT-KA-0001",            // SKT-<YOUR PREFIX>-<4 digits>. Never reuse an id.
  "subtopic": "shakuntalam-4",     // must exist in data/syllabus/tgt.json or pgt.json
  "type": "speaker",               // see section 4
  "difficulty": 1,                 // 1 easy, 2 medium, 3 hard
  "quote": "अर्थो हि कन्या परकीय एव",   // OPTIONAL: the verse or line the question is about (\n between lines). Shown in a verse box.
  "question": "इयम् उक्तिः कस्य?",   // the stem, without the quote
  "options": ["कण्वस्य", "शार्ङ्गरवस्य", "गौतम्याः", "अनसूयायाः"],
  "answer": 0,                     // 0-based index of the correct option
  "textRef": { "text": "abhijnanashakuntalam", "part": "4" },   // OPTIONAL: text id + अङ्क/सर्ग, and "verse" only if you are CERTAIN of the number
  "form": { "kind": "dhatu", "dhatu": "गम्", "lakara": "लृट्", "purusha": "प्रथम", "vachana": "बहु" }, // REQUIRED for रूप questions (section 6)
  "solution": {
    "concept": "हिन्दी में 1–3 वाक्य: उत्तर किस तथ्य/नियम/प्रसंग से तय होता है।",
    "optionNotes": ["सही: …", "…", "…", "…"],   // exactly 4, one per option. The correct one starts with "सही:". Say WHY each wrong one is wrong.
    "trap": "छात्र प्रायः कौन-सी भूल करते हैं (optional but valuable)",
    "anvaya": "अन्वय (optional, for verse questions)",
    "arth": "हिन्दी अर्थ (optional, for verse questions)"
  }
}
```

Text ids for `textRef.text`:

| id | text |
|---|---|
| `kadambari` | कादम्बरी |
| `shivarajavijaya` | शिवराजविजयम् |
| `kiratarjuniya` | किरातार्जुनीयम् |
| `raghuvamsha` | रघुवंशम् |
| `hitopadesha` | हितोपदेश |
| `abhijnanashakuntalam` | अभिज्ञानशाकुन्तलम् |
| `uttararamacharita` | उत्तररामचरितम् |
| `sahityadarpana` | साहित्यदर्पण |
| `nalachampu` | नलचम्पू |
| `shishupalavadha` | शिशुपालवधम् |
| `meghaduta` | मेघदूतम् |
| `nitishataka` | नीतिशतकम् |
| `mrichchhakatika` | मृच्छकटिकम् |
| `pratimanataka` | प्रतिमानाटकम् |
| `rigveda` | ऋग्वेद |
| `yajurveda` | यजुर्वेद |
| `kathopanishad` | कठोपनिषद् |
| `gita` | गीता |
| `sankhyakarika` | सांख्यकारिका |
| `vedantasara` | वेदान्तसार |
| `tarkasangraha` | तर्कसंग्रह |
| `kavyaprakasha` | काव्यप्रकाश |
| `dhvanyaloka` | ध्वन्यालोक |
| `dasharupaka` | दशरूपक |
| `laghusiddhantakaumudi` | लघुसिद्धान्तकौमुदी |

## 4. Question types (`type`)

| Area | type | Meaning |
|---|---|---|
| Texts | `sukti-source` | Which text a line or verse is from (`इतीयं सूक्तिर्विद्यते`, `कस्य ग्रन्थस्य`) |
| | `speaker` | Who says it (`कस्येयमुक्तिः`), or to whom |
| | `shabdartha` | Meaning of a word in its context (`कोऽर्थः`) |
| | `verse-ref` | Exact location (act/canto + verse). Needs `textRef` with the verse. Only for famous verses whose number you know for sure. |
| | `character` | Characters, relationships, qualities (`नायकः कीदृशः`) |
| | `context` | What happens, where, why, in what order (प्रसंग) |
| | `vibhakti-in-text` | Grammar of a word inside a quoted line (`विभक्तिवचने`, `कर्तृपदं किम्`) |
| | `author-work` | Author ↔ work, author facts, patron, period |
| | `genre` | Genre or form (गद्यकाव्य, चम्पू, प्रकरण, महाकाव्य) |
| | `rasa-chhanda` | Chief rasa, metre of a text or verse |
| Grammar | `sandhi` | Join, split or name a sandhi |
| | `samasa` | Identify a समास, give the विग्रह, or form the compound |
| | `karaka` | Case usage |
| | `pratyahara` | Letters in a प्रत्याहार, the माहेश्वर सूत्र |
| | `shabdarupa`, `sarvanama`, `dhaturupa`, `lakara` | Forms (section 6) |
| | `sankhya` | Number words |
| | `vachya` | Voice change |
| | `ashuddhi` | Find or fix the error |
| | `pratyaya` | कृत्, तद्धित and स्त्री प्रत्यय |
| | `sutra` | Which सूत्र applies, what a सूत्र does |
| Poetics | `alankara`, `kavya-lakshana`, `shabdavritti`, `dasharupaka`, `paribhasha` | Self-explanatory |
| Vedic / philosophy | `sukta` (ऋषि/देवता/छन्द/मन्त्र of a sūkta), `vedic-history`, `darshana` | |
| Other | `linguistics`, `pedagogy`, `factual`, `concept` | |
| Multi-part formats | `statement`, `match`, `assertion-reason`, `chronology` | Max ~5% |

## 5. Correctness rules (most important)

1. **A wrong key is worse than a missing question.** Solve every question yourself before you write it.
   If you are not fully sure of a fact, a quotation's exact wording, its speaker or its location, **leave the question out**.
2. **Quotations must be verbatim.**
   - Quote only lines you know word for word: the famous verses and सूक्तियाँ of each text.
   - A short exact pāda is better than a long verse with a slip.
   - Don't "reconstruct" a verse from memory.
   - Every quote will be machine-checked against the text.
3. **Verse numbers differ between editions.**
   - Use a verse number (in the question or in `textRef.verse`) only where every common edition agrees.
   - Otherwise ask about the act or canto (`चतुर्थाङ्के`), not the number.
4. **Exactly one defensible answer.**
   - Distractors must be plausible: the same work's other characters, other texts by the same author, the neighbouring रूप, a near-miss sandhi.
   - Each must be clearly wrong to an expert.
   - No "सर्वे"/"न कोऽपि" options unless the design truly needs them.
5. **Spread the answer positions** across A/B/C/D roughly evenly, per file.
6. **Original questions.** Don't copy coaching-site questions or the real previous-year questions listed above. Famous verses are fair game; ask about them from your own angle.
7. **No duplicates.** Don't ask the same fact twice, even reworded. Vary the angle: source → speaker → meaning → grammar of a word in it → context.
8. **Scope.** Stay inside each subtopic's `desc`.
   - TGT texts are limited to the prescribed act or canto. For example, `shakuntalam-4` = Act 4 only; Acts 1–3 belong to `shakuntalam-1-3`.
   - An author subtopic (`*-parichay`) covers the author's life and works.

## 6. रूप questions: the `form` field (machine-checked)

Every question whose answer is a noun, pronoun or verb form from the syllabus lists must carry `form`. The validator compares it with verified tables (`data/tables/`).

- **Asking for a form:** `"form": { "kind": "dhatu", "dhatu": "भू", "lakara": "लङ्", "purusha": "मध्यम", "vachana": "बहु" }`. The marked option must be exactly that form.
- **Nouns and pronouns:** `"form": { "kind": "shabda", "shabda": "कवि", "vibhakti": "तृतीया", "vachana": "बहु" }`.
  - vibhakti: प्रथमा, द्वितीया, तृतीया, चतुर्थी, पञ्चमी, षष्ठी, सप्तमी, सम्बोधन
  - vachana: एक, द्वि, बहु
  - purusha: प्रथम, मध्यम, उत्तम
  - lakara: लट्, लोट्, लृट्, लङ्, विधिलिङ्
- **"रूपं नास्ति":** add `"negate": true` and give only the fields the question fixes. Example: `{ "kind": "shabda", "shabda": "कवि", "vibhakti": "तृतीया", "negate": true }`. The three wrong options must then be real forms of कवि in तृतीया, and the marked one must not be.
- **Identifying a given form** ("'गमिष्यन्ति' किस लकार का रूप?"): add `"identify": true` and the full spec of the quoted form. The form must appear in the question.
- **Word lists:**
  - धातु: भू, गम्, पठ्, पा, लभ्, हन्, दुह्, दा, भी, दिव्, जनि, तुद्, रुध्, प्रच्छ्, ब्रू, चुर्
  - शब्द: राम, फल, रमा, कवि, हरि, मति, वारि, गुरु, साधु, धेनु, मधु, पितृ, मातृ, दातृ, भ्रातृ, स्वसृ, कर्तृ
  - सर्वनाम (give the linga in the shabda key as `सर्व-पुं`, `सर्व-स्त्री`, `सर्व-नपुं`, and likewise `यत्-…`, `किम्-…`, `इदम्-…`): सर्व, यत्, किम्, इदम्; युष्मद् and अस्मद् have no linga suffix
  - For a word outside these lists, omit `form`.
- Use the standard textbook forms (as in Saxena's *संस्कृत व्याकरण प्रवेशिका*): लभ्, जनि are आत्मनेपदी; दा in लट् is ददाति; पा in लट् is पिबति; and so on.

## 7. Workflow

1. Read your assigned subtopics' `desc` in `data/syllabus/*.json`, this guide, and `docs/example-questions.json`.
2. Write the requested number of questions per subtopic, in files of 40 or fewer, using only your ID prefix.
3. Run `node scripts/validate.mjs <each of your files>` from the project root (`c:\Users\Microsoft\Desktop\sans`). Fix **every ERROR**. Fix WARNs too unless there is a good reason.
4. Re-read every answer key one final time. Delete any question you are not sure about.
5. Report: files written, questions per subtopic, anything you were unsure about and left out.

## 8. Round 2 rules (TGT top-up, added 2026-12-01)

1. **Read what already exists in your subtopics first.** Search `data/questions/` for each subtopic id, including `data/questions/pyq/tgt-2021.json` (the real 2021 paper). Never re-ask a fact, quotation or form that is already there, even reworded. Find new lines, new words, new characters and new angles.
2. **Copy the real paper's style.** Read the 2021 paper's questions in your subtopics: short Sanskrit stems, a quoted line followed by "कस्येयमुक्तिः?" or "इतीयं सूक्तिर्विद्यते", "…इति पदे विभक्तिवचने", "…इत्यस्य कोऽर्थः?", "सन्धिं करोतु", "…कः समासः?". About two-thirds of each text's questions should be quote-based (source, speaker, word meaning, grammar of a word in the line).
3. **Verify quotations against an online e-text when you can** (sa.wikisource.org, sanskritdocuments.org, GRETIL, archive.org). Prefer lines you have seen in such a text. In your final report, say which texts you checked against.
4. **Use your new ID prefix** and file names `<prefix-lowercase>-<n>.json` (≤40 questions each). Round-1 prefixes (KA KB KC GA GB GC VA LA LB LC SA SB DA BA PA) and EX, P21 are taken.
5. Run `node scripts/validate.mjs <your files>` after each file. The validator now also flags near-duplicates across the whole bank. Fix every ERROR.
