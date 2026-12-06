// Generate REBUILD game art with Nano Banana (Gemini image API).
// Usage:  npx tsx --env-file=.env.local scripts/gen-assets.ts mara-neutral [more ids...]
//         npx tsx --env-file=.env.local scripts/gen-assets.ts all        (skips files that exist)
// Add --force to regenerate. Set IMAGE_MODEL to override the model.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const MODEL = process.env.IMAGE_MODEL ?? "gemini-3-pro-image";
const OUT = "public/game/art";
const KEY = process.env.GEMINI_API_KEY;
if (!KEY) throw new Error("GEMINI_API_KEY missing from .env.local");

const STYLE =
  "Semi-realistic anime-influenced illustration, cyberpunk noir, night, rain, muted desaturated palette with teal and magenta neon rim light, soft painterly shading, clean linework, cinematic lighting, no text, no logos, no watermark.";
const BUST = "Chest-up bust portrait, facing slightly left, plain dark charcoal background.";
const SAME = "Same character, same face, same outfit, same framing, same lighting and art style as the reference image. Change only the expression to:";

const MARA = "Woman, 52, sharp tired eyes, short grey undercut, deep laugh lines, old navy transit-authority work jacket with a torn-off patch on the shoulder (loose threads), scarred matte-black prosthetic left hand, reading glasses hanging on a chain, faint rain on shoulders.";
const REN = "Young adult, 24, androgynous features, messy black hair, dark circles under the eyes, worn olive work jacket over a hoodie, tool belt strap across the chest, phone screen glow on the face.";
const SATO = "Man, 38, exhausted, light stubble, teal hospital scrubs under a cheap rain jacket, clinic lanyard, holding a thermos.";

type Asset = { prompt: string; aspect: "3:4" | "16:9" | "1:1"; ref?: string };
const portrait = (desc: string): Asset => ({ prompt: `${STYLE} ${BUST} ${desc}`, aspect: "3:4" });
const expression = (ref: string, expr: string): Asset => ({ prompt: `${SAME} ${expr}`, aspect: "3:4", ref });
const bg = (desc: string): Asset => ({ prompt: `${STYLE} Wide establishing background, no people. ${desc}`, aspect: "16:9" });

const ASSETS: Record<string, Asset> = {
  "mara-neutral": portrait(`${MARA} Expression: guarded, appraising.`),
  "mara-worried": expression("mara-neutral", "worried — brows drawn, looking off to the side."),
  "mara-smirk": expression("mara-neutral", "a slight approving smirk, one corner of the mouth up."),
  "mara-angry": expression("mara-neutral", "angry — jaw set, glaring."),
  "ren-neutral": portrait(`${REN} Expression: quiet, watchful.`),
  "ren-determined": expression("ren-neutral", "determined — focused, jaw tight."),
  "sato-tired": portrait(`${SATO} Expression: exhausted, pleading.`),
  "sato-relieved": expression("sato-tired", "relieved — a small grateful smile."),
  "yui-photo": { prompt: "Casual daylight phone selfie of a woman, 27, warm smile, hospital admin badge clipped to her shirt, slightly faded like an old phone photo, semi-realistic anime-influenced illustration, no text.", aspect: "1:1" },
  okafor: portrait("Man, 45, dock worker, hi-vis vest, broad shoulders, calm expression."),
  lin: portrait("Woman, 19, student, oversized headphones around neck, backpack straps, sleepy expression."),
  reyes: portrait("Man, 33, street-food cook, apron under a coat, burn scar on forearm, wry expression."),
  haas: portrait("Man, 71, retired, flat cap, hand on a cane, kind eyes."),
  adeyemi: portrait("Woman, 29, courier, helmet under arm, braids, impatient expression."),
  novak: portrait("Woman, 50, cleaner, uniform tunic, earbuds, tired but steady expression."),
  clone: portrait("Figure with the face half-hidden by a hood, too-clean pale grey corporate coat, cold blank expression, faint glowing chip at the collar."),
  "bg-platform": bg("Elevated tram platform at 2am, heavy rain, flickering neon signs, puddles reflecting light, an old turnstile gate with a small glowing scanner."),
  "bg-gate": bg("Close-up of a tram gate's opened maintenance panel: exposed circuit boards, a cracked small screen showing a graph, tools on the ledge."),
  "bg-booth": bg("Cramped gate operator booth: old monitors, taped-up cables, paper logbooks, a coffee mug, rain on the window."),
};

async function generate(id: string) {
  const a = ASSETS[id];
  if (!a) throw new Error(`Unknown asset "${id}". Known: ${Object.keys(ASSETS).join(", ")}`);
  const parts: object[] = [{ text: a.prompt }];
  if (a.ref) {
    const refPath = `${OUT}/${a.ref}.png`;
    if (!existsSync(refPath)) throw new Error(`${id} needs ${a.ref}.png first`);
    const bytes = readFileSync(refPath); // API may return JPEG even though we save as .png
    const mime = bytes[0] === 0xff && bytes[1] === 0xd8 ? "image/jpeg" : "image/png";
    parts.push({ inline_data: { mime_type: mime, data: bytes.toString("base64") } });
  }
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": KEY!, "content-type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: a.aspect } },
    }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`${id}: HTTP ${res.status} ${json.error?.message ?? ""}`);
  const img = json.candidates?.[0]?.content?.parts?.find((p: { inlineData?: { data: string } }) => p.inlineData)?.inlineData;
  if (!img) throw new Error(`${id}: no image returned (${json.candidates?.[0]?.finishReason ?? "unknown reason"})`);
  writeFileSync(`${OUT}/${id}.png`, Buffer.from(img.data, "base64"));
  console.log(`✓ ${id}.png (${img.mimeType})`);
}

// ---------- cutouts: green-screen the portrait with Nano Banana, then key it to a transparent PNG ----------
const GREEN_DIR = "assets-src/green";
const GREEN_PROMPT =
  "Keep the character exactly identical: same face, hair, clothes, pose, framing, colors and art style. Replace the ENTIRE background with a flat, solid, pure chroma-key green (#00FF00). No gradient, no shadows on the background, no signs, no rain, no props behind the character.";

async function greenScreen(id: string) {
  const src = readFileSync(`${OUT}/${id}.png`);
  const mime = src[0] === 0xff && src[1] === 0xd8 ? "image/jpeg" : "image/png";
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": KEY!, "content-type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: GREEN_PROMPT }, { inline_data: { mime_type: mime, data: src.toString("base64") } }] }],
      generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "3:4" } },
    }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`${id}: HTTP ${res.status} ${json.error?.message ?? ""}`);
  const img = json.candidates?.[0]?.content?.parts?.find((p: { inlineData?: { data: string } }) => p.inlineData)?.inlineData;
  if (!img) throw new Error(`${id}: no image returned`);
  mkdirSync(GREEN_DIR, { recursive: true });
  writeFileSync(`${GREEN_DIR}/${id}.png`, Buffer.from(img.data, "base64"));
}

// Green dominance → alpha, with despill on the soft edge.
// ponytail: simple hue-free key; fine for flat #00FF00, upgrade to a matting model if hair edges look bad.
async function key(id: string) {
  const sharp = (await import("sharp")).default;
  const { data, info } = await sharp(`${GREEN_DIR}/${id}.png`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const dom = g - Math.max(r, b); // how much greener than anything else
    const a = Math.max(0, Math.min(1, 1 - (dom - 40) / 60)); // dom ≤ 40 → opaque, ≥ 100 → transparent
    data[i + 3] = Math.round(a * 255);
    if (dom > 10) data[i + 1] = Math.max(r, b); // despill green fringe
  }
  await sharp(data, { raw: info }).png().toFile(`${OUT}/${id}.png`);
  console.log(`✓ cutout ${id}.png`);
}

const PORTRAITS = Object.keys(ASSETS).filter(id => !id.startsWith("bg-") && id !== "yui-photo");

if (process.argv[2] === "cutout") {
  const ids = process.argv.slice(3).filter(a => !a.startsWith("--"));
  (async () => {
    for (const id of ids.length ? ids : PORTRAITS) {
      try {
        if (!existsSync(`${GREEN_DIR}/${id}.png`)) await greenScreen(id);
        await key(id);
      } catch (e) { console.error(`✗ ${(e as Error).message}`); }
    }
  })();
} else main();

function main() {
const args = process.argv.slice(2);
const force = args.includes("--force");
const ids = args.includes("all") ? Object.keys(ASSETS) : args.filter(a => !a.startsWith("--"));
mkdirSync(OUT, { recursive: true });
(async () => {
  for (const id of ids) {
    if (!force && existsSync(`${OUT}/${id}.png`)) { console.log(`- ${id}.png exists, skipping`); continue; }
    try { await generate(id); } catch (e) { console.error(`✗ ${(e as Error).message}`); }
  }
})();
}
