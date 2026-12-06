// Story data. Add chapters by adding scenes here.

export type Who = "ren" | "mara" | "sato" | "narration" | "phone";

export interface Line {
  who: Who;
  face?: string;  // portrait id: /game/art/<face>.png
  text: string;
  mono?: boolean; // terminal-style narration
  card?: boolean; // full-screen story card (no characters)
}

export type Step = Line | { choice: { text: string; reply: Line }[] };

export interface Scene {
  bg: string;    // /game/art/<bg>.png
  music: string; // /game/audio/<music>.mp3
  steps: Step[];
}

export const NAMES: Record<Who, string> = {
  ren: "Ren",
  mara: "Mara",
  sato: "Kenji Sato",
  narration: "",
  phone: "",
};

export const INTRO: Scene = {
  bg: "bg-platform",
  music: "theme-platform",
  steps: [
    { who: "narration", card: true, text: "The city of Low Meridian is run by one company: Aurelian." },
    { who: "narration", card: true, text: "Aurelian's AI decides who gets a job, who gets a loan… even who is allowed on the tram." },
    { who: "narration", card: true, text: "Six months ago, that AI labeled a young woman named Yui \"high risk\". She lost her hospital job. Nobody will tell her why." },
    { who: "narration", card: true, text: "Yui is your sister. You are Ren. You repair machines on the night shift." },
    { who: "narration", card: true, text: "It's 2 a.m. Your shift is over. You're waiting for the last tram home." },
    { who: "phone", face: "yui-photo", text: "Yui: Still nothing from Aurelian. Six months, and they won't even tell me why I was flagged." },
    { who: "ren", face: "ren-neutral", text: "Six months. And nobody can explain why a computer decided my sister was \"high risk\"." },
    { who: "mara", face: "mara-neutral", text: "Hey. You're the one who fixed the elevator on Fourth Street, right?" },
    { who: "ren", face: "ren-neutral", text: "Yeah… why?" },
    { who: "mara", face: "mara-neutral", text: "I'm Mara. I run this station's ticket gate. Fifteen years I've kept it working." },
    { who: "mara", face: "mara-worried", text: "Last week Aurelian updated the gate's software. Since then, it keeps blocking my regulars." },
    { who: "mara", face: "mara-worried", text: "Kenji's a nurse. Haas is seventy-one. These people just need to get to work." },
    { who: "mara", face: "mara-angry", text: "And who does it let through? Aurelian's own inspectors. Carrying fake ID cards." },
    { who: "mara", face: "mara-neutral", text: "I called Aurelian. They said they'd fix it in six to eight weeks. My people can't wait that long." },
    {
      choice: [
        { text: "Why are you telling me?", reply: { who: "mara", face: "mara-smirk", text: "Because you're good with machines. And you don't look like a fan of Aurelian either." } },
        { text: "What do I get out of it?", reply: { who: "mara", face: "mara-smirk", text: "Fair question. I like people who ask it." } },
      ],
    },
    { who: "mara", face: "mara-neutral", text: "When I worked for Aurelian, I kept copies of their records. Everyone their system ever judged. Names, scores, all of it." },
    { who: "ren", face: "ren-determined", text: "Everyone? …Would my sister be in there?" },
    { who: "mara", face: "mara-neutral", text: "If Aurelian scored her, she's in there. Fix my gate, and the records are yours." },
    { who: "sato", face: "sato-tired", text: "Mara, please tell me it's working tonight. If I'm late one more time, I lose my job." },
    { who: "mara", face: "mara-worried", text: "Hang on, Kenji. We're working on it." },
    { who: "mara", face: "mara-neutral", text: "Here's the thing. The gate doesn't actually think. It just adds up a score for each person." },
    { who: "mara", face: "mara-neutral", text: "The engineers had a name for it. Perceptron. Count up what matters, lean harder on some things than others, and it says yes or no. That's all it ever was." },
    { who: "mara", face: "mara-neutral", text: "It looks at two things. First, your ID card. Real cards read strong. Fake ones read weak." },
    { who: "mara", face: "mara-neutral", text: "Second, a \"threat score\" Aurelian gives everyone. Nobody outside Aurelian knows how they calculate it." },
    { who: "mara", face: "mara-neutral", text: "You decide how much each one counts. Add it all up — if the total is above zero, the gate opens." },
    { who: "mara", face: "mara-angry", text: "Right now Aurelian has it trusting only their threat score. It ignores the ID card completely." },
    { who: "ren", face: "ren-determined", text: "So I change how much each thing counts, until the right people get through." },
    { who: "mara", face: "mara-smirk", text: "Exactly. Let's get these people home." },
  ],
};

export const OUTRO: Scene = {
  bg: "bg-booth",
  music: "theme-platform",
  steps: [
    { who: "sato", face: "sato-relieved", text: "It opened… Thank you. I don't even know your name." },
    { who: "ren", face: "ren-neutral", text: "Ren." },
    { who: "sato", face: "sato-relieved", text: "Thank you, Ren. Really." },
    { who: "mara", face: "mara-smirk", text: "Look at that. The ID card counts, the threat score doesn't. Everyone's where they should be." },
    { who: "mara", face: "mara-neutral", text: "But something bothers me. Aurelian's threat score said their inspectors were the safest people on this platform." },
    { who: "mara", face: "mara-angry", text: "The same people carrying fake cards." },
    { who: "ren", face: "ren-determined", text: "So the threat score is just… wrong? Then why does the whole city trust it?" },
    { who: "mara", face: "mara-neutral", text: "Good question. Here. The records. Start looking." },
    { who: "narration", mono: true, text: "RECORD 0001 · NAME: YUI ███ · THREAT SCORE: 0.91 · REASON: HIDDEN BY AURELIAN" },
    { who: "ren", face: "ren-determined", text: "0.91. That's the number that cost her everything. Now I need to find out where it came from." },
  ],
};

export const CH1_INTRO: Scene = {
  bg: "bg-booth",
  music: "theme-platform",
  steps: [
    { who: "narration", card: true, text: "Chapter 1 · The Threat Score" },
    { who: "narration", card: true, text: "Mara's booth. 2:22 a.m." },
    { who: "ren", face: "ren-determined", text: "This number. 0.91. Where does it come from?" },
    { who: "mara", face: "mara-neutral", text: "Aurelian built their threat scorer by feeding it old employment records. 'Fired' meant high risk. 'Kept' meant low risk." },
    { who: "mara", face: "mara-worried", text: "But those records are full of human decisions. Favoritism. Grudges. Union-busting." },
    { who: "ren", face: "ren-neutral", text: "So the machine didn't learn who was dangerous. It learned who the bosses wanted gone." },
    { who: "mara", face: "mara-neutral", text: "Exactly. These are the records they used. Find the ones that should never teach a machine." },
    { who: "narration", card: true, text: "Audit Aurelian's training records. Remove the biased ones." },
  ],
};

export const CH1_OUTRO: Scene = {
  bg: "bg-booth",
  music: "theme-platform",
  steps: [
    { who: "ren", face: "ren-determined", text: "Look. Once we remove the biased records, being a union member stops predicting 'fired'." },
    { who: "mara", face: "mara-smirk", text: "And Dockside workers stop looking like threats. Funny how that works." },
    { who: "ren", face: "ren-neutral", text: "But Yui isn't in this data. She wasn't fired from any of these jobs." },
    { who: "mara", face: "mara-worried", text: "And it didn't stop at those old files. It scores everyone now. Your sister, my regulars, all of us." },
    { who: "phone", face: "yui-photo", text: "Yui: Ren? Are you still at the station?" },
    { who: "ren", face: "ren-determined", text: "Yeah. I'm still here. I haven't found the answer yet, but I'm closer." },
    { who: "phone", face: "yui-photo", text: "Yui: Be careful. Please." },
    { who: "narration", card: true, text: "End of Chapter 1" },
    { who: "narration", card: true, text: "Chapter 2 · The Black Box" },
  ],
};
