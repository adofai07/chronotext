// L'Immoraliste, André Gide (scripts/works/fr/l-immoraliste.mjs): checks the built book file directly
// (public/books/l-immoraliste.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=l-immoraliste --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "l-immoraliste";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (text: string) => [string, Paragraph[]][];
  LABELS: string[];
};

/** The Gutenberg file the module pins, as the build caches it (the coverage checks are skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/73058.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 975;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
/** The sections: Gide's epigraph, preface and dedication, the letter, the chapters of two parts, the third part. */
const LABELS = [
  "Épigraphe",
  "Préface",
  "Dédicace",
  "Lettre à Monsieur D. R.",
  ...ROMAN.map((n) => `Première partie, chapitre ${n}`),
  ...ROMAN.slice(0, 3).map((n) => `Deuxième partie, chapitre ${n}`),
  "Troisième partie",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("L'Immoraliste (l-immoraliste)", () => {
  it("is one book, the novel with Gide's preface", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["L'Immoraliste"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "L'Immoraliste",
      englishTitle: "The Immoralist",
      language: "fr",
      author: "André Gide",
      category: "novels",
      yearLabel: "1902",
    });
    expect(work.description).toBe(
      "Jeune érudit tout juste marié à Marceline, Michel guérit de la tuberculose à Biskra, s'éveille à la sensualité et à une liberté sans morale, et entraîne sa femme malade jusqu'à Touggourt, où elle meurt.",
    );
    // A Gutenberg text asks for no credit.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has Gide's matter, then the chapters, in order", async () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    expect((await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).LABELS).toEqual(LABELS);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the epigraph and closes on Michel's last words, without the publisher's matter or the footnote", () => {
    expect(texts[0]).toBe("Je te loue, ô mon Dieu\u202F! de ce que tu m’as fait créature si admirable.\nPSAUMES, CXXXIX, 14.");
    expect(texts[1].startsWith("Je donne ce livre pour ce qu’il vaut.")).toBe(true);
    expect(passageWith("A HENRI GHÉON")).toBe("A HENRI GHÉON\nson franc camarade A. G.");
    expect(passageWith("président du conseil")).toMatch(/^\(A Monsieur D\. R\., président du conseil\.\)\nSidi b\. M\. 30 juillet 189\.\nOui, tu le pensais bien\u00A0: Michel nous a parlé/);
    expect(texts.at(-1)!.endsWith("Elle prétend que c’est lui qui surtout me retient ici. Peut-être a-t-elle un peu raison...")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["IL A ÉTÉ TIRÉ", "exemplaires sur vergé", "Il a paru en juin 1902", "MERCVRE", "ŒUVRES", "[1]", "Gutenberg"]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).toContain("j’aurais bien mal réussi\u202F; les quelques rares");
  });

  it("starts a passage at each scene break, the rows of asterisks and the wider space before the friends' last words", () => {
    for (const opening of ["Je t’écris sous un azur parfait", "J’ai fini de vous raconter mon histoire.", "Michel resta longtemps silencieux."]) {
      expect(passageWith(opening).startsWith(opening), opening).toBe(true);
    }
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      // Asterisks only for a name the print leaves out ("une lettre de T***").
      expect(text.replace(/(?<=\p{Lu})\*{3}/gu, ""), text).not.toMatch(/[_*[\]{}\u2060-\u2064\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["Marceline", "Ménalque", "Bachir", "Moktir", "Lossif", "la Morinière", "Touggourt", "cœur", "gaîment", "Pœstum"]) {
      expect(all, kept).toContain(kept);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with French spacing and its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "fr"), text).toBe(true);
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the novel, in order", async () => {
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const raw = stripGutenbergBoilerplate(readFileSync(FILE, "utf8"));
    // Against the file itself: from the epigraph to the end, less the headings, the footnote and its call.
    const body = raw
      .slice(raw.indexOf("Je te loue"))
      .replace("[1]", "")
      .replace(/\n {2}\[1\] [^\n]*\n[^\n]*\n/, "\n")
      .replace(/^(?:PRÉFACE|PREMIÈRE PARTIE|DEUXIÈME PARTIE|TROISIÈME PARTIE|[IVX]+)$/gm, "");
    expect(wordsOf(all)).toBe(wordsOf(body));
    const sections = sectionsOf(raw);
    expect(sections.map(([label]) => label)).toEqual(LABELS);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const text = paragraphs.map((paragraph) => (typeof paragraph === "symbol" ? "" : paragraph.text)).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(text));
    }
  });

  it.skipIf(!existsSync(FILE))("ends a passage at each scene break, which no review's merge crosses", async () => {
    // The module marks the passage after a break (`breakBefore`), so that neither review joins it to the one before.
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const sections = sectionsOf(stripGutenbergBoilerplate(readFileSync(FILE, "utf8")));
    let breaks = 0;
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const ends = new Set<number>();
      let at = 0;
      for (const [section, , text] of book.passages) if (section === s) ends.add((at += wordsOf(text).length));
      let scene = 0;
      for (const [i, paragraph] of paragraphs.entries()) {
        if (typeof paragraph !== "symbol") scene += wordsOf(paragraph.text).length;
        else {
          expect(ends.has(scene), `${label}: a passage runs across the scene break before paragraph ${i + 1}`).toBe(true);
          breaks++;
        }
      }
    }
    expect(breaks).toBe(25);
  });
});
