"use client";

// Catches runtime errors in /game so a crash shows a way back instead of a blank page.
export default function GameError({ unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  return (
    <div className="flex h-dvh flex-col items-center justify-center gap-4 bg-black text-center text-slate-200">
      <p className="font-mono text-sm uppercase tracking-[0.4em] text-fuchsia-300">Signal lost</p>
      <p className="max-w-sm text-slate-400">Something broke on Ninth Street. Your progress in this scene is gone, but the gate is still there.</p>
      <button onClick={unstable_retry} className="rounded-md border border-teal-400/60 px-5 py-2 font-mono text-sm text-teal-200 hover:bg-teal-400/10">
        Try again
      </button>
    </div>
  );
}
