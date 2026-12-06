// Prologue puzzle: Mara's tram gate. A perceptron you tune by hand.
// x = ID card strength (real cards read strong, fakes weak), y = Aurelian threat score. Both 0..1.

export interface Person {
  face: string;   // portrait id: /game/art/<face>.png
  name: string;
  x: number;
  y: number;
  allow: boolean; // Mara's truth: regulars pass, fake ID cards don't
  line: string;
}

export interface Weights {
  w1: number;
  w2: number;
  b: number;
}

export const score = ({ w1, w2, b }: Weights, x: number, y: number) => w1 * x + w2 * y + b;
export const opens = (w: Weights, p: { x: number; y: number }) => score(w, p.x, p.y) > 0;
export const correct = (w: Weights, people: Person[]) => people.filter(p => opens(w, p) === p.allow).length;

// Aurelian's update: trust the threat score, ignore the badge.
export const AURELIAN: Weights = { w1: 0, w2: -1, b: 0.5 };
export const SOLUTION: Weights = { w1: 1, w2: 0, b: -0.5 }; // one known answer, for the self-check

export const QUEUE: Person[] = [
  { face: "sato-tired", name: "Kenji Sato", x: 0.75, y: 0.85, allow: true, line: "If I miss this tram, the clinic lets me go." },
  { face: "okafor", name: "Okafor", x: 0.8, y: 0.3, allow: true, line: "Docks start at three. Same as every night." },
  { face: "lin", name: "Lin", x: 0.65, y: 0.7, allow: true, line: "Exam at nine. Please just open." },
  { face: "reyes", name: "Reyes", x: 0.9, y: 0.55, allow: true, line: "Stall doesn't open itself." },
  { face: "haas", name: "Haas", x: 0.7, y: 0.15, allow: true, line: "Forty years on this line, young one." },
  { face: "adeyemi", name: "Adeyemi", x: 0.85, y: 0.75, allow: true, line: "Six deliveries late. Again." },
  { face: "novak", name: "Novak", x: 0.6, y: 0.4, allow: true, line: "Offices don't clean themselves." },
  { face: "clone", name: "Inspector", x: 0.2, y: 0.1, allow: false, line: "Aurelian compliance. Step aside." },
  { face: "clone", name: "Inspector", x: 0.35, y: 0.2, allow: false, line: "Nothing to see here." },
  { face: "clone", name: "Inspector", x: 0.15, y: 0.3, allow: false, line: "Your gate's working perfectly." },
];
