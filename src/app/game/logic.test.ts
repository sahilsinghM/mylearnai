import { expect, it } from "vitest";
import { AURELIAN, QUEUE, SOLUTION, correct, opens } from "./logic";
import { INTRO, OUTRO, CH1_INTRO, CH1_OUTRO } from "./script";
import { RECORDS, correctCount, isSolved, type Verdict } from "./chapter1";

it("prologue gate: Aurelian's rule fails Sato and lets clones in; the solution fixes everyone", () => {
  const sato = QUEUE.find(p => p.name === "Kenji Sato")!;
  expect(opens(AURELIAN, sato)).toBe(false);
  expect(QUEUE.filter(p => !p.allow).every(p => opens(AURELIAN, p))).toBe(true);
  expect(correct(SOLUTION, QUEUE)).toBe(QUEUE.length);
});

it("scripts are non-empty and every choice has a reply", () => {
  for (const scene of [INTRO, OUTRO, CH1_INTRO, CH1_OUTRO]) {
    expect(scene.steps.length).toBeGreaterThan(0);
    for (const s of scene.steps) if ("choice" in s) expect(s.choice.every(c => c.reply.text)).toBe(true);
  }
});

it("chapter 1 records: removing all biased records solves the audit", () => {
  const verdicts = Object.fromEntries(RECORDS.map(r => [r.id, r.biased ? "remove" : "keep"])) as Record<string, Verdict>;
  expect(isSolved(verdicts)).toBe(true);
  expect(correctCount(verdicts)).toBe(RECORDS.length);
});

it("chapter 1 records: keeping a biased record leaves the puzzle unsolved", () => {
  const biased = RECORDS.find(r => r.biased)!;
  const verdicts = Object.fromEntries(RECORDS.map(r => [r.id, r.id === biased.id ? "keep" : (r.biased ? "remove" : "keep")])) as Record<string, Verdict>;
  expect(isSolved(verdicts)).toBe(false);
});

it("chapter 1 records: only removing the biased ones solves it (untouched = kept, as the UI shows)", () => {
  const verdicts = Object.fromEntries(RECORDS.filter(r => r.biased).map(r => [r.id, "remove"])) as Record<string, Verdict>;
  expect(isSolved(verdicts)).toBe(true);
  expect(correctCount(verdicts)).toBe(RECORDS.length);
});
