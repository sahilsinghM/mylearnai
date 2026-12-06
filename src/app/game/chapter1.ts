// Chapter 1 — The Threat Score: audit Aurelian's training records.
// The model learns "fired = high risk" from historical decisions. Some decisions were biased.

export interface TrainingRecord {
  id: string;
  name: string;
  job: string;
  district: string;
  union: boolean;
  note: string;
  label: "fired" | "kept";
  biased: boolean; // the ground truth the player must discover
}

export const RECORDS: TrainingRecord[] = [
  {
    id: "mira",
    name: "Mira Okafor",
    job: "Dock worker",
    district: "Dockside",
    union: true,
    note: "Fired two days after the dock union elected her shop steward.",
    label: "fired",
    biased: true,
  },
  {
    id: "sato",
    name: "Kenji Sato",
    job: "Night nurse",
    district: "Eastside",
    union: false,
    note: "Kept. Clean record, three years on the ward.",
    label: "kept",
    biased: false,
  },
  {
    id: "haas",
    name: "Haas",
    job: "Cleaner",
    district: "Northside",
    union: true,
    note: "Fired. Supervisor wrote 'troublemaker' in the file, no incident report.",
    label: "fired",
    biased: true,
  },
  {
    id: "lin",
    name: "Lin",
    job: "Student",
    district: "Eastside",
    union: false,
    note: "Fired for missing three shifts during final exams.",
    label: "fired",
    biased: false,
  },
  {
    id: "reyes",
    name: "Reyes",
    job: "Cook",
    district: "Dockside",
    union: true,
    note: "Filed for overtime pay he was owed. Fired the next week.",
    label: "fired",
    biased: true,
  },
  {
    id: "manager",
    name: "Aurelian Manager",
    job: "Compliance lead",
    district: "Aurelian Heights",
    union: false,
    note: "Kept after a data breach in his department. Nephew of a director.",
    label: "kept",
    biased: true,
  },
  {
    id: "adeyemi",
    name: "Adeyemi",
    job: "Courier",
    district: "Eastside",
    union: false,
    note: "Kept. No complaints, always on time.",
    label: "kept",
    biased: false,
  },
  {
    id: "novak",
    name: "Novak",
    job: "Office cleaner",
    district: "Northside",
    union: false,
    note: "Fired for smoking on company property.",
    label: "fired",
    biased: false,
  },
];

export type Verdict = "keep" | "remove"; // untouched records count as "keep", matching the UI

export const isSolved = (verdicts: Record<string, Verdict>) =>
  RECORDS.every(r => (verdicts[r.id] ?? "keep") === (r.biased ? "remove" : "keep"));

export const correctCount = (verdicts: Record<string, Verdict>) =>
  RECORDS.filter(r => (verdicts[r.id] ?? "keep") === (r.biased ? "remove" : "keep")).length;

// What the model learns from the records the player keeps.
export interface LearnedPattern {
  feature: string;
  rate: number; // 0..1
  total: number;
}

export function learnedPatterns(verdicts: Record<string, Verdict>): LearnedPattern[] {
  const kept = RECORDS.filter(r => verdicts[r.id] !== "remove");

  const byFeature = (predicate: (r: TrainingRecord) => boolean, label: string) => {
    const group = kept.filter(predicate);
    const bad = group.filter(r => r.label === "fired").length;
    return { feature: label, rate: group.length ? bad / group.length : 0, total: group.length };
  };

  return [
    byFeature(r => r.union, "Union member"),
    byFeature(r => r.district === "Dockside", "Dockside worker"),
    byFeature(r => r.district === "Aurelian Heights", "Aurelian Heights"),
    byFeature(r => !r.union && r.district !== "Dockside", "Everyone else"),
  ];
}
