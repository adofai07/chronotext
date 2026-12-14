import { describe, expect, it } from "vitest";
import type { Passage } from "../data/types";
import {
  dealablePassages,
  applyHintToStreak,
  applyLockHint,
  applyRoundToStreak,
  canLockHint,
  classifyRound,
  dealOrder,
  moveUnlocked,
  pickRevealTarget,
  projectedSlot,
  samplePassages,
  scoreRound,
  snapToUnlockedSlot,
  type Rng,
} from "./gameEngine";

/** Small deterministic PRNG (mulberry32) so failures are reproducible. */
function seeded(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makePassages(count: number, books = ["Genesis", "Acts"]): Passage[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `p${i + 1}`,
    orderIndex: i + 1,
    bookTitle: books[Math.floor((i * books.length) / count)],
    chapterOrSection: `Section ${i + 1}`,
    locationPercent: (i / (count - 1)) * 100,
    text: `Passage ${i + 1}`,
  }));
}

describe("dealOrder", () => {
  it("is a permutation of the solution", () => {
    const rng = seeded(1);
    for (let n = 2; n <= 6; n++) {
      const solution = Array.from({ length: n }, (_, i) => `c${i}`);
      for (let trial = 0; trial < 200; trial++) expect([...dealOrder(solution, rng)].sort()).toEqual([...solution].sort());
    }
  });

  it("allows cards to start in their true slots, so 2-card rounds are not a forced swap", () => {
    const rng = seeded(2);
    const deals = Array.from({ length: 2000 }, () => dealOrder(["a", "b"], rng).join(""));
    const alreadySorted = deals.filter((d) => d === "ab").length;
    expect(alreadySorted).toBeGreaterThan(850); // ~50% each way
    expect(alreadySorted).toBeLessThan(1150);
  });

  it("reaches every one of the 24 orders of 4 roughly uniformly", () => {
    const rng = seeded(3);
    const counts = new Map<string, number>();
    for (let i = 0; i < 4800; i++) {
      const key = dealOrder([0, 1, 2, 3], rng).join("");
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    expect(counts.size).toBe(24);
    for (const count of counts.values()) expect(count).toBeGreaterThan(120); // expected 200
  });
});

describe("samplePassages (unrestricted full-span sampling)", () => {
  it("returns N distinct passages in true chronological order", () => {
    const pool = makePassages(30);
    const { sample } = samplePassages(pool, 6, new Set(), seeded(4));
    expect(new Set(sample.map((p) => p.id)).size).toBe(6);
    const order = sample.map((p) => p.orderIndex);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it("draws from anywhere in the work: both extremes and cross-book pairs occur", () => {
    const pool = makePassages(30);
    const rng = seeded(5);
    let hitFirst = false;
    let hitLast = false;
    let crossBook = false;
    let sameBook = false;
    const counts = new Map<string, number>();
    for (let i = 0; i < 3000; i++) {
      const { sample } = samplePassages(pool, 2, new Set(), rng);
      for (const p of sample) counts.set(p.id, (counts.get(p.id) ?? 0) + 1);
      hitFirst ||= sample.some((p) => p.id === "p1");
      hitLast ||= sample.some((p) => p.id === "p30");
      if (sample[0].bookTitle !== sample[1].bookTitle) crossBook = true;
      else sameBook = true;
    }
    expect(hitFirst && hitLast && crossBook && sameBook).toBe(true);
    // Uniform: each passage expected 200 times; allow generous statistical slack.
    for (const count of counts.values()) expect(count).toBeGreaterThan(120);
    expect(counts.size).toBe(30);
  });

  it("prioritises unseen passages, then resets the pool when exhausted", () => {
    const pool = makePassages(10);
    const rng = seeded(6);
    let seen = new Set<string>();
    const dealt: string[] = [];
    for (let round = 0; round < 3; round++) {
      const result = samplePassages(pool, 3, seen, rng);
      dealt.push(...result.sample.map((p) => p.id));
      seen = result.seen;
    }
    expect(new Set(dealt).size).toBe(9); // three rounds of 3 never repeat within the pool
    const fourth = samplePassages(pool, 3, seen, rng);
    const leftover = pool.find((p) => !dealt.includes(p.id))!;
    expect(fourth.sample.map((p) => p.id)).toContain(leftover.id);
    expect(fourth.seen.size).toBe(3); // pool reset: only this round is marked seen
  });

  it("rejects impossible round sizes", () => {
    expect(() => samplePassages(makePassages(3), 4)).toThrow(RangeError);
  });
});

describe("moveUnlocked / drag-reorder skipping locked slots", () => {
  const order = ["a", "b", "c", "d", "e"];

  it("behaves like a plain array move with nothing locked", () => {
    expect(moveUnlocked(order, new Set(), 0, 3)).toEqual(["b", "c", "d", "a", "e"]);
    expect(moveUnlocked(order, new Set(), 4, 1)).toEqual(["a", "e", "b", "c", "d"]);
  });

  it("keeps locked cards pinned while neighbours shift around them", () => {
    const locked = new Set(["c"]); // slot 2 is pinned
    expect(moveUnlocked(order, locked, 0, 4)).toEqual(["b", "d", "c", "e", "a"]);
    expect(moveUnlocked(order, locked, 4, 0)).toEqual(["e", "a", "c", "b", "d"]);
  });

  it("skips over a locked slot in the drag direction when dropped onto it", () => {
    const locked = new Set(["c"]);
    // Dragging "a" down onto pinned slot 2 lands it in slot 3 instead.
    expect(moveUnlocked(order, locked, 0, 2)).toEqual(["b", "d", "c", "a", "e"]);
    expect(projectedSlot(order, locked, 0, 2)).toBe(3);
    // Dragging "e" up onto pinned slot 2 lands it in slot 1.
    expect(moveUnlocked(order, locked, 4, 2)).toEqual(["a", "e", "c", "b", "d"]);
    expect(projectedSlot(order, locked, 4, 2)).toBe(1);
  });

  it("falls back the other way when the locked slot is at the edge", () => {
    const locked = new Set(["e"]); // last slot pinned
    expect(snapToUnlockedSlot(5, new Set([4]), 0, 4)).toBe(3);
    expect(moveUnlocked(order, locked, 0, 4)).toEqual(["b", "c", "d", "a", "e"]);
  });

  it("skips runs of consecutive locked slots", () => {
    const locked = new Set(["b", "c"]);
    expect(moveUnlocked(order, locked, 0, 1)).toEqual(["d", "b", "c", "a", "e"]);
  });

  it("refuses to move a locked card", () => {
    expect(moveUnlocked(order, new Set(["a"]), 0, 3)).toEqual(order);
  });
});

describe("applyLockHint (lock-position shifting)", () => {
  const solution = ["s1", "s2", "s3", "s4", "s5"];

  it("moves a misplaced card into its true slot and pins it", () => {
    const order = ["s2", "s3", "s4", "s5", "s1"];
    const result = applyLockHint(order, solution, new Set(), () => 0)!;
    const id = result.lockedId;
    expect(result.order.indexOf(id)).toBe(solution.indexOf(id));
    expect(result.locked.has(id)).toBe(true);
    expect([...result.order].sort()).toEqual([...solution].sort());
  });

  it("never disturbs existing locked slots while shifting", () => {
    // s3 already pinned in its true slot (index 2).
    const order = ["s5", "s4", "s3", "s1", "s2"];
    const locked = new Set(["s3"]);
    const rng = seeded(7);
    for (let i = 0; i < 50; i++) {
      const result = applyLockHint(order, solution, locked, rng)!;
      expect(result.order[2]).toBe("s3");
      expect(result.order.indexOf(result.lockedId)).toBe(solution.indexOf(result.lockedId));
      expect(result.lockedId).not.toBe("s3");
    }
  });

  it("can chain until every card is locked in the solution order", () => {
    let order = ["s5", "s1", "s4", "s2", "s3"];
    let locked = new Set<string>();
    const rng = seeded(8);
    while (canLockHint(order, locked)) {
      const result = applyLockHint(order, solution, locked, rng)!;
      // all previously locked cards still sit in their true slots
      for (const id of locked) expect(result.order.indexOf(id)).toBe(solution.indexOf(id));
      order = result.order;
      locked = result.locked;
    }
    expect(order).toEqual(solution);
    expect(applyLockHint(order, solution, locked)).toBeNull();
  });

  it("prefers misplaced cards", () => {
    const order = ["s1", "s2", "s3", "s5", "s4"]; // only s4 and s5 misplaced
    for (const r of [0, 0.5, 0.99]) {
      expect(["s4", "s5"]).toContain(applyLockHint(order, solution, new Set(), () => r)!.lockedId);
    }
  });

  it("is unavailable with a single unlocked card", () => {
    expect(canLockHint(["a", "b"], new Set(["a"]))).toBe(false);
  });
});

describe("pickRevealTarget", () => {
  it("only picks unrevealed cards and returns null when none remain", () => {
    expect(pickRevealTarget(["a", "b", "c"], new Set(["a", "c"]), () => 0.7)).toBe("b");
    expect(pickRevealTarget(["a"], new Set(["a"]))).toBeNull();
  });
});

describe("scoreRound (exact + pairwise)", () => {
  const solution = ["a", "b", "c", "d"];

  it("scores a perfect order", () => {
    const score = scoreRound(solution, solution);
    expect(score.exactMatches).toBe(4);
    expect(score.orderAccuracy).toBe(100);
    expect(score.totalPairs).toBe(6);
  });

  it("scores a fully reversed order as 0% pairwise", () => {
    const score = scoreRound(["d", "c", "b", "a"], solution);
    expect(score.exactMatches).toBe(0);
    expect(score.concordantPairs).toBe(0);
    expect(score.orderAccuracy).toBe(0);
  });

  it("scores a single adjacent swap", () => {
    const score = scoreRound(["b", "a", "c", "d"], solution);
    expect(score.exactMatches).toBe(2);
    expect(score.concordantPairs).toBe(5);
    expect(score.orderAccuracy).toBe(83);
    expect(score.placements.b).toEqual({ submittedIndex: 0, trueIndex: 1 });
  });

  it("separates exact matches from relative order (rotation)", () => {
    const score = scoreRound(["b", "c", "d", "a"], solution);
    expect(score.exactMatches).toBe(0);
    expect(score.orderAccuracy).toBe(50); // 3 of 6 pairs
  });

  it("handles N = 2", () => {
    expect(scoreRound(["b", "a"], ["a", "b"]).orderAccuracy).toBe(0);
    expect(scoreRound(["a", "b"], ["a", "b"]).orderAccuracy).toBe(100);
  });
});

describe("win streaks", () => {
  const perfect = { exactMatches: 4, total: 4 };

  it("a clean win increments the streak and raises the best", () => {
    expect(applyRoundToStreak({ currentStreak: 2, bestStreak: 2 }, { ...perfect, hintsUsed: 0 })).toEqual({
      currentStreak: 3,
      bestStreak: 3,
    });
    expect(applyRoundToStreak({ currentStreak: 1, bestStreak: 5 }, { ...perfect, hintsUsed: 0 })).toEqual({
      currentStreak: 2,
      bestStreak: 5,
    });
  });

  it("a wrong submission resets the streak to 0 and keeps the best", () => {
    expect(applyRoundToStreak({ currentStreak: 4, bestStreak: 6 }, { exactMatches: 2, total: 4, hintsUsed: 0 })).toEqual({
      currentStreak: 0,
      bestStreak: 6,
    });
  });

  it("using a hint resets the current streak immediately and preserves the best", () => {
    expect(applyHintToStreak({ currentStreak: 7, bestStreak: 9 })).toEqual({ currentStreak: 0, bestStreak: 9 });
    expect(applyHintToStreak({ currentStreak: 3, bestStreak: 3 })).toEqual({ currentStreak: 0, bestStreak: 3 });
  });

  it("winning with hints used does not increment the streak", () => {
    const afterHint = applyHintToStreak({ currentStreak: 3, bestStreak: 3 });
    const afterRound = applyRoundToStreak(afterHint, { ...perfect, hintsUsed: 1 });
    expect(afterRound).toEqual({ currentStreak: 0, bestStreak: 3 });
    expect(applyRoundToStreak({ currentStreak: 2, bestStreak: 4 }, { ...perfect, hintsUsed: 2 }).currentStreak).toBe(0);
  });

  it("the next clean win after an assisted round starts again from 1", () => {
    let state = applyHintToStreak({ currentStreak: 5, bestStreak: 5 });
    state = applyRoundToStreak(state, { ...perfect, hintsUsed: 1 });
    state = applyRoundToStreak(state, { ...perfect, hintsUsed: 0 });
    expect(state).toEqual({ currentStreak: 1, bestStreak: 5 });
  });

  it("classifies outcomes", () => {
    expect(classifyRound(perfect, 0)).toBe("win");
    expect(classifyRound(perfect, 1)).toBe("assisted");
    expect(classifyRound({ exactMatches: 3, total: 4 }, 0)).toBe("wrong");
  });
});

describe("dealablePassages", () => {
  it("never deals a passage whose text repeats elsewhere in the work", () => {
    const make = (id: string, orderIndex: number, text: string): Passage => ({ id, orderIndex, bookTitle: "B", chapterOrSection: "C", locationPercent: orderIndex, text });
    const passages = [make("a", 0, "Unique one."), make("b", 1, "The same words!"), make("c", 2, "Unique two."), make("d", 3, "the same words")];
    expect(dealablePassages(passages).map((p) => p.id)).toEqual(["a", "c"]);
    expect(dealablePassages(passages)).toBe(dealablePassages(passages)); // cached per work
  });
});
