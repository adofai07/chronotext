import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { WorkMeta } from "../data/types";
import { STRINGS, type Locale } from "../i18n/strings";
import { BookSelector } from "./BookSelector";

// The selector reads the interface language from its context, which only the provider sets; here each test picks it.
const current = vi.hoisted(() => ({ locale: "en" as Locale }));
vi.mock("../i18n/locale", async () => {
  const strings = (await import("../i18n/strings")).STRINGS;
  return { useLocale: () => ({ locale: current.locale, setLocale: () => {}, t: strings[current.locale] }) };
});

const MB = 1024 * 1024;

/** The size a work's card writes for a work of `bytes`, as one locale renders it. */
function sizeOnCard(locale: Locale, bytes: number): string {
  current.locale = locale;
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
    passageCount: 1200,
    unitCount: 1200,
    bookCount: 1,
    books: ["A Work"],
    file: "books/a-work.json",
    bytes,
  };
  const html = renderToStaticMarkup(
    createElement(BookSelector, {
      works: [work],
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
  return html.match(/<span class="opacity-70">([^<]*)<\/span>/)![1];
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
});
