import type { Passage } from "../data/types";

/** Random source returning a float in [0, 1). Injectable so tests can be deterministic. */
export type Rng = () => number;

export const MIN_ROUND_SIZE = 2;
export const MAX_ROUND_SIZE = 6;
export const ROUND_SIZES = [2, 3, 4, 5, 6] as const;

function randomIndex(length: number, rng: Rng): number {
  return Math.min(length - 1, Math.floor(rng() * length));
}

/** Unbiased Fisher–Yates shuffle (returns a new array). */
export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1, rng);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Picks `count` distinct items uniformly at random (partial Fisher–Yates). */
export function pickRandom<T>(items: readonly T[], count: number, rng: Rng = Math.random): T[] {
  const pool = [...items];
  const take = Math.min(count, pool.length);
  for (let i = 0; i < take; i++) {
    const j = i + randomIndex(pool.length - i, rng);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, take);
}

// ── Sampling ──────────────────────────────────────────────────────────────────

const dealable = new WeakMap<readonly Passage[], readonly Passage[]>();

/**
 * Passages that can be dealt: all but those whose text (ignoring case and punctuation) appears
 * more than once in the work, which no one could place. The build merges such repeats; the few
 * it cannot (long word-for-word parallels) stay readable but are never dealt.
 */
export function dealablePassages(passages: readonly Passage[]): readonly Passage[] {
  const cached = dealable.get(passages);
  if (cached) return cached;
  const key = (p: Passage) => p.text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const counts = new Map<string, number>();
  for (const p of passages) counts.set(key(p), (counts.get(key(p)) ?? 0) + 1);
  const result = passages.filter((p) => counts.get(key(p)) === 1);
  dealable.set(passages, result);
  return result;
}

export interface SampleResult {
  /** The sampled passages in true chronological order (the winning order). */
  sample: Passage[];
  /** Updated set of passage ids already dealt this session for this work. */
  seen: Set<string>;
}

/**
 * Samples `n` distinct passages uniformly from anywhere in the work — no proximity or same-book
 * constraints. Passages not yet seen this session are preferred; once fewer than `n` unseen
 * passages remain, the pool resets (the leftovers are used first, the rest drawn from the full work).
 */
export function samplePassages(
  passages: readonly Passage[],
  n: number,
  seen: ReadonlySet<string> = new Set(),
  rng: Rng = Math.random,
): SampleResult {
  if (n < 1 || n > passages.length) {
    throw new RangeError(`Cannot sample ${n} passages from a pool of ${passages.length}`);
  }
  const fresh = passages.filter((p) => !seen.has(p.id));
  let sample: Passage[];
  let nextSeen: Set<string>;
  if (fresh.length >= n) {
    sample = pickRandom(fresh, n, rng);
    nextSeen = new Set(seen);
  } else {
    const freshIds = new Set(fresh.map((p) => p.id));
    const rest = passages.filter((p) => !freshIds.has(p.id));
    sample = [...fresh, ...pickRandom(rest, n - fresh.length, rng)];
    nextSeen = new Set();
  }
  for (const p of sample) nextSeen.add(p.id);
  sample.sort((a, b) => a.orderIndex - b.orderIndex);
  return { sample, seen: nextSeen };
}

// ── Dealing ───────────────────────────────────────────────────────────────────

/**
 * Deals the starting order: a uniform shuffle of the true order. Any card may already start in
 * its true slot — including the whole hand — so the deal itself never reveals the answer (with a
 * forced derangement, a 2-card round would always be "swap them").
 */
export function dealOrder<T>(solution: readonly T[], rng: Rng = Math.random): T[] {
  return shuffle(solution, rng);
}

// ── Reordering with locked slots ──────────────────────────────────────────────

export function lockedSlots(order: readonly string[], locked: ReadonlySet<string>): Set<number> {
  const slots = new Set<number>();
  order.forEach((id, i) => {
    if (locked.has(id)) slots.add(i);
  });
  return slots;
}

/**
 * Resolves a requested drop slot to a valid unlocked slot. Dropping onto a locked slot skips over
 * it in the drag direction; if there is no unlocked slot beyond it, falls back the other way.
 */
export function snapToUnlockedSlot(size: number, locked: ReadonlySet<number>, from: number, to: number): number {
  const target = Math.max(0, Math.min(size - 1, to));
  if (!locked.has(target)) return target;
  const dir = target > from ? 1 : -1;
  for (let i = target + dir; i >= 0 && i < size; i += dir) if (!locked.has(i)) return i;
  for (let i = target - dir; i >= 0 && i < size; i -= dir) if (!locked.has(i)) return i;
  return from;
}

/**
 * Moves the card at `from` towards slot `to`, shifting only unlocked cards. Locked cards never
 * move: the unlocked cards are treated as their own sub-list threaded around the pinned slots.
 */
export function moveUnlocked(order: readonly string[], locked: ReadonlySet<string>, from: number, to: number): string[] {
  const result = [...order];
  if (from < 0 || from >= order.length || locked.has(order[from])) return result;
  const pinned = lockedSlots(order, locked);
  const target = snapToUnlockedSlot(order.length, pinned, from, to);
  if (target === from) return result;

  const freeSlots = order.map((_, i) => i).filter((i) => !pinned.has(i));
  const freeIds = freeSlots.map((i) => order[i]);
  const fromFree = freeSlots.indexOf(from);
  const toFree = freeSlots.indexOf(target);
  const [moving] = freeIds.splice(fromFree, 1);
  freeIds.splice(toFree, 0, moving);
  freeSlots.forEach((slot, k) => {
    result[slot] = freeIds[k];
  });
  return result;
}

/** The slot the dragged card would land in if dropped now (used for the live "POSITION 03" label). */
export function projectedSlot(order: readonly string[], locked: ReadonlySet<string>, from: number, to: number): number {
  return moveUnlocked(order, locked, from, to).indexOf(order[from]);
}

// ── Hints ─────────────────────────────────────────────────────────────────────

export function unlockedCount(order: readonly string[], locked: ReadonlySet<string>): number {
  return order.filter((id) => !locked.has(id)).length;
}

/** Lock Position is available while at least two cards are still unlocked. */
export function canLockHint(order: readonly string[], locked: ReadonlySet<string>): boolean {
  return unlockedCount(order, locked) >= 2;
}

export interface LockHintResult {
  order: string[];
  locked: Set<string>;
  lockedId: string;
}

/**
 * Lock Position hint: picks a currently misplaced unlocked card (or, if every unlocked card is
 * already right, any unlocked card), moves it into its true slot by shifting only unlocked cards,
 * and pins it there. Returns null when fewer than two cards are unlocked.
 */
export function applyLockHint(
  order: readonly string[],
  solution: readonly string[],
  locked: ReadonlySet<string>,
  rng: Rng = Math.random,
): LockHintResult | null {
  if (!canLockHint(order, locked)) return null;
  const unlocked = order.filter((id) => !locked.has(id));
  const misplaced = unlocked.filter((id) => order.indexOf(id) !== solution.indexOf(id));
  const candidates = misplaced.length > 0 ? misplaced : unlocked;
  const lockedId = candidates[randomIndex(candidates.length, rng)];
  const nextOrder = moveUnlocked(order, locked, order.indexOf(lockedId), solution.indexOf(lockedId));
  return { order: nextOrder, locked: new Set([...locked, lockedId]), lockedId };
}

/** Reveal Location hint: a random card whose location has not been revealed yet, or null. */
export function pickRevealTarget(order: readonly string[], revealed: ReadonlySet<string>, rng: Rng = Math.random): string | null {
  const hidden = order.filter((id) => !revealed.has(id));
  return hidden.length > 0 ? hidden[randomIndex(hidden.length, rng)] : null;
}

// ── Scoring ───────────────────────────────────────────────────────────────────

export interface RoundScore {
  total: number;
  exactMatches: number;
  /** Pairs in the correct relative order. */
  concordantPairs: number;
  totalPairs: number;
  /** Kendall-tau style pairwise accuracy, 0–100 (rounded). */
  orderAccuracy: number;
  /** Per card: where the player put it and where it truly belongs. */
  placements: Record<string, { submittedIndex: number; trueIndex: number }>;
}

export function scoreRound(submitted: readonly string[], solution: readonly string[]): RoundScore {
  const rank = new Map(solution.map((id, i) => [id, i]));
  let exactMatches = 0;
  let concordantPairs = 0;
  const placements: RoundScore["placements"] = {};
  submitted.forEach((id, i) => {
    const trueIndex = rank.get(id) ?? -1;
    if (trueIndex === i) exactMatches++;
    placements[id] = { submittedIndex: i, trueIndex };
    for (let j = i + 1; j < submitted.length; j++) {
      if ((rank.get(submitted[j]) ?? -1) > trueIndex) concordantPairs++;
    }
  });
  const n = submitted.length;
  const totalPairs = (n * (n - 1)) / 2;
  return {
    total: n,
    exactMatches,
    concordantPairs,
    totalPairs,
    orderAccuracy: totalPairs === 0 ? 100 : Math.round((concordantPairs / totalPairs) * 100),
    placements,
  };
}

export type RoundOutcome = "win" | "assisted" | "wrong";

export function classifyRound(score: Pick<RoundScore, "exactMatches" | "total">, hintsUsed: number): RoundOutcome {
  if (score.exactMatches !== score.total) return "wrong";
  return hintsUsed === 0 ? "win" : "assisted";
}

// ── Win streaks ───────────────────────────────────────────────────────────────

export interface StreakState {
  currentStreak: number;
  bestStreak: number;
}

export const INITIAL_STREAK: StreakState = { currentStreak: 0, bestStreak: 0 };

/** Using any hint breaks the current streak immediately; the best streak is preserved. */
export function applyHintToStreak(state: StreakState): StreakState {
  return { currentStreak: 0, bestStreak: state.bestStreak };
}

/**
 * Applies a submitted round. Only a perfect, hint-free round increments the streak (and may raise
 * the best). An assisted perfect round leaves the streak at 0; a wrong order resets it to 0.
 */
export function applyRoundToStreak(
  state: StreakState,
  round: { exactMatches: number; total: number; hintsUsed: number },
): StreakState {
  if (classifyRound(round, round.hintsUsed) === "win") {
    const currentStreak = state.currentStreak + 1;
    return { currentStreak, bestStreak: Math.max(state.bestStreak, currentStreak) };
  }
  return { currentStreak: 0, bestStreak: state.bestStreak };
}

/** Two-digit tabular index label: 1 → "01". */
export function slotLabel(index: number): string {
  return String(index + 1).padStart(2, "0");
}
