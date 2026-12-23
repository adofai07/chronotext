// Los pazos de Ulloa, Emilia Pardo Bazán: checks the built book file directly (public/books/los-pazos-de-ulloa.json),
// so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=los-pazos-de-ulloa --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/los-pazos-de-ulloa.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/es/los-pazos-de-ulloa.mjs", import.meta.url), "utf8");
const meta = (key: string) => source.match(new RegExp(`^  ${key}: "([^"]*)",$`, "m"))?.[1];
const texts = book.passages.map(([, , text]) => text);
// The reviews may merge neighbouring passages of a chapter, joined with a space, up to 715 characters; the checks hold
// before and after them.
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;

/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST =
  "Por más que el jinete trataba de sofrenarlo agarrándose con todas sus fuerzas a la única rienda de cordel y susurrando palabritas calmantes y mansas, el peludo rocín seguía empeñándose en bajar la cuesta a un trote cochinero que descuadernaba los intestinos, cuando no a trancos desigualísimos de loco galope.";
const LAST = "llevaba los zapatos tan rotos, que puede decirse que iba descalza.\nParís, Marzo de 1886.";

describe("Los pazos de Ulloa (los-pazos-de-ulloa)", () => {
  it("is one book, Los pazos de Ulloa", () => {
    expect(book.id).toBe("los-pazos-de-ulloa");
    expect(book.books).toEqual(["Los pazos de Ulloa"]);
    // 1,944 as cut; the reviews may join up to 60% of them.
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(1944 * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(1944);
  });

  it("has Spanish metadata, with the English title kept for search", () => {
    expect(meta("title")).toBe("Los pazos de Ulloa");
    expect(meta("englishTitle")).toBe("The House of Ulloa");
    expect(meta("author")).toBe("Emilia Pardo Bazán");
    expect(meta("yearLabel")).toBe("1886");
    expect(meta("category")).toBe("novels");
    expect(meta("language")).toBe("es");
    expect(meta("description")).toBe(
      "Desde la llegada del capellán Julián a los Pazos hasta su vuelta, diez años después, ante el nicho de Nucha, la ruina de la casa de Ulloa y de su señor.",
    );
    // A Gutenberg text asks for no credit.
    expect(source).not.toMatch(/^  credit:/m);
  });

  it("has the thirty chapters in order, each cited by its volume and its number", () => {
    const labels = Array.from({ length: 30 }, (_, i) => `${i < 11 ? "Tomo I" : "Tomo II"} · ${i + 1}`);
    expect(book.sections).toEqual(labels.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(29);
  });

  it("opens on the road to the Pazos and closes on the children by Nucha's grave, with the author's date", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps the printing's words and the dialogue's dashes, with the bracketed letter mended", () => {
    expect(all).toContain("De pronto tomó el trote hacia un matorral de urces, y repentinamente se quedó parado");
    expect(all).toContain("—¡Ahora!—exclamó el de Naya—.");
    expect(all).toContain("'Heme de comer mañana por la mañanita trempano a la nené... así, así'.");
    expect(all).not.toContain("u[r]ces");
  });

  it("keeps no title, transcriber's markup or invisible marks", () => {
    expect(all).not.toContain("Tomo I");
    const bad = /--|_|\*|\[|\]|[\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$/;
    expect(texts.filter((text) => markupFor("es").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 10 || text.length > scaled(650, "es"))).toEqual([]);
  });

  it("ends every passage on a sentence, as Spanish ends one, but where a long one is cut, with its quotation marks paired", () => {
    // Trampeta's tirade on the election, reported in chapter 24, is a sentence longer than a card, and groupCut cuts
    // it at a comma where no ; or : will do: the one passage that ends inside a sentence.
    expect(texts.filter((text) => !endsComplete(text.trim(), "es")).map((text) => text.slice(-40))).toEqual([" pero en esta ocasión se había decidido,"]);
    expect(texts.filter((text) => quotesUnpaired(text, "es") || count(text, /“/g) !== count(text, /”/g))).toEqual([]);
  });
});
