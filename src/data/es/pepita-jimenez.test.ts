// Pepita Jiménez, Juan Valera: checks the built book file directly (public/books/pepita-jimenez.json), so it runs before
// the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=pepita-jimenez --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/pepita-jimenez.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/es/pepita-jimenez.mjs", import.meta.url), "utf8");
const meta = (key: string) => source.match(new RegExp(`^  ${key}: "([^"]*)",$`, "m"))?.[1];
const texts = book.passages.map(([, , text]) => text);
// The reviews may merge neighbouring passages of a section, joined with a space (or the line break before a verse),
// up to 715 characters; the checks hold before and after them.
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;

/** The letters of the first part, by the dates they are headed with. */
const LETTERS = ["22 de Marzo", "28 de Marzo", "4 de Abril", "8 de Abril", "14 de Abril", "20 de Abril", "4 de Mayo", "7 de Mayo", "12 de Mayo", "19 de Mayo", "23 de Mayo", "30 de Mayo", "6 de Junio", "11 de Junio", "18 de Junio"];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST =
  "El señor deán de la catedral de..., muerto pocos años ha, dejó entre sus papeles un legajo, que, rodando de unas manos en otras, ha venido a dar en las mías, sin que, por extraña fortuna, se haya perdido uno solo de los documentos de que constaba.";
const LAST =
  "En el pedestal tiene grabados, en letras de oro, estos versos de Lucrecio:\nNec sine te quidquam dias in luminis oras\nExoritur, neque fit laetum, neque amabile quidquam.";

describe("Pepita Jiménez (pepita-jimenez)", () => {
  it("is one book, Pepita Jiménez", () => {
    expect(book.id).toBe("pepita-jimenez");
    expect(book.books).toEqual(["Pepita Jiménez"]);
    // 1,226 as cut; the reviews may join up to 60% of them.
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(1226 * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(1226);
  });

  it("has Spanish metadata, with the English title kept for search", () => {
    expect(meta("title")).toBe("Pepita Jiménez");
    expect(meta("englishTitle")).toBe("Pepita Jiménez");
    expect(meta("author")).toBe("Juan Valera");
    expect(meta("yearLabel")).toBe("1874");
    expect(meta("category")).toBe("novels");
    expect(meta("language")).toBe("es");
    expect(meta("description")).toBe(
      "Desde las cartas del seminarista Luis de Vargas a su tío el deán hasta las de su padre en el epílogo, su amor por la joven viuda Pepita Jiménez.",
    );
    // A Gutenberg text asks for no credit.
    expect(source).not.toMatch(/^  credit:/m);
  });

  it("has the preamble, the dated letters, the pieces of the Paralipómenos and of the Epílogo, in order", () => {
    const labels = [
      "Pepita Jiménez",
      ...LETTERS.map((date) => `Cartas de mi sobrino · ${date.toLowerCase()}`),
      ...Array.from({ length: 24 }, (_, i) => `Paralipómenos · ${i + 1}`),
      ...Array.from({ length: 10 }, (_, i) => `Epílogo. Cartas de mi hermano · ${i + 1}`),
    ];
    expect(book.sections).toEqual(labels.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
    // The date that heads a letter is its section, not a line of its text.
    for (const date of LETTERS) expect(texts.some((text) => text.startsWith(`${date}.`)), date).toBe(false);
  });

  it("opens on the deán's papers and closes on Lucretius's verses under the Venus", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps the verses Luis quotes on lines of their own, and the dialogue's dashes", () => {
    expect(all).toContain("de un capitán retirado\nQue le dejó a su muerte\nSólo su honrosa espada por herencia,\nsegún dice el poeta.");
    expect(all).toContain("—¿Qué es ese algo más?—dije yo—, pues Vd. lo descubre todo");
    // The longest sentence, Pepita's on the ladies of the court, is cut at a comma, not left out.
    expect(all).toContain("Usted se volverá loco cuando vea y trate a las grandes damas que habitan palacios");
    expect(all).toContain("y para los demás la Excma. Señora Duquesa o la Excma. Señora Marquesa.");
  });

  it("keeps no title page, transcriber's markup or invisible marks", () => {
    expect(all).not.toContain("J. Noguera a cargo de M. Martínez");
    const bad = /--|_|\*|[\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$/;
    expect(texts.filter((text) => markupFor("es").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 10 || text.length > scaled(650, "es"))).toEqual([]);
  });

  it("ends every passage on a sentence, as Spanish ends one, but where a long one is cut, with its quotation marks paired", () => {
    // Pepita's sentence on the great ladies Don Luis will meet is longer than a card, and groupCut cuts it at a comma
    // where no ; or : will do: the one passage that ends inside a sentence.
    expect(texts.filter((text) => !endsComplete(text.trim(), "es")).map((text) => text.slice(-40))).toEqual([" que disertan de política, de filosofía,"]);
    expect(texts.filter((text) => quotesUnpaired(text, "es") || count(text, /“/g) !== count(text, /”/g))).toEqual([]);
  });
});
