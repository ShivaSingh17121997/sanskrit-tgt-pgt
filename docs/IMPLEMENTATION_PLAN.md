# Sanskrit TGT / PGT mock-test app: implementation plan

Prepared 2026-12-01. Next.js app in `Desktop/sans`, built by reusing the working UP TGT Science app in `Desktop/tgtt`.

---

## 0. The one fact that shapes the timeline

| Exam | Advertisement | Sanskrit posts | Exam date |
|---|---|---|---|
| **UP PGT** (प्रवक्ता) Sanskrit | Advt 06/2026, 15-09-2026 | **264** | **15–16 Dec 2026** |
| **UP TGT** Sanskrit | Advt 07/2026, 23-10-2026 | **1,289** | **23–24 Dec 2026** |

Source: the official adverts, saved in `sources/official/adverts/`.

PGT candidates have **two weeks** and TGT candidates **three**. So the plan ships a usable app within about 5 days. After that it fills out, and the other states come after the UP exams.

---

## 1. Verified facts (research of 2026-12-01)

### 1.1 Exam pattern (official, Advt 06/2026 and 07/2026)

| | TGT Sanskrit | PGT Sanskrit |
|---|---|---|
| Questions | 120 MCQ: **30 GK + 90 Sanskrit** | 120 MCQ: **30 GK + 90 Sanskrit** |
| Marking | +3, **−1** per wrong or multiple answer | +3, −1 |
| Time | 2 hours | 2 hours |
| Total | 360 (written merit only) | 360 written + 40 interview |
| Paper language | Hindi and English, **except language subjects**. The Sanskrit part is in Sanskrit. | Same (PGT wording not found; assumed) |

The **old pattern** (2011–2021 papers, and the Advt 2022 exam held in June 2026) was **125 questions, all Sanskrit, 4 marks each**, with no GK. Previous-year papers must therefore run in their own pattern, not the 2026 one.

### 1.2 What a real paper looks like

I read the 2021 TGT booklet scan (series TG-03/C, in `sources/official/pyq-scans/`).

- **The whole paper is in Sanskrit**: stems, options and instructions (e.g. "कस्येयमुक्तिः?", "इतीयं सूक्तिर्विद्यते", "रूपं नास्ति"). Options are labelled **(A) (B) (C) (D)**.
- Formats seen:
  - Quote a verse or line, then ask **which text**, **who says it**, **verse number** ("अभिज्ञानशाकुन्तले 4/18"), **word meaning in context** or **case and number of a word**.
  - रूप identification, including the negative "…रूपं नास्ति".
  - सन्धिं करोतु.
  - समास identification.
  - संख्या words.
  - Author and work.
  - Genre ("राष्ट्रभक्तिभावनापूर्णं गद्यकाव्यम्").
  - रस of a work.
  - मङ्गलाचरण type.
- **Not seen in the pages read:** match-the-columns, assertion–reason, chronology, multi-statement. Keep these rare (≤5%) until more papers are read.
- **About two-thirds of the questions are text-based** (prescribed books). Grammar is the rest. This is the opposite of what most coaching mock tests stress.
- A real UP PGT sample on Testbook has the same style: Sanskrit stems and Sanskrit options.

### 1.3 Official syllabus (2026, read from the official PDFs)

**TGT Sanskrit, subject code 02** (`syllabus/syl_d91aba5a…pdf`)

- **खण्ड-क, prescribed texts:** शब्दार्थ, सूक्तियाँ, व्याकरणात्मक टिप्पणी, चरित्र-चित्रण and ग्रन्थकर्ता-परिचय, from:
  - कादम्बरी (शुकनासोपदेश)
  - शिवराजविजयम् (प्रथम निःश्वास)
  - किरातार्जुनीयम् (प्रथम सर्ग)
  - रघुवंशम् (द्वितीय सर्ग)
  - हितोपदेश (सम्पूर्ण)
  - अभिज्ञानशाकुन्तलम् (चतुर्थ अङ्क)
  - उत्तररामचरितम् (तृतीय अङ्क)
- **खण्ड-ख:** साहित्यदर्पण (प्रथम परिच्छेद)
- **खण्ड-ग, grammar** (per Baburam Saxena, *संस्कृत व्याकरण प्रवेशिका*):
  - सन्धि, समास, कारक, प्रत्याहार
  - अ/इ/उ/ऋ-कारान्त शब्दरूप in all three genders
  - सर्वनाम: सर्व, यत्, किम्, युष्मद्, इदम्, अस्मद्
  - संख्या 1–100
  - धातु: भू, गम्, पठ्, पा, लभ्, हन्, दुह्, दा, भी, दिव्, जनि, तुद्, रुध्, प्रच्छ्, ब्रू, चुर्
  - लकार: लट्, लोट्, लृट्, लङ्, विधिलिङ्
- **खण्ड-घ:** सुभाषित/सूक्ति, वाच्य-परिवर्तन, अशुद्धि-परिमार्जन, and teaching methods (व्याकरण, अनुवाद, पद्य शिक्षण विधियाँ)

> Changed from the old TGT syllabus: **मेघदूतम् and नीतिशतकम् were dropped**, and रघुवंशम् 2, हितोपदेश and साहित्यदर्पण 1 were added. The 2021 paper still has मेघदूत and नीतिशतक questions. In TGT mode those previous-year questions get an "old syllabus" tag.

**PGT Sanskrit, subject code 05** (`syllabus/syl_e6ea2318…pdf`)

- **क, वैदिक साहित्य:**
  - ऋग्वेद: अग्नि 1.1, विष्णु 1.154, प्रजापति 10.121, इन्द्र 2.12
  - यजुर्वेद: शिवसंकल्प 34(1–6)
  - कठोपनिषद् अध्याय 1 (वल्ली 1–3)
  - वैदिक साहित्य का इतिहास and वेदाङ्ग (शिक्षा, व्याकरण, छन्द)
- **ख, लौकिक साहित्य:**
  - कादम्बरी (कथामुखम्)
  - नलचम्पू (उच्छ्वास 1)
  - किरातार्जुनीयम् 1
  - शिशुपालवधम् 1
  - मेघदूतम् (पूर्वमेघ)
  - नीतिशतकम्
  - अभिज्ञानशाकुन्तलम् (अङ्क 1–4)
  - मृच्छकटिकम् 1
  - प्रतिमानाटकम्
  - उत्तररामचरितम् (अङ्क 1–3)
  - genres: गद्य, पद्य, महाकाव्य, खण्डकाव्य, नाटक
- **ग, साहित्यशास्त्र:**
  - काव्यप्रकाश and साहित्यदर्पण: काव्य-लक्षण, प्रयोजन, शब्दवृत्तियाँ
  - 9 अलंकार: अनुप्रास, यमक, श्लेष, उपमा, रूपक, उत्प्रेक्षा, अतिशयोक्ति, विभावना, विशेषोक्ति
  - ध्वन्यालोक 1
  - दशरूपक: रूपक-भेद, अर्थप्रकृति, अवस्था, सन्धि, नायक-भेद
  - पारिभाषिक: नान्दी, प्रस्तावना, सूत्रधार, प्रवेशक, विष्कम्भक, आकाशभाषित, जनान्तिक, अपवारित, भरतवाक्य
- **घ, दर्शन:**
  - general introduction
  - गीता 2
  - सांख्यकारिका (सत्कार्यवाद, प्रमाण, त्रिगुण, पुरुष, सृष्टि)
  - वेदान्तसार (अनुबन्ध-चतुष्टय, साधन-चतुष्टय, पञ्चीकरण, अज्ञान, शरीर, ब्रह्म)
  - तर्कभाषा/तर्कसंग्रह, up to अनुमान
- **ङ, भाषाविज्ञान एवं व्याकरण:**
  - origin, classification, ध्वनि-नियम, अर्थ-परिवर्तन
  - संस्कृत, पालि and प्राकृत
  - लघुसिद्धान्तकौमुदी: संज्ञा, सन्धि, कृदन्त, तद्धित, स्त्रीप्रत्यय
  - सिद्धान्तकौमुदी कारक
  - वाच्य-परिवर्तन

**GK (30 Q, common to TGT and PGT)** (`syllabus/gk_f407…pdf`)

- Current affairs
- History and freedom movement; polity, including education law; economy; geography and population
- General science, health (vitamins and diseases), computers and ICT, educational technology

This is the same GK syllabus the tgtt app already covers. **Its 740 GS questions can be reused.**

### 1.4 Previous-year papers: what exists

**Official answer keys** (Wayback copies of upsessb.org; saved in `sources/official/answer-keys/`). Every key gives answers by question number only, for four booklet series A–D, 125 questions each. "F" entries are dropped or bonus questions.

| Exam | Key file(s) | Booklet available? |
|---|---|---|
| TGT 2021 (TG-03) | `t21b.pdf` (final, after objections) | **Yes**: series C scan (Adda247) |
| PGT 2021 (PG-15) | `p21.pdf` (final) | Not yet; find a scan |
| TGT 2016 | `t16a.pdf` (original), `t16b.pdf` (final), `tk19.pdf` | Not yet |
| PGT 2016 | `p16a.pdf`, `p16c.pdf` (2020 revision), `pk19.pdf` | Not yet |
| TGT 2013 | `t13fin.pdf`, `t13sec.pdf`, `t13qm.pdf` | Not yet |
| TGT 2011 | `t11fin.pdf`, `t11third.pdf`, `t11multi.pdf` | Not yet |
| PGT 2011 | `p11b.pdf` | Not yet |
| TGT 2022-cycle (held Jun 2026) | key not retrieved | Not yet |

A previous-year paper is "official" only when **booklet + series + official key** match. Retyped or memory-based copies can be used as style reference only, as was done in tgtt.

### 1.5 Other states (later exam profiles; mostly third-party numbers, verify before use)

| Exam | Pattern (verify) | Notes |
|---|---|---|
| KVS/NVS TGT and PGT Sanskrit (CBSE, notif. 01/2025) | Tier 1: 100 Q, −1. Tier 2 subject: 60 objective (−0.25) + 10 descriptive | Cycle done (Jan 2026) |
| DSSSB TGT and PGT Sanskrit | 200 Q, +1/−0.25. Part B is 100 subject + methodology questions | Negative marking official per the scheme PDF |
| RPSC Senior Teacher (Sanskrit Education Dept) | Paper II: 150 Q / 300 marks. प्रवेशिका-उपाध्याय 90, शास्त्री 40, teaching method 20 | Negative marking unclear |
| BPSC TRE 9–10 / 11–12 | 150 Q, −1/3. Language 30 + GS 40 + subject 80 | Sanskrit availability for 11–12 unclear |
| HPSC PGT | Screening 100 objective + 150 descriptive | Descriptive part is out of scope |
| EMRS | Sanskrit apparently not offered | Skip |

### 1.6 Competitors and the gap

- **Adda247:** UP TGT Sanskrit has 208 tests, labelled English. KVS has 361 tests.
- **Testbook:** 28 UP TGT Sanskrit tests; Sanskrit teaching tests are only 10 questions each.

Gaps a new app can fill:

- Mocks built on the **2026 syllabus texts**, in Sanskrit medium.
- **Text-wise tests** (one test per prescribed text, act or canto).
- Quotation-source and speaker drills.
- A **रूप trainer** for the exact धातु and शब्द list in the syllabus.
- Official previous-year papers with official keys and Hindi explanations.
- Transliteration search.

---

## 2. Product scope

### 2.1 Exam profiles (data, not code)

`data/exams.json` holds each profile: id, name, sections, question counts, marking, time, option labels, syllabus tree, paper language and GK source.

| Profile | When to build |
|---|---|
| `up-tgt-2026` | Release 1 |
| `up-pgt-2026` | Release 1 |
| `up-old-125` (previous-year papers only: 125 Q × 4, no negative marking unless the key says otherwise) | Release 1 |
| `kvs`, `dsssb`, `rpsc-st`, `bpsc-tre` | Release 3, after the UP exams, filled in from the official PDFs |

The pattern rules from tgtt (`gen-core.mjs`) move from hard-coded physics/chemistry/GS to these profiles.

### 2.2 Test types

| Type | TGT | PGT | Notes |
|---|---|---|---|
| **Full mock** | 15 sets: 30 GK + 90 Sanskrit, 120 min, +3/−1 | 15 sets | Matches real paper; text/grammar ratio from §6 calibration |
| **Sanskrit-only sectional** | 90 Q, 90 min | 90 Q, 90 min | For candidates who skip GK practice |
| **Short mock** | 40 Q (10 GK + 30 Sanskrit), 40 min | same | Daily practice |
| **Text-wise test** (ग्रन्थ-वार) | one per text (7) + साहित्यदर्पण | one per text (10) + Vedic sūktas, Katha, Gita 2… | Key differentiator |
| **Topic test** | each subtopic, 15–20 Q | each subtopic | e.g. "धातुरूप – लृट्", "अलंकार – उत्प्रेक्षा" |
| **Unit (खण्ड) test** | क / ख / ग / घ, 30 Q | क–ङ, 30 Q | |
| **Previous-year paper** | 2021 first, others as booklets are found | 2021 / 2016 once booklets are found | Original order and timing (125 Q, old pattern), plus a "redo with 2026 marking" toggle |
| **PYQ by topic** | all previous-year questions grouped by syllabus subtopic | same | Questions outside the 2026 syllabus are tagged |
| **Drills (no timer)** | रूप trainer, सन्धि/समास drill, सूक्ति→ग्रन्थ, कस्येयमुक्तिः, कवि-कृति, संख्या 1–100 | + सूत्र→प्रकरण, अलंकार-लक्षण, दशरूपक terms | Built from data tables; see §4.3 |
| **Custom / retest mistakes / bookmarks** | yes | yes | Already in tgtt |

### 2.3 Language

- **Questions and options:** Sanskrit (Devanagari), matching the real paper.
- **Explanations:** **Hindi** (recommended; the Testbook PGT sample does the same). Sanskrit terms stay in Devanagari.
- **App interface:** Hindi with an English toggle.
- **GK section:** the tgtt bank is English; the real GK part is Hindi + English. Translate the 740 GS questions to Hindi, and show both languages, as the real paper does.

---

## 3. Architecture (Next.js)

Copy tgtt and adapt it rather than starting fresh. Everything below already works there: the test runner, scoring, results, history, the custom builder, SEO pages and the validate/verify scripts.

| Layer | Choice |
|---|---|
| Framework | **Next.js 15 (App Router)** + React 19 + TypeScript, same versions as tgtt |
| Styling | Tailwind **pinned to 4.1.13**. Node is 22.11, and Tailwind 4.3 returns 500s on every page. |
| Fonts | `next/font/google`: **Tiro Devanagari Sanskrit** (OFL, Vedic signs) for questions and verses; **Noto Serif Devanagari** as fallback; Noto Sans Devanagari for the interface. Devanagari line-height ≥ 1.7. |
| Data | JSON files in the repo: `data/questions/<exam-section>/*.json`, `data/syllabus/<exam>.json`, `data/sets/*.json`. Read server-side (`bank.server.ts`); the answer key never goes to the test screen. |
| User data | localStorage (attempts, settings, bookmarks), as in tgtt. Accounts and sync come in Release 3. |
| Search | `@indic-transliteration/sanscript` (MIT). Each question stores an SLP1 form, so typing `abhijJAna` or `abhijnana` finds अभिज्ञान. |
| Verse display | `<Verse>` component that keeps line breaks, uses । ॥, stays centred, is selectable, and never auto-hyphenates |
| Tests | `node --test` for scoring and set generation (tgtt pattern), plus a Playwright (msedge) screenshot check for Devanagari rendering |
| Dev port | 3100 (3000 is taken on this machine) |
| Deploy (Release 3) | Vercel or the existing EC2 box. It is a static-friendly app, so most pages can be pre-rendered. |

### 3.1 Folder layout

```
sans/
  data/
    exams.json                    # exam profiles (§2.1)
    syllabus/up-tgt.json          # tree: खण्ड → topic → subtopic (tier H/M/L)
    syllabus/up-pgt.json
    tables/                       # machine-checkable truth (§4.3)
      dhaturupa.json  shabdarupa.json  sarvanama.json  sankhya.json  pratyahara.json
    texts/index.json              # prescribed texts: id, author, genre, section, edition used for numbering
    questions/
      tgt-sanskrit/  pgt-sanskrit/  common-grammar/  gk/  pyq/
    sets/tests.json               # generated full/short/topic/text-wise tests
    calibration.json              # topic & format shares measured from real papers
    verification.json             # blind-solve + check results
  sources/official/               # adverts, syllabi, answer keys, scans (already saved)
  sources/texts/                  # e-texts of prescribed books for quote checks (not served)
  docs/QUESTION_GUIDE.md          # Sanskrit edition of the writer guide
  scripts/  validate.mjs  verify.mjs  build-sets.mjs  calibrate.mjs  check-quotes.mjs
            gen-drills.mjs  import-pyq.mjs  kruti2unicode.mjs
  src/app/  (routes, §3.3)   src/components/   src/lib/
```

### 3.2 Question schema (extends tgtt's `Question`)

```jsonc
{
  "id": "SKT-TA-0001",
  "exams": ["up-tgt", "up-pgt"],         // one question can serve both banks
  "subtopic": "shakuntalam-4",
  "type": "sukti-source",                // see type list below
  "format": "single",                    // single | statement | match | assertion-reason | chronology
  "difficulty": 2,
  "quote": "भर्तुर्विप्रकृतापि रोषणतया मा स्म प्रतीपं गमः",  // verse/line shown in a <Verse> block
  "question": "श्लोकोऽयं कुत्रास्ति?",
  "options": ["…", "…", "…", "…"],
  "answer": 1,
  "textRef": { "text": "abhijnanashakuntalam", "part": "4", "verse": 18, "edition": "nirnaya-sagar" },
  "form":    { "stem": "भू", "lakara": "लङ्", "purusha": "मध्यम", "vachana": "बहु" },  // रूप questions → machine-checked
  "sutra":   "इको यणचि",                 // optional, PGT grammar
  "slp1": "…",                           // generated, for search
  "solution": {
    "concept": "Hindi explanation…",
    "optionNotes": ["…", "…", "…", "…"],
    "trap": "…",
    "anvaya": "…", "hindiArth": "…"      // optional, for verse questions
  },
  "pyq": { "exam": "UP TGT 2021", "series": "C", "qno": 52, "key": "t21b.pdf", "inSyllabus2026": true },
  "check": "table-checked | quote-checked | double-solved | official-key | disputed"
}
```

**Sanskrit question types** (`type`):

| Area | Types |
|---|---|
| Texts | `shabdartha` (word meaning), `sukti-source`, `speaker` (कस्येयमुक्तिः), `verse-ref` (number), `character`, `context`, `author-work`, `genre`, `rasa`, `vibhakti-in-text` |
| Grammar | `sandhi` (join / split / name), `samasa` (identify / vigraha / form), `karaka`, `pratyahara`, `shabdarupa`, `sarvanama`, `dhaturupa`, `sankhya`, `vachya`, `ashuddhi`, `pratyaya`, `sutra` (PGT) |
| Poetics | `alankara`, `kavya-lakshana`, `shabdavritti`, `dasharupaka`, `paribhasha` |
| Vedic and philosophy | `sukta-devata`, `rishi`, `vedanga`, `darshana-concept` |
| Other | `linguistics`, `pedagogy` |

### 3.3 Routes

| Route | Page |
|---|---|
| `/` | Exam picker (TGT / PGT), countdown to the exam date, "start today's short mock" |
| `/[exam]/mocks` | Full, short and sectional mocks |
| `/[exam]/texts` | **Text-wise tests**: one card per prescribed text, with its act or canto |
| `/[exam]/topics` | Syllabus tree with a test per subtopic and unit, plus coverage and accuracy |
| `/[exam]/pyq` | Previous-year papers + PYQ by topic |
| `/drills/rupa`, `/drills/sandhi`, `/drills/sukti`, `/drills/sankhya` | Drill pages |
| `/test/[testId]`, `/result/[attemptId]`, `/history`, `/custom`, `/settings` | From tgtt, with Devanagari fonts |
| `/syllabus/[exam]` | The official syllabus in Devanagari (SEO page) |
| `/up-tgt-sanskrit-previous-year-paper-2021` etc. | Crawlable PYQ pages with answers in `<details>` |
| `/search` | Transliteration search across questions and verses |

### 3.4 Result analytics (beyond tgtt)

- Score by **खण्ड** and by **text** ("शाकुन्तलम् 4: 3/7").
- Score by **question format** (source / speaker / रूप / सन्धि …), which shows *how* a candidate loses marks.
- An **attempt-strategy hint**. With −1 per wrong answer against +3 per right one, a blind guess among 4 options gains (3 − 3×1)/4 = 0 on average. Guessing after eliminating one option gains (3 − 2)/3 ≈ +0.33. The result page shows how many guesses paid off.
- **"Weak texts" list** that feeds "retest mistakes" and a suggested text-wise test.

---

## 4. Question bank: how it gets written and checked

### 4.1 Size targets

| Bank | Subtopics (approx.) | Target | Release 1 (first pass) |
|---|---|---|---|
| TGT Sanskrit | ~35 | **~1,500** | 700 |
| PGT Sanskrit | ~55 | **~2,200** | 900 |
| Shared (grammar, कादम्बरी/किरात/शाकुन्तल/उत्तररामचरित overlap, tagged for both) | | counts toward both | |
| GK | reuse 740 from tgtt + Hindi translation | 740 → 1,000 | 740 (bilingual) |
| Previous-year papers | 125 per paper | 2021 TGT first | 125 |

Tier targets per subtopic: H 50, M 30, L 15. Prescribed texts are mostly H, because about two-thirds of the real paper is text-based.

### 4.2 Writing pipeline (the tgtt method, adapted)

1. **`docs/QUESTION_GUIDE.md` (Sanskrit edition).**
   - Real-paper style: Sanskrit stems, the exact phrasings from §1.2, and ≤5% match/assertion-reason/statement formats.
   - Hindi explanations, with `optionNotes` naming the specific wrong form or wrong text.
   - Correctness first: **leave out any verse number or quotation the writer is not sure of.**
2. **Parallel writer agents (Opus).** Each takes a set of subtopics and gets a unique ID prefix (`SKT-TA`, `SKT-PA`…). Files hold 40 questions or fewer.
3. **Blind checkers (Sonnet).** Each re-solves the questions with the key removed, working in its own scratch folder; disagreements go to a hand review. In tgtt every round-2 disagreement turned out to be the checker's error, but in Sanskrit the writer is the weaker side, so review every one.
4. **`npm run validate`:**
   - schema; subtopic exists; exactly 4 options; answer positions evenly spread
   - no duplicates (normalised Devanagari: NFC, anusvāra/nasal and visarga spacing)
   - no Latin letters in stems
   - `form` questions recomputed from the tables (§4.3)
5. **`npm run check-quotes`.** Every `quote` and `textRef` is searched in the e-text of that book (`sources/texts/`, from GRETIL, sanskritdocuments.org and Wikisource; used for checking only, never served).
   - Results: `quote-checked` (found at the stated act and verse), `quote-found-elsewhere` (fix the reference), or `not-found` (rewrite or drop).
   - This is the Sanskrit counterpart of the NCERT and Constitution checks in tgtt, and the most important safeguard. Made-up verse numbers and wrongly attributed quotations are the likeliest AI errors here.
6. **`npm run build-sets`** generates the mocks from `calibration.json` quotas.

### 4.3 Machine-checkable tables

These are the strongest part. Generated questions are correct by construction.

| Table | Contents | Used for |
|---|---|---|
| `dhaturupa.json` | The 16 syllabus धातु × 5 लकार × 3 पुरुष × 3 वचन, in परस्मैपद/आत्मनेपद as taught (≈720 forms) | रूप trainer; checks every `dhaturupa` question; generates "…रूपं नास्ति" distractors |
| `shabdarupa.json` | अ/इ/उ/ऋ-कारान्त words in 3 genders (राम, कवि/मति/वारि, गुरु/धेनु/मधु, पितृ/मातृ/दातृ…) and the 6 syllabus pronouns | Same |
| `sankhya.json` | 1–100 with gender forms for 1–4 | संख्या drill (the 2021 paper had "ऊननवति / नवाशीति / नवनवति") |
| `pratyahara.json` | the 14 माहेश्वर सूत्र and all प्रत्याहार expansions | Generated; checkable in code |

Each table is typed once, then checked cell by cell against two printed references (Saxena's *प्रवेशिका* and a second grammar book, or an online declension source), with a diff script. Sandhi has too many rules to generate safely, so sandhi questions rely on the blind solve and a short rule list for the common cases.

### 4.4 Previous-year papers

1. **TGT 2021 now:** the series C scan (18 pages) matches the official final key `t21b.pdf`, series C.
   - Render the pages, transcribe twice (two independent passes), and diff the passes.
   - Attach the official answers. "F" questions are shown as "dropped by the board".
   - Hide the candidate's tick marks; they are not the key.
   - Tag each question `inSyllabus2026` (मेघदूत and नीतिशतक questions are TGT-old, PGT-current).
2. **Find more booklets.** Search for original scans of PGT 2021 (PG-15), TGT/PGT 2016, TGT 2013 and 2011, and the June-2026 TGT paper. Without a booklet, keys are useless because they list numbers only. Fall back to Testbook's free UP PGT previous-year questions as style reference only (no official key match).
3. **Hand-solve and spot-check** every imported paper. A blind solve that disagrees with the official key is shown as "board answer: X" with an explanation, never silently changed.
4. **Do not host the coaching-site scans** (they are watermarked). Retype the questions; that is common practice for government exam papers.

### 4.5 Calibration

`npm run calibrate` measures from the real papers:

- share by खण्ड and by text
- share by format
- difficulty

Full mocks follow it: about 50% real proportions, 50% even syllabus spread, as in tgtt. The 2021 TGT paper is the first sample; recalibrate as each new paper is added. Until then, use the §1.2 estimate: about 65% texts and poetics, 35% grammar and other.

### 4.6 Legacy font converter

Official UP PDFs (adverts, some syllabi) are in Kruti Dev. `scripts/kruti2unicode.mjs` is a mapping-table converter, with tests for the reph (र्) and ि-mātrā reordering cases where existing tools fail. It is needed whenever a future syllabus or key arrives as text rather than a scan.

---

## 5. Phases and timeline

### Release 1: by **Sat 6 Dec 2026** (about 10 days before PGT)

| Day | Work |
|---|---|
| 1 (Dec 1–2) | Copy tgtt → sans. Generalise subjects to exam profiles. Add Devanagari fonts and the `<Verse>` component. Write `up-tgt.json` and `up-pgt.json` syllabus trees from §1.3. Write the Sanskrit QUESTION_GUIDE + 30 hand-checked examples. Type `texts/index.json`. |
| 2 | Build and cross-check the tables (§4.3). Generate the रूप/संख्या/प्रत्याहार drills. Writer round 1: PGT first (earlier exam), then TGT. Fetch the e-texts for the quote check. |
| 3 | Blind check + quote check + fixes. Translate GK to Hindi (740). Import the TGT 2021 paper with the official key. |
| 4 | Build the sets (TGT and PGT: 15 full, 30 short, sectionals, text-wise, topic). Exam-date countdown. Hindi interface strings. |
| 5 | End-to-end test in Edge (Playwright): fonts, verse layout, negative marking, timer, results. Fix. **Release 1 = local build + a deployed URL if you want one.** |

### Release 2: Dec 7–14 (before PGT; continues for TGT until Dec 22)

- Writer round 2 up to the targets in §4.1, weakest subtopics first.
- Text-wise tests filled out for every text and act.
- More previous-year papers as booklets are found; recalibrate.
- Analytics by text and format (§3.4); "weak texts" suggestions.
- Transliteration search.
- SEO pages: "UP TGT Sanskrit previous year paper", "UP PGT Sanskrit syllabus 2026", "UP TGT Sanskrit mock test".
- After **Dec 16**, switch focus to TGT only.

### Release 3: January 2027 onward (after the UP exams)

- When the official answer keys for the Dec 2026 exams come out, import those papers. They are the most valuable previous-year papers, because they are the first ones on the new syllabus.
- Exam profiles for KVS/NVS, DSSSB, RPSC, BPSC: download each official notification and fill the profile and syllabus from it (not from coaching sites).
- Optional accounts and sync (e.g. Auth.js + a small Postgres) and leaderboards. This is the point at which a server becomes necessary.
- Deploy, Search Console, analytics.
- Optionally, descriptive-answer practice for the KVS Tier 2 descriptive part, with AI feedback.

---

## 6. Risks and how the plan handles them

| Risk | Mitigation |
|---|---|
| AI-written Sanskrit has more wrong keys than Science did (verse numbers, quote attribution, rare forms) | Table-checked रूप questions; quote check against e-texts; blind solve; leave out anything unsure; "report a problem" button on every solution |
| **Verse numbering differs between editions** (e.g. Śākuntalam act 4 numbering differs between Nirnaya Sagar and other editions) | Store `edition` in `textRef`; use the numbering of the edition most used in UP; avoid verse-number questions where editions disagree, unless the previous-year papers show which edition the board uses (the 2021 paper's "4/18" lets us test this) |
| Syllabus read by eye from a scan (धातु list, spellings) | Two independent readings were already made (researcher + me) and they match; recheck the धातु line at higher zoom on Day 1 |
| Only one real paper so far | Calibration marked provisional; recalibrate as papers are added |
| Exam is in 2–3 weeks | PGT bank first; Release 1 ships a smaller but checked bank rather than a big unchecked one |
| GK bank is English | Machine translation to Hindi with a review pass; both languages shown |
| Old-pattern previous-year papers (125 × 4, all Sanskrit) confuse 2026 candidates | Previous-year papers run in their original pattern, with a clear label and an optional "2026 marking" toggle |

---

## 7. Decisions needed from you

1. **Explanation language:** Hindi (recommended), English, or Sanskrit?
2. **Base:** copy tgtt (recommended; saves about 3 days) or start fresh?
3. **Release 1 scope:** UP TGT + PGT only (recommended, given the exam dates), or other states too?
4. **Deploy:** keep it local, or put Release 1 online so candidates can use it before the exams?
