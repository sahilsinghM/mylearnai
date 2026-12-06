---
name: rebuild-qa
description: "Use when the user wants to evaluate, playtest, or quality-check the REBUILD browser game in src/app/game. Triggers: game QA, copy feedback, puzzle quality, interaction testing, playtest scorecard, novice-review, chapter validation."
metadata:
  author: project
  version: "0.2.0"
---

# REBUILD Game QA

Evaluate the REBUILD visual-novel game as an independent third-party playtester. The game lives in `src/app/game/` and is a single-page Next.js app that teaches AI concepts through story and puzzles.

This skill runs three parallel reviews so one axis does not mask the others:

- **Interaction** — Can a player advance, control audio, use keyboard, solve puzzles, and continue between chapters without getting stuck?
- **Copy** — Does the writing sound human, explain ideas before they are needed, and avoid jargon for novices?
- **Puzzle quality** — Is each puzzle solvable, transparent, and teaching the intended concept?

## Inputs to collect first

1. **Scope** — whole game, prologue only, Chapter 1 only, or a specific file/change?
2. **Mode** — static source review (fast) or live playthrough (slower, checks actual UI)?
3. **Persona** — novice player (default), casual gamer, accessibility tester, or domain expert?

If the user did not specify, default to: **whole game, static source review, novice player**.

## Step 1: Read the current game state

Read these files every time:

- `src/app/game/page.tsx` — game shell and components
- `src/app/game/script.ts` — story scenes and dialogue
- `src/app/game/logic.ts` — prologue perceptron puzzle logic
- `src/app/game/chapter1.ts` — Chapter 1 records-audit data
- `src/app/game/game.css` — styles and animations
- `docs/game/lovable-prompt.md` — original design brief

Then run the existing tests so you know the baseline:

```bash
npx vitest run src/app/game
```

If tests fail, note the failures in the final report under "Baseline failures" and continue the review.

## Step 2: Decide the review mode

### Mode A — Static source review

Use this when the user wants fast feedback without running a browser.

1. Walk through the script step by step as if you were a first-time player.
2. Trace each interaction through `page.tsx` to confirm it is wired correctly.
3. Verify each puzzle has a reachable solution by reading the logic.
4. Score each axis using the rubrics in `/assets/`.
5. Call out specific lines of dialogue, puzzle states, or UI labels with file paths and line numbers.

### Mode B — Live playthrough

Use this when the user wants interaction feedback.

1. Start the dev server: `npm run dev`.
2. Open `http://localhost:3000/game` in a browser using `orca computer`, Playwright, or a manual window.
3. Play from the title screen through the end of the requested scope.
4. Capture:
   - JavaScript console errors
   - Network 404s for assets
   - Visual or layout problems
   - Any place where the player could get stuck
5. Verify these exact interaction paths:
   - Click/tap and Space/Enter advance dialogue one line at a time.
   - Mute/unmute toggles audio.
   - The gate puzzle can be solved and reveals "Open the gate".
   - The records puzzle can be solved and reveals "Continue".
   - The prologue end card continues to Chapter 1.
6. Score each axis using the rubrics in `/assets/`.

If the dev server fails to start or the game crashes on load, stop the review, report the crash, and do not invent a score.

## Step 3: Spawn three parallel sub-agents

Use the `coder` or `general-purpose` subagent type. Send three `Agent` calls in one message.

Pass the same context to all three:

- The scope and mode.
- The persona.
- The file paths above.
- The relevant rubric asset path.
- The user's original request.

### Interaction sub-agent prompt

> You are a third-party QA tester reviewing the REBUILD game in `src/app/game/`. Read `src/app/game/page.tsx` and the relevant puzzle/continuity code. If mode is live, also play the game at `http://localhost:3000/game`.
>
> Evaluate every interaction path a player must take: advancing dialogue, keyboard controls, mute, puzzle controls, success states, chapter transitions, mobile layout, and console/network errors.
>
> Use the checklist in `.agents/skills/rebuild-qa/assets/interaction-checklist.md`. For each item, mark pass/fail/not-tested. Report failures with exact file paths and line numbers, or with reproduction steps for live issues. Distinguish critical blockers from minor friction. Under 400 words.
>
> End with an Interaction score from 1–5 and the one-sentence worst issue.

### Copy sub-agent prompt

> You are a third-party QA tester reviewing the REBUILD game in `src/app/game/`. Read `src/app/game/script.ts` and `docs/game/lovable-prompt.md`.
>
> Evaluate the writing as if you are the persona specified by the parent agent (default: a novice who has never studied AI). Check worldbuilding clarity, character voice, pacing, jargon, and whether each AI concept is explained before it is needed.
>
> Use the scorecard in `.agents/skills/rebuild-qa/assets/copy-scorecard.md`. Quote specific dialogue lines that fail each criterion. Be honest; do not inflate scores. Under 400 words.
>
> End with a Copy score from 1–5 and the one-sentence worst issue.

### Puzzle quality sub-agent prompt

> You are a third-party QA tester reviewing the REBUILD game in `src/app/game/`. Read `src/app/game/logic.ts` and `src/app/game/chapter1.ts` (and `src/app/game/page.tsx` for UI wiring).
>
> Evaluate the gate puzzle and the records puzzle for clarity, solvability, transparency, and teaching value. Verify each has at least one reachable solution and a clear success state.
>
> Use the rubric in `.agents/skills/rebuild-qa/assets/puzzle-quality-rubric.md`. Quote specific rules, labels, or math that are unclear or misleading. Under 400 words.
>
> End with a Puzzle Quality score from 1–5 and the one-sentence worst issue.

## Step 4: Aggregate the reports

Present the three reports under these headings, lightly cleaned but not merged:

```markdown
# REBUILD QA Report — <date>

## Scope
- Mode: <static / live>
- Persona: <novice / gamer / expert / accessibility>
- Baseline tests: <pass / fail with X errors>

## Executive score
- Interaction: X/5
- Copy: X/5
- Puzzle quality: X/5
- Overall: X/5 (average of the three)

## Interaction
<verbatim or lightly cleaned sub-agent report>

## Copy
<verbatim or lightly cleaned sub-agent report>

## Puzzle quality
<verbatim or lightly cleaned sub-agent report>

## Novice comprehension check
- Can the player explain what a perceptron is? <yes / no / unclear>
- Can the player explain why training data matters? <yes / no / unclear>

## Recommended next steps
- <highest-priority fix>
- <second fix>
- <third fix>
```

Do not average the axis scores silently. Show each axis separately, then compute the overall average and state it explicitly.

## Scoring guidance

Apply this to each axis and to the overall average:

- **5** — Excellent, no changes needed.
- **4** — Good, one or two small tweaks.
- **3** — Acceptable, needs specific fixes.
- **2** — Poor, would block release.
- **1** — Broken or misleading.

## Special rules

- Default to the novice-player persona unless told otherwise.
- Flag any AI concept that is explained after it is needed.
- Flag any dialogue that sounds like a textbook instead of a person talking.
- Flag any puzzle that has no clear success state or that can be solved by random clicking.
- If you find a bug, reproduce it and note the exact steps.
- If a requested asset is missing, treat it as a placeholder and evaluate whether the fallback is acceptable.

## Assets

- [assets/interaction-checklist.md](assets/interaction-checklist.md)
- [assets/copy-scorecard.md](assets/copy-scorecard.md)
- [assets/puzzle-quality-rubric.md](assets/puzzle-quality-rubric.md)
