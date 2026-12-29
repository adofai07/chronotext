import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { Passage, WorkMeta } from "../data/types";
import { STRINGS, type Locale } from "../i18n/strings";
import type { Round } from "../utils/round";
import { ResultsSummary } from "./ResultsSummary";

// The summary reads the interface language from its context, which only the provider sets; here each test picks it.
const current = vi.hoisted(() => ({ locale: "en" as Locale }));
vi.mock("../i18n/locale", async () => {
  const strings = (await import("../i18n/strings")).STRINGS;
  return { useLocale: () => ({ locale: current.locale, setLocale: () => {}, t: strings[current.locale] }) };
});

const work: WorkMeta = {
  id: "a-work",
  title: "A Work",
  language: "en",
  author: "An Author",
  category: "novels",
  isSeries: false,
  yearLabel: "1900",
  description: "A made-up work.",
  format: "prose",
  passageCount: 3,
  unitCount: 3,
  bookCount: 1,
  books: ["A Work"],
  file: "books/a-work.json",
  bytes: 1024,
};
const passage = (id: string, orderIndex: number, locationPercent: number): Passage => ({
  id,
  orderIndex,
  bookTitle: "A Work",
  chapterOrSection: "Chapter 1",
  locationPercent,
  text: "A sentence.",
});
/** A submitted round of three passages, at 12.4%, 45.5% and 80% of the work, with two of its three pairs in order. */
const round: Round = {
  number: 1,
  work,
  code: "",
  cards: { a: passage("a", 0, 12.4), b: passage("b", 1, 45.5), c: passage("c", 2, 80) },
  solution: ["a", "b", "c"],
  order: ["a", "c", "b"],
  colorOf: { a: 1, b: 2, c: 3 },
  locked: [],
  revealed: [],
  hintsUsed: 0,
  phase: "submitted",
  submittedOrder: ["a", "c", "b"],
  score: { total: 3, exactMatches: 1, concordantPairs: 2, totalPairs: 3, orderAccuracy: 67, placements: {} },
  outcome: "wrong",
};

/** The summary of a round as one locale renders it. */
function markup(locale: Locale, of: Round = round) {
  current.locale = locale;
  return renderToStaticMarkup(createElement(ResultsSummary, { round: of, streak: { currentStreak: 0, bestStreak: 2 }, onNewRound: () => {}, onChangeBook: () => {}, onRead: () => {} }));
}

/** The percentages the summary writes, as one locale renders them: the order accuracy, the bar's range and its name. */
function render(locale: Locale) {
  const t = STRINGS[locale];
  const html = markup(locale);
  const accuracy = html.slice(html.indexOf(`>${t.orderAccuracy}</dt>`)).match(/<dd[^>]*>([^<]*)<\/dd>/)![1];
  return { accuracy, range: html.match(/<span class="tnum">([^<]*)<\/span>/)![1], positions: html.match(/role="img" aria-label="([^"]*)"/)![1] };
}

describe("ResultsSummary", () => {
  it("writes its percentages in English, Korean and Japanese exactly as before", () => {
    for (const locale of ["en", "ko", "ja"] as const) {
      // As they were written before they were written in the interface's locale.
      expect(render(locale), locale).toEqual({ accuracy: "67%", range: "0–100%", positions: STRINGS[locale].roundPositions("12%", "46%", "80%") });
    }
    expect(render("en").positions).toBe("Round passages at 12%, 46%, 80% of the work");
  });

  it("writes them in Spanish with the % sign set apart by a no-break space", () => {
    expect(render("es")).toEqual({
      accuracy: "67\u00A0%",
      range: "0–100\u00A0%",
      positions: "Pasajes de la ronda al 12\u00A0%, 46\u00A0% y 80\u00A0% de la obra",
    });
  });

  it("writes them in German with the % sign set apart by a no-break space", () => {
    expect(render("de")).toEqual({
      accuracy: "67\u00A0%",
      range: "0–100\u00A0%",
      positions: "Passagen der Runde bei 12\u00A0%, 46\u00A0% und 80\u00A0% des Werks",
    });
  });

  it("writes them in French with the % sign set apart as fr-FR's Intl sets it", () => {
    // The French percentages are Intl's own, as French typography has changed its spaces in Intl's data before.
    const percent = (value: number) => new Intl.NumberFormat("fr-FR", { style: "percent" }).format(value / 100);
    expect(render("fr")).toEqual({
      accuracy: percent(67),
      range: `0–${percent(100)}`,
      positions: `Passages de la manche à ${percent(12)}, ${percent(46)} et ${percent(80)} de l’œuvre`,
    });
    expect(percent(67)).toMatch(/^67\s%$/u);
  });

  it("leaves a credited work's source credit to the round's sidebar, so the results screen shows it once", () => {
    // The sidebar shows the credit under the work's title from the round's start to its result; a copy here would be a second.
    const credited: Round = { ...round, work: { ...work, credit: { text: "An Archive · CC BY 4.0", url: "https://example.org/archive" } } };
    for (const locale of ["en", "es"] as const) {
      const html = markup(locale, credited);
      expect(html, locale).toContain('<span lang="en">A Work</span>');
      expect(html, locale).not.toContain("An Archive");
      expect(html, locale).not.toContain("https://example.org/archive");
      expect(html, locale).not.toContain(`>${STRINGS[locale].source}<`);
    }
  });
});
