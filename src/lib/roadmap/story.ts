// The Rebuild — story layer for the master roadmap.
// Setting: Low Meridian, 2091. Aurelian rents sealed intelligence by the token.
// Keeper: "Lovelace" (inspired by Ada Lovelace — codename only, never invented quotes).
// The Feed: Aurelian's marketing stream, voiced by founder Cassius Vale (original character).
// Discovery cards are factual: real papers, real years, no fabricated quotes.

export const ERAS: Record<number, string> = {
  1: "Salvage",
  2: "Signal",
  3: "Burn",
  4: "Glass",
  5: "The Vault",
  6: "Ghosts",
  7: "The Grid",
};

// How Lovelace speaks. Feeds the tutor persona prompt and guides copywriting.
export const KEEPER_RULES: string[] = [
  "Never lets a machine be called magic. Everything decomposes into steps.",
  "Never says “good” or “right”. Names exactly what you proved, or what is still unproven.",
  "When you're stuck, asks one question that points at the gap. Gives the answer only after two failed attempts.",
  "Says “I don't know” when it doesn't, then says how you'd find out. Certainty is the Feed's voice, not hers.",
  "Three sentences maximum per turn. No exclamation marks.",
];

export interface NodeStory {
  brief: string;        // Lovelace's mission briefing
  feed: string;         // the misconception, as Aurelian marketing
  mission: string;      // concrete, verifiable output
  shard: string;        // Predecessor's note; {{...}} marks corrupted spans (UI renders as ▓, keeps text for screen readers)
  discovery: { cite: string; year: number };
  onProof: string;      // Lovelace's one line when proof lands
  onInsert?: string;    // when the adaptation agent sends the learner back here
}

// ponytail: 3 pilot nodes; write the other 30 after users react to these.
export const NODE_STORIES: Record<string, NodeStory> = {
  "linear-algebra": {
    brief:
      "Every model in this city is matrices multiplied together. Aurelian would rather you didn't know that. Start here.",
    feed: "Aurelian Recall™ understands meaning the way you do.",
    mission:
      "Implement matrix multiplication and cosine similarity from scratch in plain Python. Match NumPy to 1e-6. Then rank 10 word vectors by similarity to “city”.",
    shard:
      "the {{whole Recall}} product is cosine similarity on {{embeddings}}. checked it twice.",
    discovery: { cite: "Cayley, A Memoir on the Theory of Matrices", year: 1858 },
    onProof: "“Understands meaning” was a dot product. You can compute one now.",
    onInsert: "Your dot products are guesswork. Back to Salvage. Then return.",
  },

  "self-attention": {
    brief:
      "Old sequence models read one token at a time and lost the start by the end. Aurelian's stack doesn't. You want to know why.",
    feed: "Aurelian Glass™: proprietary contextual intelligence. Beyond human understanding.",
    mission:
      "Implement scaled dot-product attention in under 50 lines of PyTorch. Plot the weights for “The animal didn't cross the street because it was tired” — show what “it” attends to.",
    shard:
      "skipped the √d scaling. softmax saturated at d=512 and the gradients {{went flat}}. don't.",
    discovery: { cite: "Vaswani et al., Attention Is All You Need — public the whole time", year: 2017 },
    onProof: "That's what “beyond understanding” was hiding, and now you understand it.",
  },

  "agent-architectures": {
    brief:
      "An agent is a loop: the model picks a tool, reads the result, decides again. Aurelian sells theirs as colleagues.",
    feed: "Aurelian Ghosts™ think, so you don't have to.",
    mission:
      "Build a reason-act loop in under 100 lines with two tools (calculator, file search). Log every step. Show one run where it recovers from a failing tool call.",
    shard:
      "no step limit. it looped {{4,000}} times on one bad tool error and burned the {{whole}} budget. cap it.",
    discovery: { cite: "Yao et al., ReAct: Synergizing Reasoning and Acting in Language Models", year: 2022 },
    onProof: "A ghost is a while-loop with a budget. You've written one.",
  },
};
