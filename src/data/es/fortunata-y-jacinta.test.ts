// Fortunata y Jacinta, Benito Pérez Galdós: checks the built book file directly (public/books/fortunata-y-jacinta.json),
// so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=fortunata-y-jacinta --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/fortunata-y-jacinta.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/es/fortunata-y-jacinta.mjs", import.meta.url), "utf8");
const meta = (key: string) => source.match(new RegExp(`^  ${key}: "([^"]*)",$`, "m"))?.[1];
const texts = book.passages.map(([, , text]) => text);
// The reviews may merge neighbouring passages of a section, joined with a space (or the line break before a date
// line), up to 715 characters; the checks hold before and after them.
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;

/** The four parts and the chapters each has. */
const PARTS: [string, number][] = [
  ["Parte primera", 11],
  ["Parte segunda", 7],
  ["Parte tercera", 7],
  ["Parte cuarta", 6],
];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST =
  "Las noticias más remotas que tengo de la persona que lleva este nombre me las ha dado Jacinto María Villalonga, y alcanzan al tiempo en que este amigo mío y el otro y el de más allá, Zalamero, Joaquinito Pez, Alejandro Miquis, iban a las aulas de la Universidad.";
const LAST = "Pongan al llamado Maximiliano Rubín en un palacio o en un muladar... lo mismo da».\nMadrid.—Junio de 1887.";

describe("Fortunata y Jacinta (fortunata-y-jacinta)", () => {
  it("is one book, Fortunata y Jacinta", () => {
    expect(book.id).toBe("fortunata-y-jacinta");
    expect(book.books).toEqual(["Fortunata y Jacinta"]);
    // 8,882 as cut; the reviews may join up to 60% of them.
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(8882 * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(8882);
  });

  it("has Spanish metadata, with the English title kept for search", () => {
    expect(meta("title")).toBe("Fortunata y Jacinta");
    expect(meta("englishTitle")).toBe("Fortunata and Jacinta");
    expect(meta("author")).toBe("Benito Pérez Galdós");
    expect(meta("yearLabel")).toBe("1886–1887");
    expect(meta("category")).toBe("novels");
    expect(meta("language")).toBe("es");
    expect(meta("description")).toBe(
      "Desde las primeras noticias de Juanito Santa Cruz hasta Maxi Rubín camino de Leganés, las dos historias de casadas en el Madrid de la Restauración.",
    );
    // A Gutenberg text asks for no credit.
    expect(source).not.toMatch(/^  credit:/m);
  });

  it("cites each section by its part, its chapter's number and title, and its own number, in order", () => {
    expect(book.sections).toHaveLength(198);
    const parsed = book.sections.map(([bookIndex, label]) => {
      expect(bookIndex).toBe(0);
      const match = /^(Parte \S+) · (\d+)\. (.+) · (\d+)$/.exec(label);
      expect(match, label).not.toBeNull();
      return { part: match![1], chapter: Number(match![2]), title: match![3], section: Number(match![4]) };
    });
    // Parts in order; chapters numbered from 1 in each part; sections from 1 in each chapter.
    parsed.forEach((entry, i) => {
      const previous = parsed[i - 1];
      const samePart = previous?.part === entry.part;
      const sameChapter = samePart && previous.chapter === entry.chapter;
      if (sameChapter) expect([entry.title, entry.section], book.sections[i][1]).toEqual([previous.title, previous.section + 1]);
      else expect([entry.chapter, entry.section], book.sections[i][1]).toEqual([samePart ? previous.chapter + 1 : 1, 1]);
    });
    for (const [part, chapters] of PARTS) expect(Math.max(...parsed.filter((entry) => entry.part === part).map((entry) => entry.chapter)), part).toBe(chapters);
    expect(book.sections[0][1]).toBe("Parte primera · 1. Juanito Santa Cruz · 1");
    // The second section of chapter VII, whose heading the transcription marks with a stray tag.
    expect(book.sections.map(([, label]) => label)).toContain("Parte primera · 7. Guillermina, virgen y fundadora · 2");
    expect(book.sections.at(-1)![1]).toBe("Parte cuarta · 6. Final · 16");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on Juanito Santa Cruz's student days and closes on Maxi bound for Leganés, with the author's date", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("closes each part with the author's date line and none of the print's furniture", () => {
    for (const date of ["Enero de 1886", "Mayo de 1886", "Diciembre de 1886", "Junio de 1887"]) expect(all, date).toContain(`\nMadrid.—${date}.`);
    for (const gone of ["FIN DE LA", "dos historias de casadas", "por B. Pérez Galdós", "<sc/>"]) expect(all, gone).not.toContain(gone);
    // The transcription's blank lines in a sentence before a word in italics are gone, and the general's words are
    // closed.
    expect(all).toContain("Ella no decía más que «¡Pobre Pituso, pobre Juanín!».");
    expect(all).toContain("«Soldados son»—dijo en voz baja el general, y en el mismo instante entró Zalamero");
  });

  it("keeps no transcriber's markup or invisible marks", () => {
    const bad = /--|_|\*|\[|\]|<|>|[\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$/;
    expect(texts.filter((text) => markupFor("es").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 10 || text.length > scaled(650, "es"))).toEqual([]);
  });

  it("ends every passage on a sentence, as Spanish ends one, with its quotation marks paired but where a speech quotes another", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "es"))).toEqual([]);
    expect(texts.filter((text) => count(text, /“/g) !== count(text, /”/g))).toEqual([]);
    // Nicolás Rubín's sermon to Fortunata (the second part, chapter IV), in «», quotes in «» what he told his aunt, and a
    // passage ends inside both, which groupProse closes and reopens only once.
    const unpaired = texts.filter((text) => quotesUnpaired(text, "es"));
    expect(unpaired).toHaveLength(2);
    expect(unpaired[0]).toContain("mas yo le dije: «Calma, calma, las cosas hay que verlas despacio.»");
    expect(unpaired[1].startsWith("«No nos precipitemos, tía», y por eso me vine aquí.")).toBe(true);
  });
});
