<!--
phase: 2.5
phase_name: CLARIFY
runs_in:
  - full.iteration-1    (runs ONCE per run, between HYPOTHESIZE and first SIMULATE)
  - medium.iteration-1  (runs ONCE per run, same slot)
  - NOT in iteration 2+ (hypotheses are stable by then; iter-1 answers already in shared-context.md)
  - NOT in quick mode   (no council, no business-context gap to fill)
  - SKIPPED when config.json has "skip_clarify": true (from --skip-clarify flag)
  - SKIPPED when the clarifier returns zero questions (smart skip — grounding was thorough)
reads:
  - ~/.autodecision/runs/{slug}/config.json
  - ~/.autodecision/runs/{slug}/ground-data.md
  - ~/.autodecision/runs/{slug}/iteration-1/hypotheses.json
  - ~/.autodecision/runs/{slug}/user-inputs.md (if ELICIT produced it)
  - ~/.autodecision/runs/{slug}/context-extracted.md (if --context was provided)
writes:
  - ~/.autodecision/runs/{slug}/iteration-1/clarify-questions.json
  - ~/.autodecision/runs/{slug}/iteration-1/clarify-answers.json (ALWAYS written — see Step 0)
  - ~/.autodecision/runs/{slug}/iteration-1/clarify-warnings.log (only when truncation or
    other quality-gate warnings fire)
  - The orchestrator includes CLARIFY answers in `shared-context.md` when it BUILDS that
    file as Phase 3 prep (shared-context.md does not exist before Phase 3; CLARIFY's
    answers are an input to that build, not a post-hoc rebuild).
spawns:
  - 1 foreground Agent subagent (the clarifier — NOT a persona) for question generation
  - 0 subagents for answer synthesis (inline in orchestrator — mechanical merge)
gates:
  - question_cap: clarifier MUST return ≤ 5 questions. The orchestrator enforces a
    pre-flight truncation before the user is shown anything (see Step 2.5).
  - scope_gate: questions must be about business context (numbers, stakeholders, constraints),
    NOT about the decision itself (that's ELICIT's job) or about solutions (that's SIMULATE's job)
-->

# Phase 2.5: CLARIFY

## Purpose

Surface **persona-impacting business-context gaps** that became visible only after HYPOTHESIZE. ELICIT (Phase 1.5) asks generic questions upfront before hypotheses exist — it cannot anticipate which specifics would change a persona's analysis. By the time hypotheses are on the page, concrete gaps are obvious: "the Pessimist's churn analysis depends on a churn number we don't have," "the Regulator's jurisdiction analysis depends on which countries the decision applies to."

CLARIFY exists to close those gaps in **one bounded interactive surface** before SIMULATE fabricates specifics.

## Design constraints

This phase is narrow on purpose. Violating any of these turns the skill into a conversation instead of a decision engine:

1. **One-shot.** The clarifier runs once, returns once, the user answers once. No follow-up rounds.
2. **One batched prose question.** All up-to-5 sub-questions presented together in a single conversation turn (matching ELICIT/converge/revise/publish convention), not one-by-one.
3. **≤5 questions.** Hard cap, enforced by the orchestrator pre-flight (Step 2.5) before the user is shown anything.
4. **Skippable.** `--skip-clarify` on the command line skips the whole phase. Zero-question returns auto-skip. Quick mode and iter-2+ also skip.
5. **Single subagent, not a persona council.** The clarifier reads through the decision-analyst lens and consolidates gaps. Five personas each asking questions would scatter the interactive surface and multiply question counts past the cap.

## Citation taxonomy — CLARIFY answers are `[U#]`

CLARIFY answers reuse the existing `[U#]` user-provided-context tag namespace already used by ELICIT. Both ELICIT and CLARIFY are user-typed answers to questions the system asked — semantically the same category. The brief's `## Sources` table disambiguates origin via the Source column (`Source: ELICIT Q3` vs `Source: CLARIFY Q3`).

This is the right call because:

- **Disambiguates from `[C#:persona]`.** The brief already uses `[C#]` (with optional persona suffix) for council estimates. Reusing the bare `[C#]` for CLARIFY would collide — both pass the validator regex `\[(G|D|U|C)[0-9]+(?::[a-z]+)?\]` and a reader can't tell them apart in-line.
- **Zero downstream changes.** No update to `brief-schema.json`, `validate-brief.py`, `output-format.md`, `CLAUDE.md`, or the `## Data Foundation` taxonomy. CLARIFY just becomes another emitter into the existing `[U#]` namespace.

The `#` in `[U#]` is a sequential index within the brief. ELICIT writes its answers as `[U1]…[Un]`. CLARIFY continues from `[U(n+1)]`. If ELICIT was skipped, CLARIFY starts at `[U1]`.

## Inputs

- `config.json` — decision statement, sub-questions, constraints, `skip_clarify` flag
- `ground-data.md` — what GROUND already found (answers already here need not be re-asked)
- `iteration-1/hypotheses.json` — the hypotheses whose analysis depends on business specifics
- `user-inputs.md` — ELICIT's output (if present) — answers already captured here need not be re-asked
- `context-extracted.md` — document extractions (if `--context` was provided) — covered data need not be re-asked

## Outputs

- `iteration-1/clarify-questions.json` — the clarifier's proposed questions
- `iteration-1/clarify-answers.json` — **ALWAYS WRITTEN** with one of the typed `status` values below. Downstream code does ONE existence-or-status check on this file:
  - `{"status": "complete", "answers": [...]}` — questions surfaced and the user answered (some answers may be empty strings if the user skipped a specific Q)
  - `{"status": "skipped", "reason": "user_flag"}` — `--skip-clarify` was set
  - `{"status": "skipped", "reason": "quick_mode"}` — running in quick mode
  - `{"status": "skipped", "reason": "iter_n_plus"}` — iteration ≠ 1
  - `{"status": "skipped", "reason": "no_questions"}` — clarifier returned zero gaps
  - `{"status": "skipped", "reason": "user_skipped_all"}` — user chose option B (skip all) OR sent an empty reply
  - `{"status": "skipped", "reason": "parse_failed"}` — user replied but neither the first reply nor the re-prompt produced a parseable answer set
  - `{"status": "skipped", "reason": "clarifier_failed"}` — clarifier subagent timed out or errored
- `iteration-1/clarify-warnings.log` — written only when the orchestrator truncates an over-cap question list (Step 2.5)

CLARIFY answers are picked up by the orchestrator when it BUILDS `shared-context.md` as Phase 3 prep — see `engine-protocol.md` "Shared Context File." `shared-context.md` does not exist before Phase 3; CLARIFY's answers are an input to that build, not a post-hoc rebuild.

## Process

### Step 0: Skip checks (always write a marker)

Before spawning anything:

1. Read `config.json > skip_clarify`. If `true`: write `clarify-answers.json` with `{"status": "skipped", "reason": "user_flag"}` and return.
2. If mode is `quick`: write `clarify-answers.json` with `{"status": "skipped", "reason": "quick_mode"}` and return.
3. If iteration ≠ 1: write `clarify-answers.json` with `{"status": "skipped", "reason": "iter_n_plus"}` and return.

Every skip path writes a marker. Downstream readers do not need to know which mode is running — they read `clarify-answers.json` and check `status`. Missing file means CLARIFY itself failed to run, which is a different signal from "skipped legitimately."

### Step 1: Spawn the clarifier subagent

Use the Agent tool ONCE (not 5 times). The clarifier is not a persona — it is a decision-analyst reader whose only job is to surface business-context gaps. Spawn it as a foreground subagent with this prompt:

```
You are the CLARIFY subagent for autodecision run {slug}, iteration 1.

Read these files in order:
1. ~/.autodecision/runs/{slug}/config.json  (decision + sub-questions + constraints)
2. ~/.autodecision/runs/{slug}/ground-data.md  (already-known facts from GROUND)
3. ~/.autodecision/runs/{slug}/iteration-1/hypotheses.json  (the hypotheses that will be simulated)
4. ~/.autodecision/runs/{slug}/user-inputs.md  (already-captured from ELICIT — DO NOT re-ask)
5. ~/.autodecision/runs/{slug}/context-extracted.md  (if present — DO NOT re-ask)

Your job: surface up to 5 business-context questions whose answers would materially
change how the 5-persona council (Optimist, Pessimist, Competitor, Regulator, Customer)
simulates the hypotheses. Think about what each persona would fabricate if they had
to simulate these hypotheses right now without asking you anything. Those fabrications
are the gaps.

Hard rules:
- MAXIMUM 5 questions. If you have more than 5 candidate gaps, RANK them by how much
  the answer would shift effects across the most personas, then keep the top 5. The
  orchestrator will truncate beyond 5 if you exceed the cap, but ranking is YOUR job —
  don't push the truncation problem downstream.
- Do NOT ask about the decision itself (ELICIT already covered that).
- Do NOT ask about solutions ("should we do X or Y?") — that's SIMULATE's job.
- DO ask about numbers, stakeholders, constraints, and specifics. Examples:
  - "What is your current customer churn rate?"
  - "Which jurisdictions does this decision apply to?"
  - "What is the team size and composition today?"
  - "Who are the top 2 competitors and what are their current price points?"
  - "What is your current runway in months?"
- Questions must be answerable in a sentence or two. Avoid open-ended essays.
- If a question is already answered in ground-data.md, user-inputs.md, or
  context-extracted.md, SKIP it — do not ask.
- If no genuine gaps remain (grounding was thorough), return an EMPTY questions array.
  That triggers a smart-skip and is the correct behavior when no real gaps exist.
- Order the questions array by signal — highest-leverage gap first. The orchestrator
  trusts your ordering when truncating, so put the question you'd cut LAST at index 4.

Output strict JSON to ~/.autodecision/runs/{slug}/iteration-1/clarify-questions.json:

{
  "status": "complete",
  "questions": [
    {
      "id": "q1",
      "question": "What is your current monthly customer churn rate?",
      "why": "The Pessimist hypothesis on post-price-cut retention and the Customer
              hypothesis on satisfaction-driven retention both hinge on the baseline
              churn rate. Without it, both personas will fabricate."
    },
    {
      "id": "q2",
      "question": "...",
      "why": "..."
    }
  ]
}

STRICT JSON ONLY. No comments, no trailing commas, no prose wrappers.
Maximum 5 entries in questions. Zero is acceptable.

You MUST call the Write tool to persist this JSON to disk at the path above
BEFORE returning. Do not just include the JSON in your response — write it
to the file. The orchestrator reads from the file on disk, not from your
returned message. If you cannot Write (tool unavailable, etc.), say so
explicitly in your response so the orchestrator can write it for you.
```

If the clarifier times out or fails: write `clarify-answers.json` with `{"status": "skipped", "reason": "clarifier_failed"}` and continue to Phase 3 without CLARIFY. Do not block the run.

### Step 1.5: Verify the questions file is on disk (mandatory)

The subagent prompt instructs the clarifier to Write `clarify-questions.json` itself, but a subagent may return the JSON inline in its message instead of calling the Write tool. Before continuing to Step 2, the orchestrator MUST verify the file exists:

1. Check `~/.autodecision/runs/{slug}/iteration-1/clarify-questions.json` on disk.
2. If MISSING and the subagent returned a JSON payload in its response: **parse it first** (`json.loads` / `jq -e .`). If the parse succeeds, the orchestrator writes the file itself with the validated content. Log: "CLARIFY: questions file written by orchestrator (subagent returned inline)." If the parse FAILS (trailing comma, bad escape, partial output): treat as `clarifier_failed` per Step 1's failure path — do NOT write malformed JSON to disk, that just defers the crash to Step 2's read.
3. If MISSING and no JSON was returned: treat as `clarifier_failed` per Step 1's failure path.
4. If PRESENT: proceed.

This is non-negotiable. `clarify-questions.json` is the audit trail — downstream readers (the Sources table in the brief, future `:review` runs, replay tooling) rely on it. Skipping it silently breaks the contract documented in the file's `writes:` block at the top of this phase. Both `clarify-questions.json` AND `clarify-answers.json` must exist after CLARIFY completes (or both must reflect the skip path uniformly).

### Step 2: Smart-skip on zero questions

Read `clarify-questions.json`. If `questions` is empty:

1. Write `clarify-answers.json` with `{"status": "skipped", "reason": "no_questions"}`.
2. Log: "CLARIFY auto-skipped — clarifier found no business-context gaps given existing grounding."
3. Return. Do not present anything to the user.

### Step 2.5: Pre-flight quality gate (truncation)

If `clarify-questions.json > questions.length > 5`, the clarifier violated its rule. The orchestrator's response:

1. **Log loudly.** Append to `iteration-1/clarify-warnings.log`:
   ```
   CLARIFY clarifier returned N questions exceeding the ≤5 cap. The clarifier was
   instructed to rank by signal (highest-leverage gap at index 0). Keeping
   questions[0..4] in the order returned. Dropped questions 6-N (id list: [...]).
   The brief reviewer should note that the council saw a truncated set.
   ```
2. **Truncate to `questions[:5]`** *before* presenting to the user. Trust the clarifier's ranking — questions are ordered by signal per Step 1's rule. "First 5 in returned order" is the right call given that order is meaningful, not arbitrary.
3. Continue to Step 3 with the truncated set.

This MUST run between Step 2 and Step 3 — never after the user has already been shown the over-cap set.

### Step 3: Present the batched prose question

Match the repo's interactive-surface convention (see `elicit.md`, `scope.md` quality-gate flow, `converge.md` extend-or-stop, `revise.md`, `publish.md`): present a prose question with A/B/C-style options, then read the user's free-text reply in the next conversation turn. Do NOT use a structured `AskUserQuestion` with `options: []` — that doesn't match how the tool is used elsewhere in the repo.

Template:

```
Five clarifying questions surfaced after HYPOTHESIZE. Answers materially change how
the council simulates — without them the personas will fabricate specifics.

Q1. {question_1}
    Why: {why_1}

Q2. {question_2}
    Why: {why_2}

Q3. {question_3}
    Why: {why_3}

Q4. {question_4}
    Why: {why_4}

Q5. {question_5}
    Why: {why_5}

A) **Answer below** — type each answer prefixed with the question number, e.g.
   `Q1: 8% monthly` `Q2: India + Singapore only` ... Skip individual questions
   by typing `Q3: skip`.
B) **Skip CLARIFY entirely** — proceed to SIMULATE without these answers.
   Personas will hedge on the missing specifics.
C) **Cancel run** — abort the autodecision run.
```

Adjust the number of questions in the prose to whatever Step 2.5 left in the truncated set (1-5).

### Step 4: Parse the user's reply and write answers

Read the user's reply in the next conversation turn. Resolve to one of three outcomes — A (per-question answers), B (skip all), or C (cancel) — using the rules below. **Never silently drop answers**: if the parser cannot match a non-trivial reply to any of A/B/C, the orchestrator MUST re-prompt once, and if the second reply is still un-parseable it writes a typed skip marker rather than committing empty answers as if they were complete.

**Route detection (in order):**

1. **Route C — cancel.** If the reply is a short, clear cancel/abort signal (matches case-insensitive `^(C|cancel|abort|stop|exit)$` or starts with one of those words on a line of its own), write `config.json` with `"status": "ABANDONED"`, log to journal, print "Run abandoned. No brief generated." and exit. Do NOT proceed to Phase 3.

2. **Route B — skip all.** If the reply is a short, clear skip-all signal (matches case-insensitive `^(B|skip|skip all|skip clarify|none)$` or `^skip\b` on a line of its own with no `Q\d` prefix anywhere in the reply), write `clarify-answers.json` with `{"status": "skipped", "reason": "user_skipped_all"}` and return. Proceed to Phase 3 without CLARIFY answers.

3. **Route A — per-question answers.** If the reply contains at least one `Q\d` prefix token matching a question id, parse line-by-line:
   - Recognized prefix patterns (case-insensitive, all equivalent): `Q1:`, `Q1.`, `Q1)`, `Q1 -`, `Q1 —`. Anything matching `^[Qq]\d+\s*[:.\-—)]\s*` opens a question block.
   - Lines without a prefix continue the previous question's answer (paragraph wrap).
   - A bare `skip`, `skipped`, `n/a`, `na`, `?`, or empty answer body for a question records `answer: ""` with `skipped: true`.
   - Out-of-order Q numbers are fine — match each block back to its `question_id` regardless of order.
   - Extra preamble or trailing comments (e.g., "thanks!", a meta-comment between Qs) are ignored if they don't match a `Q\d` prefix and don't continue an open answer block.
   - Questions present in `clarify-questions.json` but missing from the reply record `answer: ""` with `skipped: true` (the user implicitly skipped them).

4. **Ambiguous reply (no `Q\d` prefix found AND not a short B/C signal AND non-empty).** This is the freeform-paragraph case ("My churn is 8%, India only, runway 14 months"). DO NOT default to A — the parser will produce empty answers because no `Q\d` token exists. Instead:
   - **Re-prompt once** with this exact text:
     > Couldn't parse your reply against the 5 questions. Please use the `Q1: answer` format, e.g.:
     > ```
     > Q1: 8% monthly, stable
     > Q2: India + Singapore only
     > Q3: 14 months runway
     > ```
     > Or type `skip` to proceed without CLARIFY, or `cancel` to abort the run.
   - If the second reply parses cleanly via Route A/B/C: proceed.
   - If the second reply is STILL ambiguous (no `Q\d` prefix, not a B/C signal): write `clarify-answers.json` with `{"status": "skipped", "reason": "parse_failed"}` and proceed to Phase 3 without answers. Log: "CLARIFY answers could not be parsed after one re-prompt — proceeding without CLARIFY context. Personas will hedge on the gaps the clarifier surfaced."

5. **Empty reply** (whitespace only). Treat as Route B — write `{"status": "skipped", "reason": "user_skipped_all"}`. Do not re-prompt; an empty reply is a clear "no answer" signal.

This prevents the silent-loss failure where a paragraph reply gets parsed as Route A with zero matched questions, the run proceeds with all answers empty, and the brief surfaces no `[U#]` rows from CLARIFY despite the user believing they answered.

Write `clarify-answers.json`:

```json
{
  "status": "complete",
  "answers": [
    {
      "question_id": "q1",
      "question": "What is your current monthly customer churn rate?",
      "answer": "About 8% monthly in the last 90 days — stable, not trending.",
      "skipped": false
    },
    {
      "question_id": "q3",
      "question": "What is your current runway in months?",
      "answer": "",
      "skipped": true
    }
  ]
}
```

Skipped answers MUST stay in the array — downstream needs to know which questions were seen but left blank, separate from questions never asked.

### Step 5: Hand off to Phase 3 SIMULATE

`shared-context.md` does NOT exist yet — Phase 3's prep step builds it. CLARIFY's job ends here; the orchestrator's Phase 3 prep reads `clarify-answers.json` and includes the answers in `shared-context.md` when it BUILDS that file (see `engine-protocol.md` "Shared Context File"). The block is appended under the existing `USER-PROVIDED CONTEXT` slot in `persona-preamble.md`'s structure, with `[U#]` tags continuing from where ELICIT left off.

Example of how the answers land in `shared-context.md` once Phase 3 builds it:

```
## USER-PROVIDED CONTEXT

Treat these as high-confidence — more reliable than web search or inference.
Every persona should use these in their simulation instead of fabricating.

(from ELICIT)
- [U1] Decision tilt: lean toward action; we are growth-stretched not capital-tight.
- [U2] Existing customer cohort size: 280 active SaaS accounts.

(from CLARIFY)
- [U3] What is your current monthly customer churn rate? → About 8% monthly, stable.
- [U4] Which jurisdictions does this decision apply to? → India and Singapore only at launch; UAE in a 90-day follow-up.
- [U5] What is your current runway in months? → (skipped — personas should hedge)
```

The brief's `## Sources` table later distinguishes origin via the Source column: `Source: ELICIT Q1`, `Source: CLARIFY Q1`. Tag namespace stays `[U#]` end-to-end.

If a question was left blank by the user (Step 4 `skipped: true`), still include it in the block with the `(skipped — personas should hedge)` marker so personas know the gap is acknowledged, not forgotten.

## Quality gate (post-flight observability)

After Step 4, the orchestrator records:

1. If the user left EVERY question blank: log to the run log "CLARIFY ran but captured no data — all questions skipped by user." Continue to SIMULATE.
2. If `clarify-answers.json` is missing (write failed): log critical and continue — personas will simulate without the answers. This is the only case where downstream sees a missing file instead of a skip marker; it's a real bug indicator.

These are observability checks, not gates. CLARIFY is best-effort: if it breaks, SIMULATE still runs with the grounding it has. The pre-flight truncation in Step 2.5 is the real gate — it runs before the user is shown anything and prevents an over-cap presentation entirely.

## Why this is not a persona round

Five personas each asking 1–3 questions lands at 5–15 questions after dedup. Even batched into one prose question, that scatters the interactive surface into persona-specific fragments and turns the skill into a conversation. ELICIT + CLARIFY are the only two interactive moments autodecision offers — keeping CLARIFY as a single clarifier with ≤5 questions preserves that discipline.

A single clarifier reading through the decision-analyst lens consolidates gaps across all 5 persona lenses in one pass. The trade-off — missing a persona-specific question that only one lens would surface — is accepted because the alternative (conversational drag) violates the skill's fire-and-forget design.
