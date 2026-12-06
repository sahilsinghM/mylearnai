# Rebuild — asset generation pack

Generate with your Google AI Pro tools, then save files with the **exact filenames** below.
Images → `public/game/art/` · Audio → `public/game/audio/` · Video → `public/game/video/`
Missing files show a placeholder, so drop them in any order.

Before shipping publicly: check Google's generative AI terms for commercial use of outputs.

---

## 1. Style lock (paste at the start of EVERY image prompt)

> Semi-realistic anime-influenced illustration, cyberpunk noir, night, rain, muted desaturated palette with teal and magenta neon rim light, soft painterly shading, clean linework, cinematic lighting, no text, no logos, no watermark.

## 2. Characters — Nano Banana workflow

1. Generate the **neutral** portrait first (prompt below).
2. For every other expression: upload the neutral image as reference and prompt
   *"Same character, same outfit, same framing and lighting. Change expression to: …"*
3. All portraits: **chest-up bust, facing slightly left, 3:4 portrait, plain dark charcoal background.**

### Mara Kessler — 52, gate operator
Base prompt: *Woman, 52, sharp tired eyes, short grey undercut, deep laugh lines, old navy transit-authority work jacket with a torn-off patch on the shoulder (loose threads), scarred matte-black prosthetic left hand, reading glasses hanging on a chain, faint rain on shoulders.*

| File | Expression |
|---|---|
| `mara-neutral.png` | guarded, appraising |
| `mara-worried.png` | brows drawn, looking off to the side |
| `mara-smirk.png` | one corner of the mouth up, approving |
| `mara-angry.png` | jaw set, glaring |

### Ren — 24, you
Base prompt: *Young adult, 24, androgynous features, messy black hair, dark circles, worn olive work jacket over a hoodie, tool belt strap across the chest, phone screen glow on the face.*

| File | Expression |
|---|---|
| `ren-neutral.png` | quiet, watchful |
| `ren-determined.png` | focused, jaw tight |

### Kenji Sato — 38, night nurse
Base prompt: *Man, 38, exhausted, light stubble, teal hospital scrubs under a cheap rain jacket, clinic lanyard, holding a thermos.*

| File | Expression |
|---|---|
| `sato-tired.png` | exhausted, pleading |
| `sato-relieved.png` | small grateful smile |

### Yui — Ren's sister (seen only as a phone photo)
`yui-photo.png` — *Woman, 27, warm smile, hospital admin badge, casual selfie in daylight, slightly faded like an old phone photo.* (Square 1:1, skip the night/rain part of the style lock.)

### The regulars (one neutral portrait each, same bust framing)
| File | Prompt |
|---|---|
| `okafor.png` | Man, 45, dock worker, hi-vis vest, broad shoulders, calm |
| `lin.png` | Woman, 19, student, oversized headphones, backpack, sleepy |
| `reyes.png` | Man, 33, street-food cook, apron under coat, burn scar on forearm |
| `haas.png` | Man, 71, retired, flat cap, cane, kind eyes |
| `adeyemi.png` | Woman, 29, courier, helmet under arm, braids |
| `novak.png` | Woman, 50, cleaner, uniform tunic, earbuds |
| `clone.png` | Figure with face half-hidden by a hood, too-clean Aurelian-grey coat, cold expression (the cloned-badge inspector) |

## 3. Backgrounds — Nano Banana, 16:9, no people

| File | Prompt |
|---|---|
| `bg-platform.png` | Elevated tram platform at 2am, heavy rain, flickering neon, puddles reflecting signage, an old turnstile gate with a small glowing scanner |
| `bg-gate.png` | Close-up of the tram gate's opened maintenance panel: exposed circuit boards, a cracked screen showing a graph, tools on the ledge |
| `bg-booth.png` | Cramped operator booth: monitors, taped-up cables, old paper logbooks, a mug, rain on the window |

## 4. Music — Lyria (instrumental, no vocals; ask for seamless loops)

| File | Prompt |
|---|---|
| `theme-platform.mp3` | Slow melancholic synthwave ambient, 70 BPM, warm pads, distant rain texture, sparse electric piano, loopable |
| `theme-puzzle.mp3` | Minimal focused electronic pulse, 95 BPM, soft arpeggio, subtle tension, no melody hooks, loopable |
| `sting-solved.mp3` | 4-second hopeful synth resolution chord swell |

## 5. Optional — Veo cold open

`video/cold-open.mp4` — *8 seconds, 16:9. Slow push-in on a rain-soaked elevated tram platform at 2am, neon flicker, an empty tram pulls away, ambient rain sound, no dialogue, no people's faces.* (Same look as the style lock.)

---

## Checklist
19 images · 3 audio · 1 optional video. Start with: `mara-neutral.png`, `bg-platform.png`, `theme-platform.mp3` — those three alone make the opening scene real.
