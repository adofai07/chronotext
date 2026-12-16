import { Moon, Sun } from "lucide-react";
import { useLocale } from "../i18n/locale";
import { LOCALES } from "../i18n/strings";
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
  const { locale, setLocale, t } = useLocale();
  return (
    <header className="rule-b">
      <div className="mx-auto grid max-w-[1400px] grid-cols-12 items-end gap-x-6 px-4 py-5 sm:px-6 lg:px-10">
        <div className="col-span-12 sm:col-span-6 lg:col-span-4">
          <button type="button" onClick={onHome} className="group text-left" aria-label={t.home}>
            <span className="display block text-[2rem] sm:text-[2.6rem]">
              CHRONO <span className="text-[var(--accent)]">//</span> TEXT
            </span>
          </button>
        </div>
        <p className="micro hidden text-muted lg:col-span-3 lg:block">
          {t.tagline[0]}
          <br />
          {t.tagline[1]}
        </p>
        <div className="col-span-12 mt-4 flex items-stretch justify-between gap-0 sm:col-span-6 sm:mt-0 sm:justify-end lg:col-span-5">
          <dl className="flex">
            <div className="rule-t flex min-w-[5.5rem] flex-col justify-between border-l border-rule pl-3 pr-4 pt-1.5">
              <dt className="micro text-muted">{t.streak}</dt>
              <dd className="tnum display text-[2rem]" aria-live="polite">
                {pad(streak.currentStreak)}
              </dd>
            </div>
            <div className="rule-t flex min-w-[5.5rem] flex-col justify-between border-l border-rule pl-3 pr-4 pt-1.5">
              <dt className="micro text-muted">{t.best}</dt>
              <dd className="tnum display text-[2rem]">{pad(streak.bestStreak)}</dd>
            </div>
          </dl>
          <div className="ml-2 flex items-end gap-2">
            {/* Each language shows only the works written in it. */}
            <div className="flex border border-ink" role="radiogroup" aria-label={t.language}>
              {LOCALES.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  lang={id}
                  aria-checked={id === locale}
                  onClick={() => setLocale(id)}
                  className={`micro h-[2.625rem] px-3 transition-colors ${id === locale ? "bg-ink text-canvas" : "hover:bg-surface"}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button type="button" className="btn" onClick={onToggleTheme} aria-label={t.themeAction(theme)}>
              {theme === "dark" ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />}
              <span className="hidden sm:inline">{t.themeLabel(theme)}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
