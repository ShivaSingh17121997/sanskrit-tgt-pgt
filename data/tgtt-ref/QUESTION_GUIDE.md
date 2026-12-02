# Question writing guide (UP TGT Science mock-test bank)

Target exam: **UP TGT Science (UPESSC, revised 2026 pattern)**: Physics, Chemistry, General Studies.
Single-correct MCQs, 4 options, +3 / −1. Level: graduate-level teacher exam. Mix NCERT 11–12-level
questions with BSc-level ones, because the syllabus includes Maxwell relations, the Zeeman effect,
Newton's rings, etc. Language: **English**.

The syllabus tree is in `data/syllabus.json`. Every question is tagged with one `subtopic` id from it.
`docs/example-questions.json` contains complete examples. Read it.

## File format

A question file is a JSON **array** of question objects saved under `data/questions/<subject>/<name>.json`.
Keep each file to **40 questions or fewer**. Write more files rather than bigger ones.

```jsonc
{
  "id": "PHY-MA-0001",          // <SUBJ>-<YOURPREFIX>-<4 digits>; SUBJ = PHY | CHE | GS. Never reuse an id.
  "subtopic": "axis-theorems",   // must exist in data/syllabus.json
  "type": "concept",             // see types below
  "difficulty": 2,               // 1 easy, 2 medium, 3 hard
  "question": "…",               // use \n for line breaks (statement lists, match columns)
  "options": ["…", "…", "…", "…"],
  "answer": 1,                   // 0-based index of the correct option
  "calc": "2/5*2*0.1**2",        // ONLY for numerical answers. See the calc section below
  "source": "…",                 // REQUIRED for GS, e.g. "Constitution of India, Art. 21" / "NCERT Class 12 History Part 3, Ch 13"
  "asOf": "2026-05",             // REQUIRED for subtopic current-affairs
  "solution": {
    "concept": "The idea/law/formula that decides the answer (1–3 sentences).",
    "steps": ["step 1", "step 2"],          // REQUIRED for numericals; useful for anything multi-step
    "optionNotes": ["…", "…", "…", "…"],    // exactly 4: why each option is right or wrong. Start the correct one with "Correct:"
    "trap": "The common mistake students make here." // optional but valuable
  }
}
```

## Question types (`type`)

Cover **every type that fits** each subtopic, so the student sees every way the topic can be asked.

| type | what it is |
|---|---|
| `concept` | definition, law, principle, "which is true about…" |
| `numerical` | calculation with a numeric (or symbolic) result |
| `dimension` | units / dimensional formula / dimensional analysis |
| `statement` | "Consider statements I, II, III… which are correct?" Options are combinations like "I and II only" |
| `assertion-reason` | text must contain "Assertion (A): …\nReason (R): …"; options must be EXACTLY the 4 standard ones (see example) in that order |
| `match` | "Match List-I with List-II" with both lists in the question using \n; options like "A-2, B-1, C-4, D-3" |
| `application` | everyday / experimental / real-world use of the concept |
| `exception` | odd one out, "which does NOT…", exceptions to rules |
| `factual` | a direct fact (mostly GS: article numbers, dates, places, persons) |
| `chronology` | correct order of events (GS) |

The standard Assertion-Reason options, in this order:
1. "Both A and R are true and R is the correct explanation of A"
2. "Both A and R are true but R is not the correct explanation of A"
3. "A is true but R is false"
4. "A is false but R is true"

## Quality rules (important)

1. **Correctness first.** Solve every question yourself before writing it down, then check the marked index matches.
   If you are not fully sure of a fact or answer, **leave the question out**. A wrong key is worse than a missing question.
2. **Exactly one defensible answer.** Distractors must be plausible (common mistakes, wrong formula, wrong factor, near-miss facts)
   but clearly wrong to an expert. No trick wording, no "depends".
3. **Spread the answer positions** across A/B/C/D roughly evenly. Don't default to B.
4. **Difficulty mix per subtopic:** roughly 30% easy, 50% medium, 20% hard.
5. **Unicode, not LaTeX.** Write ×, ÷, √, π, λ, μ, ε₀, Δ, ∇, ∫, ≈, ≤, →, ⇌, °, Ω, ², ³, ⁻¹, ₀, ₂ (e.g. H₂SO₄, Fe³⁺, 1.6 × 10⁻¹⁹ C).
   Never use `$…$`, `\frac`, `\times`.
6. Give all needed data and constants in the question (e.g. "take g = 10 m/s²", "h = 6.6 × 10⁻³⁴ J s").
7. **Original wording.** Write your own questions. Don't copy coaching-site or book questions verbatim.
   Standard, well-known problems in your own words are fine.
8. `optionNotes` must explain the specific mistake behind each wrong option, e.g. "uses the hollow-sphere formula" or
   "this is Article 19, which covers freedoms". Don't write "this is incorrect".
9. No two questions may test the same fact in nearly the same words. Vary the angle.
10. GS: only settled, verifiable facts, each with a `source`. Avoid things that change often (current office-holders, latest rankings)
    unless the subtopic is current-affairs with `asOf`. Your knowledge has a cutoff, so for current affairs use only events you are sure of.

## The `calc` field (machine-checked numericals)

If the correct option **starts with a number** (e.g. "0.008 kg m²", "2.5 × 10⁻³ N", "12 V", "1/4"), add `calc`:
a JavaScript expression that computes that number **in the same unit as the option**.
Math functions are in scope without the `Math.` prefix: `sqrt(2*9.8*20)`, `PI`, `log10(2)`, `exp(-1)`, `sin(PI/6)`; use `**` for powers.

`node scripts/validate.mjs <your files>` evaluates `calc`, compares it with the marked option (2% tolerance),
and fails if it matches a different option or doesn't match the marked one. Put the number first in every numeric option.
Symbolic answers (e.g. "5MR²/4") don't need `calc`.

## Round 2 rules (in addition to everything above)

- **Top up to the target.** Run `npm run coverage` to see each subtopic's `have / target`. Write exactly enough to bring
  every subtopic you were given up to its target, and no more.
- **Read the existing questions in your subtopics first** (grep `data/questions` for the subtopic id). Cover new
  angles, facts and question types. Never re-ask a fact or calculation that is already there, even reworded.
- **Match questions:** vary the correct mapping. Don't reuse common patterns such as "A-4, B-3, C-2, D-1" or
  "A-3, B-4, C-1, D-2" more than once per file. Shuffle List-II, so the key can't be guessed from the pattern.
- **Physics/Chemistry overlap** (atomic structure, radioactivity, de Broglie, everyday science): use different
  numbers and contexts from questions on the same idea in the other subject.
- The duplicate-option check now keeps signs, superscripts and symbols, so options like "+60 cm" and "−60 cm" are
  allowed. Don't add filler words to make options differ.
- Name files `<area>-r2-1.json`, `<area>-r2-2.json`, … and use only the ID prefix you were given.

## Workflow

1. Read `data/syllabus.json` (your assigned topics) and `docs/example-questions.json`.
2. Write questions in files of 40 or fewer.
3. Run `node scripts/validate.mjs <each of your files>` from the project root and fix **every ERROR**.
   Fix WARNs too unless you have a good reason.
4. Re-read your answer keys one final time.
