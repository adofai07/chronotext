import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { LoadedWork, WorkMeta } from "../data";
import { LOCALES, STRINGS, type Locale } from "../i18n/strings";
import { Reader } from "./Reader";

// The reader reads the interface language from its context, which only the provider sets; here each test picks it.
const current = vi.hoisted(() => ({ locale: "en" as Locale }));
vi.mock("../i18n/locale", async () => {
  const strings = (await import("../i18n/strings")).STRINGS;
  return { useLocale: () => ({ locale: current.locale, setLocale: () => {}, t: strings[current.locale] }) };
});

const WORK: WorkMeta = {
  id: "a-work",
  title: "A Work",
  language: "en",
  author: "An Author",
  category: "history-documents",
  isSeries: false,
  yearLabel: "1900",
  description: "A made-up work.",
  credit: { text: "An Archive", url: "https://example.org/archive" },
  format: "prose",
  passageCount: 2,
  unitCount: 2,
  bookCount: 1,
  books: ["A Work"],
  file: "books/a-work.json",
  bytes: 1024,
};

const TEXT: LoadedWork = {
  passages: [0, 1].map((i) => ({ id: `a-work-${i}`, orderIndex: i, bookTitle: "A Work", chapterOrSection: "Chapter 1", locationPercent: i * 100, text: `Sentence ${i}.` })),
  sections: [{ title: "Chapter 1", bookTitle: "A Work", start: 0, end: 2, locationPercent: 0 }],
};

const render = (work: WorkMeta, locale: Locale = "en") => {
  current.locale = locale;
  return renderToStaticMarkup(createElement(Reader, { work, text: TEXT, sectionIndex: 0, onSection: () => {}, onPlay: () => {}, onClose: () => {} }));
};

describe("Reader", () => {
  it("explains a work's caution under its source credit, in the interface's language", () => {
    for (const { id } of LOCALES) {
      const html = render({ ...WORK, caution: "ocr" }, id);
      const credit = html.indexOf(">An Archive</a>");
      const note = html.indexOf(`<span>${STRINGS[id].cautions.ocr}</span>`);
      expect(credit, id).toBeGreaterThan(-1);
      expect(note, id).toBeGreaterThan(credit);
      // Its line is marked with the interface's language.
      expect(html.slice(html.lastIndexOf("<p ", note)), id).toMatch(new RegExp(`^<p lang="${id}"`));
    }
  });

  it("says nothing of errors for a work without a caution", () => {
    const html = render(WORK);
    expect(html).toContain(">An Archive</a>");
    expect(html).not.toContain("lucide-triangle-alert");
    for (const note of Object.values(STRINGS.en.cautions)) expect(html).not.toContain(note);
  });
});
