import { useCallback, useState } from "react";
import { type StreakState } from "../utils/gameEngine";
import { loadStreak, saveStreak } from "../utils/storage";

/** Persistent win-streak state; `update` applies a pure transition and saves it. */
export function useStreak(): [StreakState, (transition: (s: StreakState) => StreakState) => void] {
  const [streak, setStreak] = useState<StreakState>(loadStreak);

  const update = useCallback((transition: (s: StreakState) => StreakState) => {
    setStreak((current) => {
      const next = transition(current);
      saveStreak(next);
      return next;
    });
  }, []);

  return [streak, update];
}
