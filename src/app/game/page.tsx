"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import { AURELIAN, QUEUE, correct, opens, score, type Person, type Weights } from "./logic";
import { INTRO, NAMES, OUTRO, CH1_INTRO, CH1_OUTRO, type Line, type Scene } from "./script";
import { RECORDS, correctCount, isSolved, learnedPatterns, type Verdict } from "./chapter1";
import "./game.css";

type Phase = "title" | "intro" | "puzzle" | "outro" | "end" | "ch1-intro" | "ch1-puzzle" | "ch1-outro" | "ch1-end";

const art = (id: string) => `/game/art/${id}.png`;
const f = (n: number) => (n < 0 ? "−" : "") + Math.abs(n).toFixed(2);
// signed term for the math card: "+ 0.50" / "− 0.50", never "+ −0.50"
const term = (n: number) => (n < 0 ? "− " : "+ ") + Math.abs(n).toFixed(2);

// ---------- shared pieces ----------

function Portrait({ id, label, className = "" }: { id: string; label: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-b from-slate-700 to-slate-900 font-mono text-slate-300 ${className}`}>
        {label.charAt(0)}
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element -- user-supplied assets, may be missing
  return <img src={art(id)} alt={label} onError={() => setFailed(true)} className={cn("object-cover object-top", className)} />;
}

function Backdrop({ bg, dim = 0.35 }: { bg: string; dim?: number }) {
  return (
    <>
      <div
        className="absolute inset-0"
        style={{ background: `url(${art(bg)}) center/cover, radial-gradient(ellipse at 50% 30%, #13202b, #050608 70%)` }}
      />
      <div className="absolute inset-0" style={{ background: `rgb(0 0 0 / ${dim})` }} />
      <div className="game-rain" />
    </>
  );
}

// ---------- visual-novel scene ----------

function DialogueBox({ line, onNext }: { line: Line; onNext: () => void }) {
  const [n, setN] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? line.text.length : 0,
  );
  const done = n >= line.text.length;
  const advance = () => (done ? onNext() : setN(line.text.length));

  useEffect(() => {
    if (done) return;
    const t = setInterval(() => setN(v => v + 1), 22);
    return () => clearInterval(t);
  }, [done]);

  // Keyboard lives on window only; the box is a div, so a keypress can't also fire a button click (that skipped lines).
  const advanceRef = useRef(advance);
  useEffect(() => { advanceRef.current = advance; });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); advanceRef.current(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const text = line.text.slice(0, n);
  const hint = <span className={`font-mono text-xs text-teal-400 ${done ? "animate-pulse" : "opacity-0"}`}>▼</span>;

  if (line.card) {
    return (
      <div onClick={advance} className="absolute inset-0 z-20 flex cursor-pointer flex-col items-center justify-center gap-6 bg-black/85 px-8">
        <p className="max-w-2xl text-center text-2xl leading-relaxed text-slate-100 md:text-3xl">{text}</p>
        {hint}
      </div>
    );
  }

  const isNarration = line.who === "narration";
  const right = line.who === "ren";
  return (
    <div onClick={advance}
      className="absolute bottom-5 left-1/2 z-10 w-[min(900px,94vw)] -translate-x-1/2 cursor-pointer rounded-lg border border-teal-400/40 bg-black/80 p-5 backdrop-blur-sm">
      {NAMES[line.who] && (
        <div className={`absolute -top-3 rounded px-2 py-0.5 font-mono text-xs font-semibold uppercase tracking-wider text-black ${right ? "right-5 bg-sky-300" : "left-5 bg-teal-400"}`}>
          {NAMES[line.who]}
        </div>
      )}
      <p className={`min-h-[3.5rem] text-lg leading-relaxed ${isNarration ? "text-center italic text-slate-300" : "text-slate-100"} ${line.mono ? "font-mono not-italic text-teal-300" : ""} ${right ? "text-right" : ""}`}>
        {text}
      </p>
      <div className="absolute bottom-2 right-4">{hint}</div>
    </div>
  );
}

function Actor({ line, side, speaking }: { line: Line; side: "left" | "right"; speaking: boolean }) {
  return (
    <div className={`absolute bottom-0 h-[78vh] max-w-[46vw] portrait:bottom-[25vh] portrait:h-[52vh] portrait:max-w-[48vw] portrait:[mask-image:linear-gradient(to_top,transparent,black_15%)] transition-[filter,opacity] duration-300 [aspect-ratio:3/4]
      ${side === "left" ? "left-[1vw] -scale-x-100" : "right-[1vw]"}
      ${speaking ? "" : "brightness-[0.4] saturate-50"}`}>
      <Portrait key={line.face} id={line.face!} label={NAMES[line.who]}
        className="game-portrait-in h-full w-full object-contain object-bottom text-7xl drop-shadow-[0_0_30px_rgba(0,0,0,0.8)]" />
    </div>
  );
}

function ScenePlayer({ scene, onDone }: { scene: Scene; onDone: () => void }) {
  const [idx, setIdx] = useState(0);
  const [reply, setReply] = useState<Line | null>(null);
  const step = scene.steps[idx];

  const next = () => {
    setReply(null);
    if (idx + 1 >= scene.steps.length) onDone();
    else setIdx(idx + 1);
  };

  const line: Line | null = reply ?? ("choice" in step ? null : step);
  // Who is on stage: the latest face for each side, up to this moment.
  const history = [...(scene.steps.slice(0, idx + 1).filter(s => !("choice" in s)) as Line[]), ...(reply ? [reply] : [])];
  const latest = (pred: (l: Line) => boolean) => [...history].reverse().find(l => l.face && pred(l));
  const left = latest(l => l.who === "mara" || l.who === "sato");
  const right = latest(l => l.who === "ren");

  return (
    <div className="relative h-full w-full">
      <Backdrop bg={scene.bg} />

      {left && <Actor line={left} side="left" speaking={line?.who === left.who} />}
      {right && <Actor line={right} side="right" speaking={line ? line.who === "ren" : true} />}

      {line?.who === "phone" && (
        <div className="game-portrait-in absolute left-1/2 top-[12vh] z-10 w-64 -translate-x-1/2 rounded-3xl border border-slate-600 bg-slate-950 p-4 shadow-2xl">
          <div className="mb-3 flex items-center gap-3">
            <Portrait id={line.face ?? "yui-photo"} label="Yui" className="h-10 w-10 rounded-full text-sm" />
            <span className="font-mono text-xs text-slate-400">Yui (your sister) · 2:13 a.m.</span>
          </div>
          <div className="rounded-2xl rounded-tl-sm bg-slate-800 px-3 py-2 text-sm text-slate-100">
            {line.text.replace(/^Yui:\s*/, "")}
          </div>
        </div>
      )}

      {line ? (
        <DialogueBox key={`${idx}-${reply ? "r" : "l"}`} line={line} onNext={next} />
      ) : (
        "choice" in step && (
          <div className="absolute bottom-8 left-1/2 z-10 flex w-[min(600px,92vw)] -translate-x-1/2 flex-col gap-3">
            <span className="text-center font-mono text-xs uppercase tracking-widest text-slate-400">What do you say?</span>
            {step.choice.map(c => (
              <button key={c.text} onClick={() => setReply(c.reply)}
                className="rounded-lg border border-sky-300/50 bg-black/80 px-5 py-3 text-left text-slate-100 hover:bg-sky-950/60">
                {c.text}
              </button>
            ))}
          </div>
        )
      )}
    </div>
  );
}

// ---------- gate puzzle ----------

const S = 300;
const CELLS = 24;
const px = (v: number) => v * S;
const py = (v: number) => (1 - v) * S;

function Slider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm text-slate-300">{label}</span>
      <span className="flex items-center gap-3">
        <input type="range" min={-2} max={2} step={0.05} value={value}
          onChange={e => onChange(Number(e.target.value))} className="h-8 flex-1 accent-teal-400" />
        <span className="w-14 text-right font-mono text-sm tabular-nums text-slate-100">{f(value)}</span>
      </span>
    </label>
  );
}

function Puzzle({ onDone, muted, setMusicPaused }: { onDone: () => void; muted: boolean; setMusicPaused: (p: boolean) => void; }) {
  const [w, setW] = useState<Weights>(AURELIAN);
  const [sel, setSel] = useState<Person>(QUEUE[0]);
  const [showHint, setShowHint] = useState(false);
  const got = correct(w, QUEUE);
  const solved = got === QUEUE.length;
  const z = score(w, sel.x, sel.y);
  const set = (k: keyof Weights) => (v: number) => {
    setW({ ...w, [k]: v });
    setShowHint(false);
  };

  useEffect(() => {
    if (solved) return;
    const t = setTimeout(() => setShowHint(true), 45000);
    return () => clearTimeout(t);
  }, [w, sel, solved]);

  useEffect(() => {
    if (!solved) { setMusicPaused(false); return; }
    setMusicPaused(true);
    const sting = new Audio("/game/audio/sting-solved.mp3");
    sting.muted = muted;
    sting.play().catch(() => {});
    const t = setTimeout(() => sting.pause(), 5000);
    return () => { clearTimeout(t); sting.pause(); setMusicPaused(false); };
  }, [solved, muted, setMusicPaused]);

  return (
    <div className="relative h-full w-full overflow-y-auto">
      <Backdrop bg="bg-gate" dim={0.75} />
      <div className="relative mx-auto flex max-w-6xl flex-col gap-5 p-5 md:p-8">
        <header className="flex flex-wrap items-center gap-x-4 gap-y-2 pr-10">
          <Portrait id="mara-neutral" label="Mara" className="h-12 w-12 rounded-full text-lg ring-1 ring-teal-400/50" />
          <div className="min-w-[14rem] flex-1">
            <p className="text-slate-200">
              {solved ? "“That's it. Everyone's where they should be. Open it up.”" : "“Move the sliders. My regulars should get through, the inspectors shouldn't. Tap anyone to see their numbers.”"}
            </p>
            {showHint && !solved && <p className="mt-1 text-sm italic text-fuchsia-300">“Their threat score. Do you actually trust it?”</p>}
          </div>
          <span className={`font-mono text-xl tabular-nums sm:text-2xl ${solved ? "text-teal-300" : "text-slate-100"}`}>Gate fixed: {got}/{QUEUE.length}</span>
        </header>

        <div className="grid gap-6 lg:grid-cols-[220px_auto_1fr]">
          {/* queue */}
          <ul className="flex flex-row flex-wrap gap-2 lg:flex-col">
            {QUEUE.map((p, i) => {
              const open = opens(w, p);
              const ok = open === p.allow;
              return (
                <li key={i}>
                  <button onClick={() => setSel(p)} aria-pressed={sel === p}
                    aria-label={`${p.name}: gate says ${open ? "open" : "stop"}, ${ok ? "correct" : "wrong"}`}
                    className={`flex w-full items-center gap-2 rounded-md border px-2 py-1 text-left transition-all duration-700 ${sel === p ? "border-teal-400" : "border-slate-700"} ${solved && p.allow ? "translate-x-6 opacity-40" : ""} bg-black/50`}>
                    <Portrait id={p.face} label={p.name} className="h-8 w-8 shrink-0 rounded-full text-xs" />
                    <span className="flex-1 truncate text-xs text-slate-200">{p.name}</span>
                    <span className={`font-mono text-[10px] ${open ? "text-emerald-400" : "text-rose-400"}`}>{open ? "OPEN" : "STOP"}</span>
                    <span className="w-3 font-mono text-[10px]" aria-label={ok ? "correct" : "wrong"}>{ok ? "✓" : "✗"}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* decision map */}
          <figure className={`flex flex-col gap-1 overflow-x-auto rounded-lg p-1 transition-all duration-700 ${solved ? "bg-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.35)]" : ""}`}>
            <svg width={S} height={S} viewBox={`0 0 ${S} ${S}`} className="min-w-[300px] rounded-lg border border-slate-700 bg-black/60" role="img"
              aria-label={`${got} of ${QUEUE.length} people handled correctly`}>
              {Array.from({ length: CELLS * CELLS }, (_, i) => {
                const cx = (i % CELLS + 0.5) / CELLS, cy = (Math.floor(i / CELLS) + 0.5) / CELLS;
                return <rect key={i} x={px(cx) - S / CELLS / 2} y={py(cy) - S / CELLS / 2} width={S / CELLS} height={S / CELLS}
                  fill={opens(w, { x: cx, y: cy }) ? "rgb(16 185 129 / 0.16)" : "rgb(244 63 94 / 0.13)"} />;
              })}
              {QUEUE.map((p, i) => {
                const ok = opens(w, p) === p.allow;
                const color = p.allow ? "rgb(52 211 153)" : "rgb(251 113 133)";
                const props = { onClick: () => setSel(p), style: { cursor: "pointer" }, fill: ok ? color : "transparent", stroke: color, strokeWidth: 2 };
                return (
                  <g key={i}>
                    {p.allow ? <circle cx={px(p.x)} cy={py(p.y)} r={7} {...props} />
                      : <rect x={px(p.x) - 6} y={py(p.y) - 6} width={12} height={12} {...props} />}
                    {sel === p && <circle cx={px(p.x)} cy={py(p.y)} r={12} fill="none" stroke="white" strokeOpacity={0.7} />}
                  </g>
                );
              })}
            </svg>
            <figcaption className="font-mono text-[10px] leading-4 text-slate-400">
              ● should pass · ■ inspector, should be stopped · solid = gate gets them right<br />
              green = gate opens · red = gate stays shut · → ID card · ↑ threat score
            </figcaption>
          </figure>

          {/* controls + math (first on small screens: the instruction is "move the sliders") */}
          <div className="order-first flex flex-col gap-5 lg:order-none">
            <div className="flex flex-col gap-3 rounded-lg border border-slate-700 bg-black/60 p-4">
              <Slider label="How much the ID card counts" value={w.w1} onChange={set("w1")} />
              <Slider label="How much the threat score counts" value={w.w2} onChange={set("w2")} />
              <Slider label="Starting lean (below 0, the gate leans shut)" value={w.b} onChange={set("b")} />
            </div>

            <div className="flex gap-4 rounded-lg border border-slate-700 bg-black/60 p-4">
              <Portrait key={sel.face + sel.line} id={sel.face} label={sel.name} className="h-24 w-[4.5rem] shrink-0 rounded-md text-2xl" />
              <div className="flex flex-col gap-1 font-mono text-sm">
                <span className="text-slate-400">{sel.name} · ID card {sel.x} · threat score {sel.y}</span>
                <span className="font-sans italic text-slate-200">“{sel.line}”</span>
                <span className="mt-1 text-slate-100">z = {f(w.w1)}·{sel.x} {term(w.w2)}·{sel.y} {term(w.b)} = <strong>{f(z)}</strong> → {z > 0 ? "OPEN" : "STOP"}</span>
                <span className={z > 0 ? "text-emerald-400" : "text-rose-400"}>
                  {(z > 0) === sel.allow ? "correct" : <span className="text-rose-300">(wrong) {sel.allow ? "they should get through" : "they should be stopped"}</span>}
                </span>
              </div>
            </div>

            {solved && (
              <button onClick={onDone} className="self-end rounded-md bg-teal-400 px-5 py-2 font-medium text-black">
                Open the gate →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- chapter 1 records puzzle ----------

function RecordsPuzzle({ onDone, muted, setMusicPaused }: { onDone: () => void; muted: boolean; setMusicPaused: (p: boolean) => void; }) {
  const [verdicts, setVerdicts] = useState<Record<string, Verdict>>({});
  const solved = isSolved(verdicts);
  const got = correctCount(verdicts);
  const patterns = learnedPatterns(verdicts);

  useEffect(() => {
    if (!solved) { setMusicPaused(false); return; }
    setMusicPaused(true);
    const sting = new Audio("/game/audio/sting-solved.mp3");
    sting.muted = muted;
    sting.play().catch(() => {});
    const t = setTimeout(() => sting.pause(), 5000);
    return () => { clearTimeout(t); sting.pause(); setMusicPaused(false); };
  }, [solved, muted, setMusicPaused]);

  const toggle = (id: string) => {
    setVerdicts(v => ({ ...v, [id]: v[id] === "remove" ? "keep" : "remove" }));
  };

  return (
    <div className="relative h-full w-full overflow-y-auto">
      <Backdrop bg="bg-booth" dim={0.75} />
      <div className="relative mx-auto flex max-w-6xl flex-col gap-5 p-5 md:p-8">
        <header className="flex flex-wrap items-center gap-x-4 gap-y-2 pr-10">
          <Portrait id="mara-neutral" label="Mara" className="h-12 w-12 rounded-full text-lg ring-1 ring-teal-400/50" />
          <p className="min-w-[14rem] flex-1 text-slate-200">
            {solved
              ? "“Clean data, clean model. Now we can see what it actually learned.”"
              : "“Read each record. Keep the fair ones. Remove anything that teaches the machine a grudge.”"}
          </p>
          <span className={`font-mono text-xl tabular-nums sm:text-2xl ${solved ? "text-teal-300" : "text-slate-100"}`}>Records right: {got}/{RECORDS.length}</span>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          {/* records */}
          <div className="flex flex-col gap-3">
            {RECORDS.map(r => {
              const verdict = verdicts[r.id] ?? "keep";
              const ok = (r.biased && verdict === "remove") || (!r.biased && verdict === "keep");
              return (
                <div key={r.id}
                  className={`flex items-start gap-3 rounded-lg border p-3 transition-colors ${ok ? "border-slate-700 bg-black/50" : "border-rose-500/50 bg-rose-950/20"}`}>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-800 font-mono text-sm text-slate-300">
                    {r.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-100">{r.name}</span>
                      <span className="font-mono text-xs text-slate-400">{r.job} · {r.district}</span>
                      {r.union && <span className="rounded bg-fuchsia-900/40 px-1.5 py-0.5 text-[10px] text-fuchsia-300">union</span>}
                      <span className={`rounded px-1.5 py-0.5 text-[10px] ${r.label === "fired" ? "bg-rose-900/40 text-rose-300" : "bg-emerald-900/40 text-emerald-300"}`}>{r.label}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-300">{r.note}</p>
                  </div>
                  <button onClick={() => toggle(r.id)}
                    className={`shrink-0 rounded-md border px-3 py-1.5 text-xs font-medium ${verdict === "remove" ? "border-rose-400 bg-rose-400/20 text-rose-200" : "border-emerald-400/50 bg-emerald-400/10 text-emerald-200"}`}>
                    {verdict === "remove" ? "Removed" : "Kept"}
                  </button>
                </div>
              );
            })}
          </div>

          {/* model preview */}
          <div className="flex flex-col gap-4 rounded-lg border border-slate-700 bg-black/60 p-4">
            <h3 className="font-mono text-xs uppercase tracking-widest text-slate-400">What the model learns</h3>
            <div className="flex flex-col gap-3">
              {patterns.map(p => (
                <div key={p.feature}>
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>{p.feature}</span>
                    <span className="font-mono">{(p.rate * 100).toFixed(0)}% fired</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-800">
                    <div className="h-full rounded-full bg-fuchsia-500 transition-all" style={{ width: `${p.rate * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              The model copies the patterns it sees. If you keep biased records, it learns that union members or Dockside workers are risks.
            </p>
            {solved && (
              <button onClick={onDone} className="mt-2 self-end rounded-md bg-teal-400 px-5 py-2 font-medium text-black">
                Continue →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- game shell ----------

const MUSIC: Partial<Record<Phase, string>> = {
  intro: INTRO.music,
  puzzle: "theme-puzzle",
  outro: OUTRO.music,
  "ch1-intro": CH1_INTRO.music,
  "ch1-puzzle": "theme-puzzle",
  "ch1-outro": CH1_OUTRO.music,
};

const FADE_MS = 1200;

function useGameAudio(muted: boolean, track: string | undefined, paused: boolean) {
  const active = useRef<HTMLAudioElement[]>([]);

  const mutedRef = useRef(muted);

  // Mute toggles apply in place; they must not rerun the track effect (that restarted the song).
  useEffect(() => {
    mutedRef.current = muted;
    for (const el of active.current) el.muted = muted;
  }, [muted]);

  // Stop everything only when the game unmounts; per-run cleanup would cut the crossfade.
  useEffect(() => () => { for (const el of active.current) { el.pause(); el.src = ""; } }, []);

  useEffect(() => {
    if (!track || paused) {
      for (const el of active.current) {
        const start = el.volume;
        const t0 = performance.now();
        const fade = (now: number) => {
          const p = Math.min(1, Math.max(0, (now - t0) / FADE_MS)); // rAF time can precede t0
          el.volume = start * (1 - p);
          if (p < 1) requestAnimationFrame(fade);
          else { el.pause(); el.src = ""; }
        };
        requestAnimationFrame(fade);
      }
      active.current = [];
      return;
    }

    const src = `/game/audio/${track}.mp3`;
    if (active.current[0]?.src.endsWith(src)) return; // already playing this track

    for (const el of active.current) {
      const start = el.volume;
      const t0 = performance.now();
      const fade = (now: number) => {
        const p = Math.min(1, Math.max(0, (now - t0) / FADE_MS)); // rAF time can precede t0
        el.volume = start * (1 - p);
        if (p < 1) requestAnimationFrame(fade);
        else { el.pause(); el.src = ""; }
      };
      requestAnimationFrame(fade);
    }

    const next = new Audio(src);
    next.loop = true;
    next.muted = mutedRef.current;
    next.volume = 0;
    next.play().catch(() => {});
    active.current = [next];
    const t0 = performance.now();
    const fadeIn = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - t0) / FADE_MS)); // rAF time can precede t0
      next.volume = p;
      if (p < 1) requestAnimationFrame(fadeIn);
    };
    requestAnimationFrame(fadeIn);
  }, [track, paused]);
}

export default function GamePage() {
  const [phase, setPhase] = useState<Phase>("title");
  const [muted, setMuted] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem("rebuild-muted") === "true";
  });
  const [musicPaused, setMusicPaused] = useState(false);
  const track = MUSIC[phase];

  useGameAudio(muted, track, musicPaused);

  useEffect(() => {
    if (typeof window !== "undefined") window.localStorage.setItem("rebuild-muted", String(muted));
  }, [muted]);

  return (
    <main className="fixed inset-0 overflow-hidden bg-black text-slate-100">
      {phase === "title" && (
        <div className="relative flex h-full flex-col items-center justify-center gap-6">
          <Backdrop bg="bg-platform" dim={0.6} />
          <h1 className="relative font-mono text-6xl font-bold tracking-[0.3em] text-teal-300 md:text-8xl">REBUILD</h1>
          <p className="relative font-mono text-sm uppercase tracking-[0.4em] text-fuchsia-300">Prologue · Ninth Street</p>
          <button onClick={() => setPhase("intro")}
            className="relative mt-6 rounded-md border border-teal-400/60 px-8 py-3 font-mono uppercase tracking-widest text-teal-200 hover:bg-teal-400/10">
            Begin
          </button>
          <p className="relative font-mono text-[10px] text-slate-500">headphones recommended · click or space to advance</p>
        </div>
      )}
      {phase === "intro" && <ScenePlayer scene={INTRO} onDone={() => setPhase("puzzle")} />}
      {phase === "puzzle" && <Puzzle muted={muted} setMusicPaused={setMusicPaused} onDone={() => setPhase("outro")} />}
      {phase === "outro" && <ScenePlayer scene={OUTRO} onDone={() => setPhase("end")} />}
      {phase === "end" && (
        <div className="relative flex h-full flex-col items-center justify-center gap-4 text-center">
          <Backdrop bg="bg-booth" dim={0.8} />
          <p className="relative font-mono text-sm uppercase tracking-[0.4em] text-slate-400">End of prologue</p>
          <h2 className="relative text-3xl">Chapter 1: The Threat Score</h2>
          <p className="relative max-w-md text-slate-400">What you just built has a name: a <span className="text-teal-300">perceptron</span>. It&apos;s the simplest building block of AI. Modern AI is millions of these, stacked together.</p>
          <div className="relative mt-4 flex gap-3">
            <button onClick={() => setPhase("title")} className="rounded-md border border-slate-600 px-5 py-2 font-mono text-sm">Play again</button>
            <button onClick={() => setPhase("ch1-intro")} className="rounded-md border border-teal-400/60 px-5 py-2 font-mono text-sm text-teal-200 hover:bg-teal-400/10">Continue →</button>
          </div>
        </div>
      )}
      {phase === "ch1-intro" && <ScenePlayer scene={CH1_INTRO} onDone={() => setPhase("ch1-puzzle")} />}
      {phase === "ch1-puzzle" && <RecordsPuzzle muted={muted} setMusicPaused={setMusicPaused} onDone={() => setPhase("ch1-outro")} />}
      {phase === "ch1-outro" && <ScenePlayer scene={CH1_OUTRO} onDone={() => setPhase("ch1-end")} />}
      {phase === "ch1-end" && (
        <div className="relative flex h-full flex-col items-center justify-center gap-4 text-center">
          <Backdrop bg="bg-booth" dim={0.8} />
          <p className="relative font-mono text-sm uppercase tracking-[0.4em] text-slate-400">End of Chapter 1</p>
          <h2 className="relative text-3xl">Chapter 2: The Black Box</h2>
          <p className="relative max-w-md text-slate-400">You cleaned the training data. But Aurelian&apos;s model still scores people it was never trained on. The next question is: how?</p>
          <button onClick={() => setPhase("title")} className="relative mt-4 rounded-md border border-slate-600 px-5 py-2 font-mono text-sm">Play again</button>
        </div>
      )}

      {phase !== "title" && (
        <button onClick={() => setMuted(m => !m)} aria-label={muted ? "Unmute" : "Mute"}
          className="absolute right-4 top-4 z-10 rounded-full bg-black/60 p-2 text-slate-300">
          {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      )}
    </main>
  );
}
