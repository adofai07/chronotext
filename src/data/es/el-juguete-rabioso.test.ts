// El juguete rabioso, Roberto Arlt (scripts/works/es/el-juguete-rabioso.mjs): checks the built book file directly
// (public/books/el-juguete-rabioso.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=el-juguete-rabioso --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/el-juguete-rabioso.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Page = { title: string; html: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, string, number][];
  sections: (pages: Page[]) => { label: string; paragraphs: string[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 1127;
/** The novel's first passage and its last, as cut. */
const FIRST =
  "Cuando tenía catorce años me inició en los deleites y afanes de la literatura bandoleresca, un viejo zapatero andaluz que tenía su comercio de remendón";
const LAST = "Le escribiré pronto... ¡Ah! y no pierda su alegría; su alegría es muy linda — y su mano estrechó fuertemente la mía. Tropecé con una silla... y salí.";
/** The text with its whitespace and quotation marks gone (a cut may add marks; line marks and breaks are layout). */
const bare = (text: string) => text.replace(/[\s\u2063«»“”"]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("El juguete rabioso (el-juguete-rabioso)", () => {
  it("is one book, El juguete rabioso", () => {
    expect(book.id).toBe("el-juguete-rabioso");
    expect(book.books).toEqual(["El juguete rabioso"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search, and no credit (as the other Wikisource works)", async () => {
    const work = (await load<Module>("../../../scripts/works/es/el-juguete-rabioso.mjs")).default;
    expect(work).toMatchObject({ id: "el-juguete-rabioso", title: "El juguete rabioso", englishTitle: "Mad Toy", language: "es", author: "Roberto Arlt", category: "novels", yearLabel: "1926" });
    expect(work.description).toBe(
      "Desde el club de ladrones de la adolescencia de Silvio Astier hasta su traición al Rengo, la novela de un muchacho de Buenos Aires que quiere ser alguien.",
    );
    expect(work.credit).toBeUndefined();
    // Its scan pages, though marked proofread, keep slips of the scan's text recognition: the reader says the transcription keeps errors.
    expect(work.caution).toBe("unproofread");
  });

  it("has the four chapters, each by its number and title, in order", () => {
    const labels = ["1. Los ladrones", "2. Los trabajos y los días", "3. El juguete rabioso", "4. Judas Iscariote"];
    expect(book.sections).toEqual(labels.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(3);
  });

  it("opens with the Andalusian cobbler and closes as Silvio leaves Vitri's office, without the front matter", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["EDITORIAL LATINA", "Ricardo Guiraldes", "Nació en la Capital Federal", "FIN."]) expect(all, left).not.toContain(left);
  });

  it("puts right the slips of the scan's text recognition the text itself decides", () => {
    for (const fixed of ["cloroformo", "iluminados por", "descalabrada", "calentándome", "mesas formadas por", "se espesaba lentamente", "horrible. ¡Ah, si mis", "¡pero qué sonso sos!", "¡Ah! cierto es que", "—¡M...! Yo solo", "—No sé cómo están", "me inclinaba"]) {
      expect(all, fixed).toContain(fixed);
    }
    expect(all).not.toMatch(/\p{L}- \p{Ll}|--|(^|[\s.…—])![\p{L}]|'inclinaba/u);
    // The opening quotation marks the transcription lost, before the words Arlt quotes.
    for (const quoted of ['la "yuta" tiene olfato', 'la "goma", ese bastón', 'un "surmenage".', 'puerta "strunzo".', 'el "fuselaje".', '"Alrededor del Mundo"']) expect(all, quoted).toContain(quoted);
    // Readings the text does not decide stay as the transcription has them.
    expect(all).toContain("la fiestas pleheya. y de los cohetes rojos");
    // A hyphen inside a word stays.
    for (const kept of ["blanco-amarillas", "sub-oficial", "—Te pa-re-ce po-co."]) expect(all, kept).toContain(kept);
  });

  it("keeps the verse's lines", () => {
    // The text after the verse starts a new line, and a review may join it to the verse's passage, or the verse to the
    // passage before it.
    expect(passageWith("Maldito el día que te conocí")).toMatch(/con la melancolía de los borrachos:\nMaldito el día que te conocí\nay macarena, ay macarena\.(?:$|\nLa soñolienta canción se quebró bruscamente\.)/);
    expect(passageWith('"Arroz con leche')).toMatch(/(?:^|comenzó a cantar\.\n)"Arroz con leche\nme quiero casar"\.\nLo miré oblicuamente/);
    expect(passageWith("Tengo un bulín más")).toMatch(/cantaba:\nTengo un bulín más, "shofica",\nQue da las once antes de hora,\nY que yo se lo alquilé;\nY que yo se lo alquilé,\nPara que afile ella sola\.(?:$|\n)/);
  });

  it("ends a passage at each scene break, which no review's merge crosses", () => {
    // The first of the print's ornaments, after Silvio's friendship with Enrique (the module marks the passage after it,
    // `breakBefore`).
    expect(passageWith("Orestes y Pilades.").endsWith("nuestra amistad fué comparable a la de Orestes y Pilades.")).toBe(true);
    expect(passageWith("¡Que nuevo mundo pintoresco descubrí").startsWith("¡Que nuevo mundo pintoresco descubrí")).toBe(true);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("es"));
      expect(text, text).not.toMatch(/[_*“”\u2063\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(990);
    }
    // The first edition's spelling.
    for (const kept of ["fué", "Vd."]) expect(all, kept).toContain(kept);
  });

  it("ends every passage on a sentence (or the comma where the market sentence is cut), with its quotation marks paired", () => {
    // The market sentence is longer than a card, and groupCut cuts it at a comma where no ; or : will do: the one
    // passage that ends inside a sentence.
    expect(texts.filter((text) => !endsComplete(text.trim(), "es")).map((text) => text.slice(-40))).toEqual(["rros, las pilastras de tocino en lonjas,"]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "es"), text).toBe(false);
      expect(count(text, /"/g) % 2, text).toBe(0);
    }
    expect(passageWith("Acercábase a los vendedores de cerdo")).toMatch(/las pilastras de tocino en lonjas,$/);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("keeps every word of the novel, in order", async () => {
    const { PAGES, sections } = await load<Module>("../../../scripts/works/es/el-juguete-rabioso.mjs");
    const files = PAGES.map(([, , revid]) => new URL(`../../../.cache/web/es/ws/parse-${revid}.json`, import.meta.url));
    if (!files.every((file) => existsSync(file))) return;
    const pages = files.map((file) => {
      const { parse } = JSON.parse(readFileSync(file, "utf8")) as { parse: { title: string; text: string } };
      return { title: parse.title, html: parse.text };
    });
    const source = sections(pages).flatMap((s) => s.paragraphs.filter((p) => !p.startsWith("\u001E")));
    expect(bare(texts.join(""))).toBe(bare(source.join("")));
  });
});
