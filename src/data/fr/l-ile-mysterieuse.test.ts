// L'Île mystérieuse, Jules Verne (scripts/works/fr/l-ile-mysterieuse.mjs): checks the built book file directly
// (public/books/l-ile-mysterieuse.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=l-ile-mysterieuse --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space (or the line break
// before a line set apart), up to 683 characters; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "l-ile-mysterieuse";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
/** The text with French spacing's no-break spaces read as spaces, as an erratum is written. */
const plain = all.replace(/[\u00A0\u202F]/g, " ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Section = { label: string; paragraphs: ({ text: string } | symbol)[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number][];
  ERRATA: [string, string, number][];
  sectionsOf: (pages: { html: string }[]) => Section[];
};

/** Passages as cut, before any review. */
const AS_CUT = 5472;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const roman = (n: number) => ["", "X", "XX", "XXX", "XL"][Math.floor(n / 10)] + ["", ...ROMAN][n % 10];
const PARTS: [string, number][] = [["Première partie", 22], ["Deuxième partie", 20], ["Troisième partie", 20]];
const LABELS = PARTS.flatMap(([part, n]) => Array.from({ length: n }, (_, i) => `${part}, chapitre ${roman(i + 1)}`));
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "«\u202FRemontons-nous\u202F?";
const LAST = "tombe de celui qui fut le capitaine Nemo\u202F!";
/** The rendered pages as the build caches them (the coverage check is skipped without them). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("L'Île mystérieuse (l-ile-mysterieuse)", () => {
  it("is one book, L'Île mystérieuse", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["L'Île mystérieuse"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "L'Île mystérieuse",
      englishTitle: "The Mysterious Island",
      language: "fr",
      author: "Jules Verne",
      category: "novels",
      yearLabel: "1874–1875",
    });
    expect(work.description).toBe(
      "Échappés de Richmond en ballon pendant la guerre de Sécession, l'ingénieur Cyrus Smith et quatre compagnons échouent sur une île du Pacifique, la colonisent et y sentent veiller une présence secrète.",
    );
    // Wikisource asks for no credit, the validated text needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["L'Île mystérieuse"]);
  });

  it("has the three parts' 62 chapters, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens in the falling balloon and closes on Nemo's tomb", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the chapters' summaries, the parts' closing lines, the captions, the contents and the notes", () => {
    for (const gone of ["L’ouragan de 1865. — Cris dans les airs", "FIN DE LA PREMIÈRE PARTIE", "fin de la deuxième partie", "TABLE DES MATIÈRES", "GÉDÉON SPILETT.", "(Page", "Ils se rencontrèrent près de la nacelle.", "LES NAUFRAGÉS DE L’AIR"]) {
      expect(all, gone).not.toContain(gone);
    }
  });

  it("keeps the rule of three, the inventory and the inscriptions on lines of their own", () => {
    expect(passageWith("15\u00A0: 500")).toContain("\n15\u00A0: 500\u00A0:\u00A0: 10\u00A0: x\n500 × 10 = 5000\n5000/15 = 333,33.\n");
    expect(passageWith("2 haches de bûcheron.")).toMatch(/(?:^|\n)2 haches de bûcheron\.\n2 haches de charpentier\./);
    expect(passageWith("Maria-Stella\nVineyard.")).toContain("inscription\u00A0:\nMaria-Stella\nVineyard.\n");
    expect(passageWith("BR..TAN.A")).toContain("\nBR..TAN.A\n");
    expect(passageWith("Mobilis in mobili.")).toMatch(/\nMobilis in mobili\.(?:\n|$)/);
  });

  it("follows the print where the transcription departs from it", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    for (const [, read] of ERRATA) expect(plain, read).toContain(read.replace(/[\u00A0\u202F]/g, " "));
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F'\u2000-\u200A]|^\s|\s$| \n|\n |_|--|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, as French ends one, but where a long one is cut, with its guillemets paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(Math.floor(AS_CUT * 0.005));
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { sectionsOf, PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (!PAGES.every(([, revid]) => existsSync(cached(revid)))) return context.skip();
    const sections = sectionsOf(PAGES.map(([, revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
    expect(sections.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const source = paragraphs.flatMap((p) => (typeof p === "symbol" ? [] : [p.text])).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(source));
    }
  }, 60_000);
});
