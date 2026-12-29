import { describe, expect, it } from "vitest";
import { STRINGS } from "../i18n/strings";
import { formatBytes, searchCatalog, type WorkMeta } from "./index";

describe("formatBytes", () => {
  const MB = 1024 * 1024;

  it("writes a size in English, Korean and Japanese exactly as before", () => {
    // Sizes from 0 to 64 MB in steps of 16,381 bytes, which fall at a different place in each tenth of a megabyte, and the
    // sizes on either side of the switch to megabytes.
    const sizes = [...Array.from({ length: 4096 }, (_, i) => i * 16_381), 1023 * 1024 + 511, 1023 * 1024 + 512, MB - 1, MB, 2.25 * MB, 1.05 * MB];
    for (const locale of ["en", "ko", "ja"] as const) {
      for (const bytes of sizes) {
        // The size as it was written before it was written in the interface's locale.
        const before = bytes >= MB ? `${(bytes / MB).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
        expect(formatBytes(bytes, STRINGS[locale].numberLocale), `${locale} ${bytes}`).toBe(before);
      }
    }
    expect(formatBytes(1.2 * MB, "en-US")).toBe("1.2 MB");
    expect(formatBytes(MB - 1, "en-US")).toBe("1024 KB");
    expect(formatBytes(12 * MB)).toBe("12.0 MB");
  });

  it("writes a size in Spanish with a decimal comma", () => {
    const es = STRINGS.es.numberLocale;
    expect(formatBytes(1.2 * MB, es)).toBe("1,2 MB");
    expect(formatBytes(12 * MB, es)).toBe("12,0 MB");
    expect(formatBytes(2.25 * MB, es)).toBe("2,3 MB");
    expect(formatBytes(640 * 1024, es)).toBe("640 KB");
    // A four-digit number takes no thousands separator in Spanish.
    expect(formatBytes(MB - 1, es)).toBe("1024 KB");
    expect(STRINGS.es.fullText(formatBytes(1.2 * MB, es))).toBe("Texto íntegro · 1,2 MB");
  });
});

describe("searchCatalog", () => {
  /** A work with only what the search reads: its titles, its author and its books. */
  const work = (id: string, title: string, author: string, books: string[] = [], englishTitle?: string) => ({ id, title, author, books, englishTitle }) as unknown as WorkMeta;
  const works = [
    work("strasse", "Die Straße", "Joseph Roth"),
    work("oeuvres", "Œuvres complètes", "Molière"),
    work("aesop", "Æsop's Fables", "Æsop"),
    work("faustbuch", "Hiſtoria von D. Johann Fauſten", "Anonym", ["Das erſte Buch"]),
    work("miserables", "Les Misérables", "Victor Hugo", [], "Les Miserables"),
  ];
  const ids = (query: string) => searchCatalog(works, query).map((w) => w.id);

  it("finds a letter a reader types as two, or as a plain s, whichever way it is written", () => {
    expect(ids("strasse")).toEqual(["strasse"]);
    expect(ids("STRASSE roth")).toEqual(["strasse"]);
    expect(ids("straße")).toEqual(["strasse"]);
    expect(ids("STRAẞE")).toEqual(["strasse"]);
    expect(ids("oeuvres moliere")).toEqual(["oeuvres"]);
    expect(ids("Œuvres")).toEqual(["oeuvres"]);
    expect(ids("aesop")).toEqual(["aesop"]);
    expect(ids("Æsop")).toEqual(["aesop"]);
    expect(ids("historia fausten")).toEqual(["faustbuch"]);
    expect(ids("erste buch")).toEqual(["faustbuch"]);
  });

  it("still folds accents and case, and keeps every work for an empty query", () => {
    expect(ids("miserables")).toEqual(["miserables"]);
    expect(ids("MISÉRABLES hugo")).toEqual(["miserables"]);
    expect(ids("  ")).toEqual(works.map((w) => w.id));
    expect(ids("strasse oeuvres")).toEqual([]);
  });
});
