// Les Chants de Maldoror, the Comte de Lautréamont (scripts/works/fr/les-chants-de-maldoror.mjs): checks the built book
// file directly (public/books/les-chants-de-maldoror.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=les-chants-de-maldoror --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a strophe, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "les-chants-de-maldoror";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const labels = book.sections.map(([, label]) => label);
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number, string][];
  MISPRINTS: [string, string, number][];
  PRINTED: [string, string, number][];
  ERRATA: [string, string, number][];
  CUT_LIMIT: number;
  START_LIMIT: number;
  sectionsOf: (rendered: { html: string }[]) => { label: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 1570;
const CHANTS = ["premier", "deuxième", "troisième", "quatrième", "cinquième", "sixième"].map((n) => `Chant ${n}`);
const LABELS = [...CHANTS, ...["I", "II", "III", "IV", "V", "VI", "VII", "VIII"].map((part) => `Chant sixième, ${part}`)];
/** The root page and the chants' pages, as the build caches them. */
const ROOT = 9997872;
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** The rendered pages, as sectionsOf takes them, or null where the cache lacks one. */
async function rendered() {
  const { PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
  const revids = [ROOT, ...PAGES.map(([, revid]) => revid)];
  if (!revids.every((revid) => existsSync(cached(revid)))) return null;
  return revids.map((revid) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string }));
}

describe("Les Chants de Maldoror (les-chants-de-maldoror)", () => {
  it("is one book, Les Chants de Maldoror", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Les Chants de Maldoror"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Les Chants de Maldoror",
      englishTitle: "The Songs of Maldoror",
      language: "fr",
      author: "Comte de Lautréamont",
      category: "plays-epics",
      yearLabel: "1869",
    });
    expect(work.description).toBe(
      "Les six chants où Maldoror, en guerre contre Dieu et les hommes, salue le vieil océan, s'unit à la femelle du requin et, du haut de la colonne Vendôme, fait tournoyer au bout d'une corde le jeune Mervyn.",
    );
    // Wikisource asks for no credit, and the validated text, read against its print, needs no caution.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the six chants and the eight parts of the sixth's tale, in order", () => {
    expect(labels).toEqual(LABELS);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on « Plût au ciel » and closes on « me croire », without the lines that close each chant", () => {
    expect(texts[0].startsWith("Plût au ciel que le lecteur, enhardi et devenu momentanément féroce comme ce qu’il lit,")).toBe(true);
    expect(texts.at(-1)!.endsWith("dans le nombre quaternaire\u00A0: allez-y voir vous-même, si vous ne voulez pas me croire.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["FIN DU", "CHANT PREMIER", "CHANT SIXIÈME", "TABLE"]) expect(all, left).not.toContain(left);
  });

  it("reads as the print: its spellings, and the misprints corrected only where they were French in no period", async () => {
    const { MISPRINTS, PRINTED, ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(MISPRINTS.map(([print]) => print)).toEqual(["où", "apperceviez", "un", "qu’a", "la la", "au", "", "cyprés"]);
    expect(PRINTED).toEqual([["cortége", "cortège", 2]]);
    expect(ERRATA).toHaveLength(18);
    for (const read of ["courir çà et là", "s’asseoient au chevet", "un stygmate indélébile", "jeunesse des colléges", "le privilége de montrer", "comme un liége", "son cortége de sujets", "un cortége funéraire", "comme ce piége à rats", "les sacriléges mains", "propre tribunal\u00A0: «\u202FEt les hommes", "un jour ou l’autre", "condamné aux peines", "une odeur de cyprès"]) {
      expect(all, read).toContain(read);
    }
    for (const left of ["ça et là", "s’assoient", "collèges", "privilège", "cortège", "piège", "siège", "manège", "apperceviez", "la la cuisse"]) expect(all, left).not.toContain(left);
  });

  it("closes and reopens a quotation held inside another where a passage cuts it", () => {
    // The Creator's « Chassez le mal… », inside his speech to the hair (Chant troisième), is longer than a card.
    expect(passageWith("Chassez le mal de vos chaumières")).toMatch(/\u202F»\u202F»$/);
    expect(passageWith("et verdir l’iris de ses yeux")).toMatch(/^«\u202F«\u202Fet verdir l’iris de ses yeux/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\uFEFF']|^\s|\s$|\n|\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends its passages on a sentence but where a period runs on, within its limit, with its guillemets paired", async () => {
    const { CUT_LIMIT, START_LIMIT } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    expect(texts.filter((text) => /^\p{Ll}/u.test(text)).length / AS_CUT).toBeLessThan(START_LIMIT);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const pages = await rendered();
    if (!pages) return context.skip();
    const { sectionsOf, ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const sections = sectionsOf(pages);
    expect(sections.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map((p) => (typeof p === "symbol" ? "" : p.text)).join(" ")));
    }
    // Against the pages as rendered, read apart from the module: the chants, but for their headings and closing lines,
    // with the errata's letters and the misprints' corrections (which the rendering gives).
    const { withoutFurniture } = await load<{ withoutFurniture: (html: string) => string }>("../../../scripts/works/fr/les-fleurs-du-mal.mjs");
    let raw = pages
      .slice(1)
      .map(({ html }) => withoutFurniture(html.slice(html.indexOf('<div class="prp-pages-output"'))))
      .map((html) => html.replace(/<h[23]\b[\s\S]*?<\/h[23]>|<style\b[\s\S]*?<\/style>|<small><div[^>]*><b>FIN DU [^<]*<\/b><\/div><\/small>/g, " ").replace(/<[^>]+>/g, " ").replace(/&#?\w+;/g, " "))
      .join(" ")
      .replace(/\s+/g, " ");
    for (const [printed, read] of ERRATA) raw = raw.replace(printed.replace(/\u00A0/g, " "), read);
    expect(wordsOf(all)).toBe(wordsOf(raw).replace("cortège", "cortége").replace("cortège", "cortége"));
  });

  it("ends a passage at each of the print's rules between strophes, which no review's merge crosses", async (context) => {
    // The module marks the passage after a rule (`breakBefore`), so that neither review joins it to the one before.
    const pages = await rendered();
    if (!pages) return context.skip();
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    let breaks = 0;
    for (const [s, { label, paragraphs }] of sectionsOf(pages).entries()) {
      // Where each passage of the section ends and each strophe before a rule ends, counted in letters from its start.
      const ends = new Set<number>();
      let at = 0;
      for (const [section, , text] of book.passages) if (section === s) ends.add((at += wordsOf(text).length));
      let strophe = 0;
      for (const [i, paragraph] of paragraphs.entries()) {
        if (typeof paragraph !== "symbol") strophe += wordsOf(paragraph.text).length;
        else {
          expect(ends.has(strophe), `${label}: a passage runs across the rule before paragraph ${i + 1}`).toBe(true);
          breaks++;
        }
      }
    }
    // 13, 15, 4, 7 and 6 rules in the first five chants, 1 in the sixth before its tale.
    expect(breaks).toBe(46);
  });
});
