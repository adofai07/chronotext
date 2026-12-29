import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { WorkMeta } from "../data/types";
import { LOCALES, STRINGS, type Locale } from "../i18n/strings";
import { BookSelector } from "./BookSelector";

// The selector reads the interface language from its context, which only the provider sets; here each test picks it.
const current = vi.hoisted(() => ({ locale: "en" as Locale }));
vi.mock("../i18n/locale", async () => {
  const strings = (await import("../i18n/strings")).STRINGS;
  return { useLocale: () => ({ locale: current.locale, setLocale: () => {}, t: strings[current.locale] }) };
});

const MB = 1024 * 1024;

const WORK: WorkMeta = {
  id: "a-work",
  title: "A Work",
  language: "en",
  author: "An Author",
  category: "novels",
  isSeries: false,
  yearLabel: "1900",
  description: "A made-up work.",
  format: "prose",
  passageCount: 1200,
  unitCount: 1200,
  bookCount: 1,
  books: ["A Work"],
  file: "books/a-work.json",
  bytes: 640 * 1024,
};

/** The selector, as one locale renders it for `works`. */
function render(locale: Locale, works: WorkMeta[]): string {
  current.locale = locale;
  return renderToStaticMarkup(
    createElement(BookSelector, {
      works,
      category: "all",
      onCategory: () => {},
      roundSize: 5,
      onRoundSize: () => {},
      onPlay: () => {},
      onRead: () => {},
      onLoadCode: () => {},
      loadingId: null,
      loading: false,
      error: null,
    }),
  );
}

/** The size a work's card writes for a work of `bytes`, as one locale renders it. */
function sizeOnCard(locale: Locale, bytes: number): string {
  return render(locale, [{ ...WORK, bytes }]).match(/<span class="opacity-70">([^<]*)<\/span>/)![1];
}

/** Each work's card, by work id. */
function cards(locale: Locale, works: WorkMeta[]): Map<string, string> {
  const html = render(locale, works);
  return new Map([...html.matchAll(/<li [^>]*>(.*?)<\/li>/g)].map(([card]) => [works.find((work) => card.includes(`>${work.title}</h3>`))!.id, card]));
}

describe("BookSelector", () => {
  it("writes a work's size in English, Korean and Japanese exactly as before", () => {
    for (const locale of ["en", "ko", "ja"] as const) {
      for (const bytes of [640 * 1024, MB - 1, 1.2 * MB, 2.25 * MB, 12 * MB]) {
        // The size as it was written before it was written in the interface's locale.
        const before = bytes >= MB ? `${(bytes / MB).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
        expect(sizeOnCard(locale, bytes), `${locale} ${bytes}`).toBe(STRINGS[locale].fullText(before));
      }
    }
    expect(sizeOnCard("en", 1.2 * MB)).toBe("Full text · 1.2 MB");
  });

  it("writes it in Spanish with a decimal comma", () => {
    expect(sizeOnCard("es", 1.2 * MB)).toBe("Texto íntegro · 1,2 MB");
    expect(sizeOnCard("es", 640 * 1024)).toBe("Texto íntegro · 640 KB");
  });

  it("writes it in German and French with a decimal comma, and a four-digit size without a thousands separator", () => {
    expect(sizeOnCard("de", 1.2 * MB)).toBe("Volltext · 1,2 MB");
    expect(sizeOnCard("de", MB - 1)).toBe("Volltext · 1024 KB");
    expect(sizeOnCard("fr", 1.2 * MB)).toBe("Texte intégral · 1,2 MB");
    expect(sizeOnCard("fr", MB - 1)).toBe("Texte intégral · 1024 KB");
  });

  it("marks the card of a work with a caution with a warning sign, named by the explanation in the interface's language", () => {
    const scanned: WorkMeta = { ...WORK, id: "a-scanned-work", title: "A Scanned Work", caution: "ocr" };
    for (const locale of LOCALES.map(({ id }) => id)) {
      const shown = cards(locale, [WORK, scanned]);
      const note = STRINGS[locale].cautions.ocr;
      expect(shown.get("a-scanned-work"), locale).toContain(`<span role="img" aria-label="${note}" title="${note}" lang="${locale}"`);
      expect(shown.get("a-scanned-work"), locale).toContain("lucide-triangle-alert");
      // In orange, right after the title, outside the heading, which names the work alone.
      expect(shown.get("a-scanned-work"), locale).toMatch(/<h3 class="inline whitespace-normal">A Scanned Work<\/h3><span role="img"[^>]* class="[^"]*\btext-caution\b/);
      // A work without one has no sign.
      expect(shown.get("a-work"), locale).not.toContain('role="img"');
      expect(shown.get("a-work"), locale).not.toContain("lucide-triangle-alert");
    }
    // Each reason names the sign with its own sentence.
    for (const caution of ["ocr-part", "machine-read", "unproofread"] as const) {
      expect(cards("en", [{ ...WORK, caution }]).get("a-work")).toContain(`aria-label="${STRINGS.en.cautions[caution]}"`);
    }
  });
});
