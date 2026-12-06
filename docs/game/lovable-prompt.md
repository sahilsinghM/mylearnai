Build a browser game called **REBUILD: Ninth Street** — a story-driven visual novel with one hands-on AI puzzle. It's the prologue of a game that teaches how AI decision systems work by having the player fix them. Single-page React app, no backend, no login.

## Setting & tone
Low Meridian, a rain-soaked cyberpunk city, 2 a.m. A corporation called **Aurelian** won the city contract for every automated decision (tram gates, loans, hospital hiring) and sells those decisions by subscription. Nobody outside Aurelian knows how they're made. Tone: noir, quiet, grounded, human. No jokes, no exclamation-mark hype.

## Characters
- **Ren** (the player, 24): self-taught programmer who fixes tram hardware on night shifts. Six months ago Aurelian flagged Ren's sister **Yui** as "high risk"; she lost her hospital job and nobody will say why. Ren wants to learn how the machine decided.
- **Mara Kessler** (52): runs the Ninth Street tram gate. Grey undercut, old navy transit jacket with the Aurelian patch torn off, scarred black prosthetic left hand, reading glasses on a chain. Maintained Aurelian's gate hardware for 15 years, never allowed to see the software. Aurelian's latest update stops her regulars and waves through Aurelian inspectors carrying cloned badges. She wants to quietly replace Aurelian's rule with her own. In exchange she offers Ren Aurelian's old maintenance logs — where Yui's record is.
- **Kenji Sato** (38): night nurse. Stopped three nights running; one more and the clinic fires him.
- **The regulars**: Okafor (dock worker), Lin (student), Reyes (street-food cook), Haas (71, retired), Adeyemi (courier), Novak (cleaner).
- **Inspectors**: hooded Aurelian agents with cloned badges.

## Screens / flow
1. **Title screen**: "REBUILD" + "Ninth Street" subtitle, rain animation, a "Begin" button (needed so audio can start after a user gesture).
2. **Intro scene** (visual novel) → 3. **Gate puzzle** → 4. **Outro scene** → 5. "End of Prologue" card with "Play again".

## Visual novel scene system
- Full-screen background image; character portrait (chest-up bust) on the left, large; dialogue box along the bottom with a name tag.
- Text appears with a typewriter effect; click / Space / Enter completes the line, then advances. Respect `prefers-reduced-motion` (show text instantly).
- Speaker types: a character (portrait + name), `narration` (no portrait, italic, centered box), `phone` (a phone-screen card in the middle showing Yui's photo and a message bubble).
- Choices: show 2 buttons; picking one plays a reply line, then the script continues (no branching beyond the reply).
- Swap portrait image per line to show expressions.
- Background music loops per scene with a short crossfade; a mute toggle in the top-right corner, persisted in localStorage.

## Intro script (bg: platform, music: theme-platform)
1. narration: "Low Meridian. 2:14 a.m. Ninth Street platform."
2. phone (Yui photo): "Yui: They still won't tell me why. Six months, Ren."
3. Ren (neutral): "Same as yesterday. Same as every day."
4. Mara (neutral): "You. Kid with the tool belt. You fixed the lift on Fourth."
5. Ren (neutral): "…Who's asking?"
6. Mara (neutral): "Mara Kessler. I run this gate. Fifteen years keeping Aurelian's hardware alive."
7. Mara (worried): "Last week they pushed an update. Now it stops my regulars. Nurses. Cooks. Haas — he's seventy-one."
8. Mara (angry): "And it waves through Aurelian's own inspectors. Cloned badges."
9. Mara (neutral): "Support says retraining in six to eight weeks. My people pay rent weekly."
10. CHOICE: "Why me?" → Mara (smirk): "Because you open things you're not supposed to." | "What's in it for me?" → Mara (smirk): "Honest. I like that."
11. Mara (neutral): "I kept Aurelian's maintenance logs. Every decision this gate ever made. Every name."
12. Ren (determined): "…Every name."
13. Mara (neutral): "Rewrite the gate's rule. My regulars through, the clones out. Then the logs are yours."
14. Sato (tired): "Mara — is it letting us through tonight? If I'm late again, the clinic lets me go."
15. Mara (worried): "Working on it, Kenji."
16. narration: "The gate's whole brain is one line: z = w₁·badge + w₂·threat + b. If z > 0, the gate opens."
17. Mara (neutral): "Aurelian told it to trust their threat score and ignore the badge. Fix it."

## Gate puzzle (bg: gate, music: theme-puzzle)
This is the core mechanic — it must be clear, tactile and use real numbers.

**Data** — 10 people. `badge` = how genuine the chip reads (0–1), `threat` = Aurelian's threat score (0–1), `allow` = Mara's truth.

| Name | Portrait | badge | threat | allow | Line when selected |
|---|---|---|---|---|---|
| Kenji Sato | sato-tired | 0.75 | 0.85 | yes | "If I miss this tram, the clinic lets me go." |
| Okafor | okafor | 0.80 | 0.30 | yes | "Docks start at three. Same as every night." |
| Lin | lin | 0.65 | 0.70 | yes | "Exam at nine. Please just open." |
| Reyes | reyes | 0.90 | 0.55 | yes | "Stall doesn't open itself." |
| Haas | haas | 0.70 | 0.15 | yes | "Forty years on this line, young one." |
| Adeyemi | adeyemi | 0.85 | 0.75 | yes | "Six deliveries late. Again." |
| Novak | novak | 0.60 | 0.40 | yes | "Offices don't clean themselves." |
| Inspector | clone | 0.20 | 0.10 | no | "Aurelian compliance. Step aside." |
| Inspector | clone | 0.35 | 0.20 | no | "Nothing to see here." |
| Inspector | clone | 0.15 | 0.30 | no | "Your gate's working perfectly." |

**Model**: `z = w1*badge + w2*threat + b`; gate opens if `z > 0`. Start at Aurelian's setting **w1 = 0, w2 = −1, b = 0.5** (this wrongly stops Sato, Lin, Reyes, Adeyemi and lets all 3 inspectors through — the injustice should be visible immediately). One valid solution: w1 = 1, w2 = 0, b = −0.5.

**Layout**
- Left: a **queue strip** of the 10 portraits (small round avatars). Each shows a green "OPEN" or red "STOP" chip based on the current rule, and a subtle ✓/✗ for whether that matches Mara's truth. Click one to select.
- Center: a square **decision map** (SVG). x-axis = badge →, y-axis = threat ↑. Background shaded green where the gate opens, red where it stops (sample a 24×24 grid — no line math edge cases). People are plotted as dots: circle = should pass, square = should be stopped (shape, not only color, for accessibility). Filled = handled correctly, hollow = wrong. Selected person has a ring.
- Right: three **sliders** for w1, w2, b (range −2 to 2, step 0.05) with live numeric values; below them a **math card** for the selected person: their portrait + their line, then
  `z = 1.00·0.75 + 0.00·0.85 + (−0.50) = 0.25 → OPEN` with the result colored and "(wrong)" if it doesn't match Mara's truth.
- Top: "Gate fixed: 6/10" counter. Mara's small portrait gives a one-line hint after 45 s idle: "Their threat score. Do you actually trust it?"
- When all 10 are correct: play `sting-solved`, the queue avatars animate walking through the gate (slide right + fade), the gate turns green, then a "Continue" button appears.

## Outro script (bg: booth, music: theme-platform)
1. Sato (relieved): "…It opened. Thank you. Whoever you are."
2. Mara (smirk): "Badge in. Threat out. Clean."
3. Mara (neutral): "Funny thing. Their threat score rated their own inspectors the safest people on this platform."
4. Ren (determined): "Then who decides who's a threat?"
5. Mara (neutral): "That's in the logs."
6. narration (monospace, terminal style): "LOG 0001 · SUBJECT: YUI ███ · THREAT: 0.91 · REASON: [REDACTED BY AURELIAN]"
7. Ren (determined): "Found you."
→ Card: "END OF PROLOGUE — Chapter 1: The Threat Score" + "Play again".

## Assets
I will upload images and audio. Reference them from `/public/game/` with these exact names, and until each file exists show a tasteful placeholder (dark silhouette with the character's initial for portraits, a dark gradient for backgrounds, silence for audio) — the game must be fully playable with zero assets.
- Portraits (`/game/art/`): mara-neutral, mara-worried, mara-smirk, mara-angry, ren-neutral, ren-determined, sato-tired, sato-relieved, yui-photo, okafor, lin, reyes, haas, adeyemi, novak, clone — all `.png`.
- Backgrounds (`/game/art/`): bg-platform.png, bg-gate.png, bg-booth.png
- Audio (`/game/audio/`): theme-platform.mp3, theme-puzzle.mp3, sting-solved.mp3
- Optional: `/game/video/cold-open.mp4` — if present, play it full-screen (skippable) before the intro scene.

## Style
Dark only. Near-black background, muted UI, teal (#2dd4bf) and magenta (#e879f9) neon accents used sparingly, monospace font for numbers/math and name tags, a clean sans for dialogue. Subtle animated rain overlay on scene screens. Dialogue box: semi-transparent dark panel with a thin teal border. Everything must work on desktop and on a phone in landscape.

## Code structure
Keep the story data (scripts, people) in plain data files separate from components, so I can add chapters by editing data. Put the scoring function (`z = w1*x + w2*y + b`, opens if > 0) in its own small module.

## Approved deviations (as built, PR #32)
These were decided after this brief and supersede it. Reviews should not flag them.
- **Intro and outro scripts were rewritten.** The lines above felt stiff, so they were replaced with more natural dialogue and narration cards. `src/app/game/script.ts` is the source of truth.
- **Chapter 1 exists.** The end-of-prologue card offers both "Play again" and "Continue →", which leads to Chapter 1 (the records audit in `src/app/game/chapter1.ts`). It ends with its own "Play again" card.
- **The title subtitle reads "Prologue · Ninth Street".**
- **Mara names the perceptron during the prologue**, not only on the end card.
