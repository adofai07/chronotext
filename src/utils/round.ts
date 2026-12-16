import type { Passage, WorkMeta } from "../data/types";
import { dealablePassages, dealOrder, samplePassages, type RoundOutcome, type RoundScore, type Rng } from "./gameEngine";
import { encodePuzzle, PuzzleCodeError, type PuzzleSpec } from "./puzzleCode";

export interface Round {
  /** Monotonic round number (used as a React key so each deal mounts fresh). */
  number: number;
  work: WorkMeta;
  /** Shareable code that reproduces exactly this deal (see utils/puzzleCode.ts). */
  code: string;
  cards: Record<string, Passage>;
  /** Passage ids in true chronological order. */
  solution: string[];
  /** Passage ids in their current slots. */
  order: string[];
  /** Colour token (1–6) per passage id; fixed for the whole round. */
  colorOf: Record<string, number>;
  locked: string[];
  revealed: string[];
  hintsUsed: number;
  phase: "playing" | "submitted";
  submittedOrder: string[] | null;
  score: RoundScore | null;
  outcome: RoundOutcome | null;
}

let roundCounter = 0;

/** Builds a fresh round from passages already in their dealt order. */
function roundFromDeal(work: WorkMeta, dealt: readonly Passage[]): Round {
  const order = dealt.map((p) => p.id);
  return {
    number: ++roundCounter,
    work,
    code: encodePuzzle({ workId: work.id, passageCount: work.passageCount, dealt: dealt.map((p) => p.orderIndex) }),
    cards: Object.fromEntries(dealt.map((p) => [p.id, p])),
    solution: [...dealt].sort((a, b) => a.orderIndex - b.orderIndex).map((p) => p.id),
    order,
    colorOf: Object.fromEntries(order.map((id, i) => [id, i + 1])),
    locked: [],
    revealed: [],
    hintsUsed: 0,
    phase: "playing",
    submittedOrder: null,
    score: null,
    outcome: null,
  };
}

/** Deals a new round: full-span sample, then a uniformly shuffled starting order. */
export function createRound(
  work: WorkMeta,
  passages: readonly Passage[],
  size: number,
  seen: ReadonlySet<string>,
  rng: Rng = Math.random,
): { round: Round; seen: Set<string> } {
  const { sample, seen: nextSeen } = samplePassages(dealablePassages(passages), size, seen, rng);
  return { round: roundFromDeal(work, dealOrder(sample, rng)), seen: nextSeen };
}

/** Recreates the exact round a puzzle code describes (same passages, same starting order). */
export function createRoundFromCode(work: WorkMeta, passages: readonly Passage[], spec: PuzzleSpec): Round {
  if (spec.workId !== work.id) throw new PuzzleCodeError(`This code is for a different work (${spec.workId})`, "other-work");
  if (spec.passageCount !== passages.length) {
    throw new PuzzleCodeError("This code was made with a different version of the book data", "other-data");
  }
  return roundFromDeal(
    work,
    spec.dealt.map((orderIndex) => passages[orderIndex]),
  );
}
