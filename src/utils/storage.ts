import { CATALOG, type WorkMeta } from "../data";
import { LOCALES, localesWithWorks, type Locale } from "../i18n/strings";
import { INITIAL_STREAK, type StreakState } from "./gameEngine";

const STATS_KEY = "chrono-text:streak";
const THEME_KEY = "chrono-text:theme";
const LOCALE_KEY = "chrono-text:locale";

export type Theme = "light" | "dark";

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable (private mode, blocked site data); the game still works in memory.
  }
}

export function loadStreak(): StreakState {
  const raw = read(STATS_KEY);
  if (!raw) return INITIAL_STREAK;
  try {
    const parsed = JSON.parse(raw) as Partial<StreakState>;
    const current = Number.isFinite(parsed.currentStreak) ? Math.max(0, Math.floor(parsed.currentStreak!)) : 0;
    const best = Number.isFinite(parsed.bestStreak) ? Math.max(0, Math.floor(parsed.bestStreak!)) : 0;
    return { currentStreak: current, bestStreak: Math.max(best, current) };
  } catch {
    return INITIAL_STREAK;
  }
}

export function saveStreak(state: StreakState): void {
  write(STATS_KEY, JSON.stringify(state));
}

export function loadTheme(): Theme {
  const stored = read(THEME_KEY);
  if (stored === "light" || stored === "dark") return stored;
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function saveTheme(theme: Theme): void {
  write(THEME_KEY, theme);
}

/**
 * The interface language the viewer chose; on a first visit, one other than English if the browser lists its language
 * at all (the one it ranks highest when it lists several), else English. Only interfaces with works in `works` count,
 * so none opens on an empty catalog: a choice saved for one without works falls back to English, and a browser's
 * preference for one is passed over until its works are built.
 */
export function loadLocale(works: WorkMeta[] = CATALOG): Locale {
  const offered = localesWithWorks(works).map(({ id }) => id);
  const saved = read(LOCALE_KEY);
  const stored = LOCALES.find(({ id }) => id === saved)?.id;
  if (stored) return offered.includes(stored) ? stored : "en";
  const preferred = typeof navigator !== "undefined" ? (navigator.languages ?? [navigator.language]) : [];
  for (const tag of preferred) {
    const primary = tag.split("-")[0].toLowerCase();
    const match = offered.find((id) => id !== "en" && id === primary);
    if (match) return match;
  }
  return "en";
}

export function saveLocale(locale: Locale): void {
  write(LOCALE_KEY, locale);
}

const READING_KEY = (workId: string) => `chrono-text:reading:${workId}`;

/** Last section this viewer read in a work (0 when unknown). */
export function loadReadingPosition(workId: string): number {
  const value = Number(read(READING_KEY(workId)));
  return Number.isInteger(value) && value >= 0 ? value : 0;
}

export function saveReadingPosition(workId: string, section: number): void {
  write(READING_KEY(workId), String(section));
}
