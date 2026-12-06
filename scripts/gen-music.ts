// Generate REBUILD music with Lyria (Gemini API). 30-second instrumental clips.
// Usage: npx tsx --env-file=.env.local scripts/gen-music.ts [ids...|all] [--force]
import { existsSync, mkdirSync, writeFileSync } from "node:fs";

const MODEL = process.env.MUSIC_MODEL ?? "lyria-3-clip-preview";
const OUT = "public/game/audio";
const KEY = process.env.GEMINI_API_KEY;
if (!KEY) throw new Error("GEMINI_API_KEY missing from .env.local");

const TRACKS: Record<string, string> = {
  "theme-platform": "Instrumental only, no vocals. Original slow ambient piece in D minor, 68 BPM. Soft evolving synthesizer drones, gentle rain field recording, a few sparse detuned Rhodes notes, distant low sub bass, lonely and calm, no drums.",
  "theme-puzzle": "Instrumental only, no vocals. Minimal focused electronic pulse, 95 BPM, soft repeating arpeggio, subtle tension, no melodic hooks, steady and unobtrusive, seamless loop.",
  "sting-solved": "Instrumental only, no vocals. A single hopeful synth chord swell that resolves in the first four seconds, then fades into near silence.",
};

async function generate(id: string) {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": KEY!, "content-type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: TRACKS[id] }] }] }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`${id}: HTTP ${res.status} ${json.error?.message ?? ""}`);
  const audio = json.candidates?.[0]?.content?.parts?.find((p: { inlineData?: object }) => p.inlineData)?.inlineData;
  if (!audio) throw new Error(`${id}: no audio returned (${json.candidates?.[0]?.finishReason ?? "unknown"})`);
  writeFileSync(`${OUT}/${id}.mp3`, Buffer.from(audio.data, "base64"));
  console.log(`✓ ${id}.mp3 (${audio.mimeType})`);
}

const args = process.argv.slice(2);
const ids = args.includes("all") ? Object.keys(TRACKS) : args.filter(a => !a.startsWith("--"));
mkdirSync(OUT, { recursive: true });
(async () => {
  for (const id of ids) {
    if (!TRACKS[id]) { console.error(`✗ unknown track ${id}`); continue; }
    if (!args.includes("--force") && existsSync(`${OUT}/${id}.mp3`)) { console.log(`- ${id}.mp3 exists, skipping`); continue; }
    try { await generate(id); } catch (e) { console.error(`✗ ${(e as Error).message}`); }
  }
})();
