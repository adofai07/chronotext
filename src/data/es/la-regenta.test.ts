// La Regenta, Leopoldo Alas «Clarín»: checks the built book file directly (public/books/la-regenta.json), so it runs
// before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-regenta --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/la-regenta.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/es/la-regenta.mjs", import.meta.url), "utf8");
const meta = (key: string) => source.match(new RegExp(`^  ${key}: "([^"]*)",$`, "m"))?.[1];
const texts = book.passages.map(([, , text]) => text);
// The reviews may merge neighbouring passages of a chapter, joined with a space (or the line break before a verse),
// up to 715 characters; the checks hold before and after them.
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;

/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "La heroica ciudad dormía la siesta. El viento Sur, caliente y perezoso, empujaba las nubes blanquecinas que se rasgaban al correr hacia el Norte.";
const LAST = "Ana volvió a la vida rasgando las nieblas de un delirio que le causaba náuseas. Había creído sentir sobre la boca el vientre viscoso y frío de un sapo.";

describe("La Regenta (la-regenta)", () => {
  it("is one book, La Regenta", () => {
    expect(book.id).toBe("la-regenta");
    expect(book.books).toEqual(["La Regenta"]);
    // 6,979 as cut; the reviews may join up to 60% of them.
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(6979 * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(6979);
  });

  it("has Spanish metadata, with the English title kept for search", () => {
    expect(meta("title")).toBe("La Regenta");
    expect(meta("englishTitle")).toBe("La Regenta");
    expect(meta("author")).toBe("Leopoldo Alas «Clarín»");
    expect(meta("yearLabel")).toBe("1884–1885");
    expect(meta("category")).toBe("novels");
    expect(meta("language")).toBe("es");
    expect(meta("description")).toBe(
      "Desde la siesta de la heroica ciudad de Vetusta hasta el beso de Celedonio en la catedral, la historia de Ana Ozores entre el Magistral y Álvaro Mesía.",
    );
    // A Gutenberg text asks for no credit.
    expect(source).not.toMatch(/^  credit:/m);
  });

  it("has the thirty chapters in order, each cited by its volume and its number", () => {
    const labels = Array.from({ length: 30 }, (_, i) => `${i < 15 ? "Tomo I" : "Tomo II"} · ${i + 1}`);
    expect(book.sections).toEqual(labels.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(29);
  });

  it("opens on the siesta of Vetusta and closes on the toad's kiss", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out Galdós's prologue, the title pages and the closing lines of the volumes", () => {
    for (const gone of ["Creo que fue Wieland", "B. Pérez Galdós", "Librería de Fernando Fé", "FIN DE LA PRIMERA PARTE", "FIN DE LA NOVELA", "TOMO II"]) {
      expect(all, gone).not.toContain(gone);
    }
  });

  it("keeps verses and signatures on lines of their own, and the dialogue as the print runs it", () => {
    expect(all).toContain("¿Dónde hay sencillez como aquella:\nYo he visto un pajarillo\nposarse en un tomillo?");
    expect(all).toContain("su hija espiritual y affma. amiga, q.b.s.m.,\nANA DE OZORES DE QUINTANAR».");
    expect(all).toContain("—»¿Qué gato?—»¿O la gata?—»El Magistral.—»Álvaro.—»O los dos...");
    // The Magistral's imagined confession is cut after a semicolon, the quotation it is in closed and reopened.
    expect(texts.some((text) => text.endsWith("yo soy de miel con los que vienen a morder el cebo y de hiel con los que han mordido;»"))).toBe(true);
    expect(texts.some((text) => text.startsWith("«el señuelo es de azúcar, el alimento que doy a mis prisioneros, de acíbar;"))).toBe(true);
    // The transcription's blank lines before a word in italics are gone: the sentence is one.
    expect(all).toContain("El Magistral pasó por el patio al Parque.");
  });

  it("keeps no transcriber's markup or invisible marks", () => {
    const bad = /--|_|\*|\[|\]|[\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$/;
    expect(texts.filter((text) => markupFor("es").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 10 || text.length > scaled(650, "es"))).toEqual([]);
  });

  it("ends every passage on a sentence, as Spanish ends one, but where a long one is cut, with its quotation marks paired", () => {
    // Two sentences of the second volume, in chapters 19 and 20, are longer than a card, and groupCut cuts each at a
    // comma where no ; or : will do.
    expect(texts.filter((text) => !endsComplete(text.trim(), "es")).map((text) => text.slice(-40))).toEqual([
      " en los episodios de la vida del corral,",
      "tio, Paco Vegallana, Orgaz padre e hijo,",
    ]);
    expect(texts.filter((text) => quotesUnpaired(text, "es") || count(text, /“/g) !== count(text, /”/g))).toEqual([]);
  });

  it("keeps the passages on either side of a scene break apart, whatever a review would join", () => {
    // The passage after a scene break opens after a hard break (`breakBefore`, scripts/lib/scenes.mjs), which no merge
    // crosses: the last words before these breaks and the first after them stay in passages of their own.
    for (const [before, after] of [
      ["poco de envidia.", "Vida excelente."], // Tomo II · 27
      ["vegetar al sol.", "Y sin embargo hay"], // Tomo II · 27
    ]) {
      expect(texts.filter((text) => text.includes(before)), before).toHaveLength(1);
      expect(texts.filter((text) => text.includes(after)), after).toHaveLength(1);
      expect(texts.some((text) => text.includes(before) && text.includes(after)), `${before} | ${after}`).toBe(false);
    }
  });
});
