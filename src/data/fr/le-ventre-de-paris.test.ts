// Le Ventre de Paris, Émile Zola (scripts/works/fr/le-ventre-de-paris.mjs): checks the built book file directly
// (public/books/le-ventre-de-paris.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=le-ventre-de-paris --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "le-ventre-de-paris";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number][];
  MISPRINTS: [string, string, number][];
  PRINTED: [string, string, number][];
  ERRATA: [string, string, string][];
  sectionsOf: (pages: { html: string }[]) => { label: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 2781;
const LABELS = ["I", "II", "III", "IV", "V", "VI"].map((c) => `Chapitre ${c}`);
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Au milieu du grand silence, et dans le désert de l’avenue, les voitures de maraîchers montaient vers Paris";
const LAST = "en grondant d’une voix fâchée\u00A0: —\u00A0Quels gredins que les honnêtes gens\u202F!";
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
/** A text with every kind of space as a plain one. */
const plain = (text: string) => text.replace(/[\s\u00A0\u202F]+/g, " ");

describe("Le Ventre de Paris (le-ventre-de-paris)", () => {
  it("is one book, Le Ventre de Paris", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Le Ventre de Paris"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Le Ventre de Paris",
      englishTitle: "The Belly of Paris",
      language: "fr",
      author: "Émile Zola",
      category: "novels",
      yearLabel: "1873",
    });
    expect(work.description).toBe(
      "Évadé du bagne de Cayenne, Florent revient à Paris chez son frère Quenu, charcutier prospère au bord des Halles, se fait inspecteur à la marée et complote contre l'Empire, jusqu'à ce que sa belle-sœur, la belle Lisa, le dénonce.",
    );
    // Wikisource asks for no credit, the validated text, put right where it departs from the scan, needs no caution,
    // and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Le Ventre de Paris"]);
  });

  it("has the six chapters, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the market carts at night and closes on the painter's last words, without the table", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["TABLE DES MATIÈRES", "ne fait pas partie", "Chapitre I", "Rougon-Macquart"]) expect(all, left).not.toContain(left);
  });

  it("sets the print's capitals: the numerals of kings and the shop's sign", () => {
    expect(texts.filter((text) => text.includes("Charles X"))).toHaveLength(2);
    expect(passageWith("Napoléon III")).toContain("regardait Napoléon III comme son ennemi personnel");
    expect(passageWith("le nom de QUENU-GRADELLE")).toContain("L’enseigne, où le nom de QUENU-GRADELLE luisait en grosses lettres d’or");
  });

  it("takes the misprints the transcription corrects", async () => {
    const { MISPRINTS, PRINTED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(MISPRINTS).toEqual([
      ["garder", "gardé", 1],
      ["toute", "toutes", 1],
    ]);
    expect(PRINTED).toEqual([]);
    expect(passageWith("semblaient avoir gardé")).toContain("dont ses doigts déliés semblaient avoir gardé la souplesse");
    expect(passageWith("toutes les chambres, en face")).toContain("D’abord, toutes les chambres, en face, à droite, à gauche");
  });

  it("follows the print where the transcription departs from it, in words, spelling and punctuation", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(180);
    for (const [, , read] of ERRATA) expect(plain(all), read).toContain(plain(read));
    expect(passageWith("cahots rhythmés")).toContain("avec les cahots rhythmés de leurs roues");
    expect(passageWith("Quenu renchérissait")).toBeTruthy();
    // The print sets "mic-mac" once and "micmac" twice.
    expect(texts.filter((text) => text.includes("micmac"))).toHaveLength(2);
    expect(passageWith("quel mic-mac il y a chez eux")).toBeTruthy();
    expect(passageWith("d’une voix aiguë, vous croyez au cousin")).toBeTruthy();
    expect(passageWith("à un tel point, qu’il abandonna")).toBeTruthy();
    expect(passageWith("Jean Goujon")).toContain("les nymphes de Jean Goujon, toutes blanches");
    for (const gone of ["Norvège", "raidiss", "abattage", "tabletière", "contrecœur", "Gonjeon"]) expect(all, gone).not.toContain(gone);
    // The transcription's quiet mends of the print's slips stay.
    expect(passageWith("des marchandises qu’on chargeait")).toBeTruthy();
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses.
    const bad = /[\u2015\u2029\u2060-\u2064\uE000-\uF8FF\u0000-\u001F']|^\s|\s$|\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Florent", "Lisa", "Gavard", "la belle Normande", "Marjolin", "très-", "cœur"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { sectionsOf, PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (!PAGES.every(([, revid]) => existsSync(cached(revid)))) return context.skip();
    const sections = sectionsOf(PAGES.map(([, revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
    expect(sections.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map(({ text }) => text).join(" ")));
    }
  });
});
