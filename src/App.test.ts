import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { RoundHeading } from "./App";
import type { WorkMeta } from "./data";
import { LOCALES, STRINGS, type Locale } from "./i18n/strings";

// The heading reads the interface language from its context, which only the provider sets; here each test picks it.
const current = vi.hoisted(() => ({ locale: "en" as Locale }));
vi.mock("./i18n/locale", async () => {
  const strings = (await import("./i18n/strings")).STRINGS;
  return { useLocale: () => ({ locale: current.locale, setLocale: () => {}, t: strings[current.locale] }) };
});

const WORK: WorkMeta = {
  id: "a-work",
  title: "Una obra",
  language: "es",
  author: "Un autor",
  category: "history-documents",
  isSeries: false,
  yearLabel: "1900",
  description: "Una obra inventada.",
  credit: { text: "Un archivo", url: "https://example.org/archivo" },
  format: "prose",
  passageCount: 2,
  unitCount: 2,
  bookCount: 1,
  books: ["Una obra"],
  file: "books/a-work.json",
  bytes: 1024,
};

const render = (work: WorkMeta, locale: Locale) => {
  current.locale = locale;
  return renderToStaticMarkup(createElement(RoundHeading, { work }));
};

describe("the round's heading", () => {
  it("explains a work's caution next to its source credit, in the interface's language within the work's", () => {
    for (const { id } of LOCALES) {
      for (const caution of ["ocr", "ocr-part", "machine-read", "unproofread"] as const) {
        const html = render({ ...WORK, caution }, id);
        expect(html.startsWith('<div lang="es">'), `${id} ${caution}`).toBe(true);
        const credit = html.indexOf(">Un archivo</a>");
        const note = html.indexOf(`<span>${STRINGS[id].cautions[caution]}</span>`);
        expect(credit, `${id} ${caution}`).toBeGreaterThan(-1);
        expect(note, `${id} ${caution}`).toBeGreaterThan(credit);
        expect(html.slice(html.lastIndexOf("<p ", note)), `${id} ${caution}`).toMatch(new RegExp(`^<p lang="${id}"`));
      }
    }
  });

  it("says nothing of errors for a work without a caution", () => {
    const html = render(WORK, "es");
    expect(html).toContain(">Un archivo</a>");
    expect(html).not.toContain("lucide-triangle-alert");
    for (const note of Object.values(STRINGS.es.cautions)) expect(html).not.toContain(note);
  });
});
