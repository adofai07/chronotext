import { Moon, Sun } from "lucide-react";
import type { StreakState } from "../utils/gameEngine";
import type { Theme } from "../utils/storage";

interface HeaderProps {
  streak: StreakState;
  theme: Theme;
  onToggleTheme: () => void;
  onHome: () => void;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function Header({ streak, theme, onToggleTheme, onHome }: HeaderProps) {
  return (
    <header className="rule-b">
      <div className="mx-auto grid max-w-[1400px] grid-cols-12 items-end gap-x-6 px-4 py-5 sm:px-6 lg:px-10">
        <div className="col-span-12 sm:col-span-7 lg:col-span-4">
          <button type="button" onClick={onHome} className="group text-left" aria-label="CHRONO // TEXT — back to book selection">
            <span className="display block text-[2rem] sm:text-[2.6rem]">
              CHRONO <span className="text-[var(--accent)]">//</span> TEXT
            </span>
          </button>
        </div>
        <p className="micro hidden text-muted lg:col-span-4 lg:block">
          Sort sentences &amp; verses
          <br />
          into the order they appear
        </p>
        <div className="col-span-12 mt-4 flex items-stretch justify-between gap-0 sm:col-span-5 sm:mt-0 sm:justify-end lg:col-span-4">
          <dl className="flex">
            <div className="rule-t flex min-w-[5.5rem] flex-col justify-between border-l border-rule pl-3 pr-4 pt-1.5">
              <dt className="micro text-muted">Streak</dt>
              <dd className="tnum display text-[2rem]" aria-live="polite">
                {pad(streak.currentStreak)}
              </dd>
            </div>
            <div className="rule-t flex min-w-[5.5rem] flex-col justify-between border-l border-rule pl-3 pr-4 pt-1.5">
              <dt className="micro text-muted">Best</dt>
              <dd className="tnum display text-[2rem]">{pad(streak.bestStreak)}</dd>
            </div>
          </dl>
          <button
            type="button"
            className="btn ml-2 self-end"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />}
            {theme === "dark" ? "Light" : "Dark"}
          </button>
        </div>
      </div>
    </header>
  );
}
