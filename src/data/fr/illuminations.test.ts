// Illuminations, Arthur Rimbaud (scripts/works/fr/illuminations.mjs): checks the built book file directly
// (public/books/illuminations.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=illuminations --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a piece, with a space between them (or the
// line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "illuminations";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const labels = book.sections.map(([, label]) => label);
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string } | symbol;
type Section = { label: string; paragraphs?: Paragraph[]; blocks?: { lines: string[] }[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  TABLE: ([string] | [string, number, string])[];
  PAGES: [string, number, string][];
  ERRATA: [string, string, number][];
  ERRATA_1895: [string, string, number][];
  sectionsOf1886: (rendered: { html: string }[]) => Section[];
  sectionsOf1895: (text: string) => Section[];
};

/** Passages as cut, before any review: fewer than 250, a short work (SHORT_WORKS). */
const AS_CUT = 225;
const LABELS = [
  "Après le Déluge", "Barbare", "Mystique", "Aube", "Fleurs", "Being Beauteous", "Antique", "Royauté",
  "Enfance, I", "Enfance, II", "Enfance, III", "Enfance, IV", "Enfance, V", "Vies, I", "Vies, II", "Vies, III", "Ornières", "Marine",
  "Mouvement", "Villes («\u202FCe sont des villes\u202F!\u202F»)", "Villes («\u202FL’acropole officielle…\u202F»)", "Métropolitain", "Promontoire",
  "Scènes", "Parade", "Ville", "Départ", "À une raison", "H", "Angoisse", "Bottom", "Veillées, I", "Veillées, II", "Veillées, III",
  "Nocturne vulgaire", "Matinée d’ivresse", "Phrases", "Conte", "Vagabonds", "Ouvriers", "Dévotion", "Soir historique", "Démocratie",
  "Fairy", "Guerre", "Génie", "Jeunesse, I. Dimanche", "Jeunesse, II. Sonnet", "Jeunesse, III. Vingt ans", "Jeunesse, IV", "Solde",
];
/** The root page of 1886 and the Gutenberg file of 1895, as the build caches them. */
const ROOT = 15187210;
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
const GUTENBERG = new URL("../../../.cache/gutenberg/29302.txt", import.meta.url);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** The 1886 pages, as sectionsOf1886 takes them, or null where the cache lacks one. */
async function rendered() {
  const { PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
  const revids = [ROOT, ...PAGES.map(([, revid]) => revid)];
  if (!revids.every((revid) => existsSync(cached(revid)))) return null;
  return revids.map((revid) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string }));
}
/** A section's text: its paragraphs, or its lines of verse. */
const textOf = ({ paragraphs, blocks }: Section) =>
  paragraphs ? paragraphs.map((p) => (typeof p === "symbol" ? "" : p.text)).join(" ") : blocks!.flatMap(({ lines }) => lines).join(" ");

describe("Illuminations (illuminations)", () => {
  it("is one book, a short work of the 1886 pieces and the five of 1895", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Illuminations"]);
    // A short work: at least 100 passages as cut, and the reviews may join at most 60% of them.
    expect(AS_CUT).toBeGreaterThanOrEqual(100);
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Illuminations",
      englishTitle: "Illuminations",
      language: "fr",
      author: "Arthur Rimbaud",
      category: "plays-epics",
      yearLabel: "1886–1895",
    });
    expect(work.description).toBe(
      "Les poèmes en prose où Rimbaud fait surgir, après le Déluge, des enfances, des aubes, des villes et des parades, du Barbare au Génie, tels que les publièrent La Vogue en 1886 et Vanier en 1895.",
    );
    // Neither Wikisource nor Gutenberg asks for a credit, and the text, read against its prints, needs no caution.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the 1886 prose pieces in the book's order, then the five of 1895, and leaves out the verse and the preface", async () => {
    expect(labels).toEqual(LABELS);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    const { TABLE } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(TABLE.filter((entry) => entry.length === 1).map(([page]) => page)).toEqual([
      "Préface", "Honte", "« Nous sommes tes grands parents »", "Chanson de la plus haute tour", "« Ô saisons, ô châteaux »", "Bruxelles", "Âge d’or",
      "Éternité", "« La rivière de cassis »", "« Loin des oiseaux, des troupeaux »", "Michel et Christine", "« Qu’est-ce pour nous, mon cœur »",
    ]);
    for (const left of ["Paul Verlaine", "Le livre que nous offrons au public", "Oisive jeunesse", "Tant que la lame", "Ô saisons, ô châteaux", "Qu’est-ce pour nous", "Michel et Christine", "TABLE", "PROSE", "FLAIRY", "Flairy"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("opens « Après le Déluge » and closes on « Solde », with Les Ponts and Fête d'hiver run on as the 1886 book sets them", () => {
    expect(texts[0].startsWith("Aussitôt que l’idée du Déluge se fut rassise, Un lièvre s’arrêta dans les sainfoins")).toBe(true);
    expect(texts.at(-1)!.endsWith("Les voyageurs n’ont pas à rendre leur commission de sitôt\u202F!")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(2);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(98);
    expect(book.sections[book.passages.find(([, , text]) => text.includes("Des ciels gris de cristal"))![0]][1]).toBe("Ouvriers");
    expect(book.sections[book.passages.find(([, , text]) => text.includes("La cascade sonne derrière les huttes"))![0]][1]).toBe("Marine");
  });

  it("keeps the lines of Marine and Mouvement", () => {
    expect(passageWith("Les chars d’argent et de cuivre")).toMatch(/^Les chars d’argent et de cuivre,\nLes proues d’acier et d’argent,\nBattent l’écume,\n/);
    expect(passageWith("Le mouvement de lacet")).toMatch(/^Le mouvement de lacet sur la berge des chutes du fleuve,\nLe gouffre à l’étambot,\nLa célérité de la rampe,\n/);
    expect(passageWith("Car de la causerie")).toContain("Des comptes agités à ce bord fuyard,\n—\u00A0On voit, roulant comme une digue au-delà de la route hydraulique motrice,\n");
  });

  it("reads as the 1886 print where the transcription gives the manuscript's readings", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(41);
    for (const read of ["L’acropole officielle entre les conceptions", "en a enivré les cochers", "de quelque Brooklin", "damas damnant de langueur", "ceux-là bouclés, d’autres descendant en obliquant", "Des cortéges de Mabs", "et tout l’après-midi", "les tourterelles de la veillée. . . . . . . . . . . .", "discrétions des esclaves"]) {
      expect(all, read).toContain(read);
    }
    for (const left of ["outre les conceptions", "on évince", "Brooklyn", "de longueur", "ceux-là bombés", "cortèges", "toute l’après-midi"]) expect(all, left).not.toContain(left);
  });

  it("reads as the 1895 print where the Gutenberg text gives its proofs", async () => {
    const { ERRATA_1895 } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA_1895).toHaveLength(21);
    for (const read of ["Les desperadoes languissent", "se rassemble et remonte dans les masses", "une raison, en l’humanité fraternelle et discrète", "les tics d’orgueil puéril", "les Juifs n’ont pas vendu,", "sa gaité effrayante", "l’immense opulence inquestionnable", "nous a tous aimé", "l’œuvre dévorante", "Un chœur de verres"]) {
      expect(all, read).toContain(read);
    }
    for (const left of ["desperadves", "se monte", "une liaison", "vendus", "effroyante", "inquestionable", "tous tous", "oeuvre", "choeur"]) expect(all, left).not.toContain(left);
  });

  it("carries Démocratie's speech on with the guillemet de suite", () => {
    expect(passageWith("Aux centres nous alimenterons")).toMatch(/^»\u202FAux centres nous alimenterons/);
    expect(all).not.toContain("«\u202FAux centres");
  });

  it("ends a passage at each of the wider spaces that part the fragments of Phrases, which no review's merge crosses", async (context) => {
    // The module marks the passage after a break (`breakBefore`), so that neither review joins it to the one before.
    const pages = await rendered();
    if (!pages) return context.skip();
    const { sectionsOf1886 } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const s = labels.indexOf("Phrases");
    const { paragraphs } = sectionsOf1886(pages)[s];
    const ends = new Set<number>();
    let at = 0;
    for (const [section, , text] of book.passages) if (section === s) ends.add((at += wordsOf(text).length));
    let breaks = 0;
    let fragment = 0;
    for (const paragraph of paragraphs!) {
      if (typeof paragraph !== "symbol") fragment += wordsOf(paragraph.text).length;
      else {
        expect(ends.has(fragment), `a passage runs across the break after ${fragment} letters`).toBe(true);
        breaks++;
      }
    }
    expect(breaks).toBe(5);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // Asterisks only for the name the print leaves out ("Madame ***").
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\uFEFF'¶]|^\s|\s$| \n|\n |\s,|_|--|\[|\]|(?<!\*)\*(?!\*)/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const pages = await rendered();
    if (!pages || !existsSync(GUTENBERG)) return context.skip();
    const { sectionsOf1886, sectionsOf1895, ERRATA, ERRATA_1895 } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const gutenberg = stripGutenbergBoilerplate(readFileSync(GUTENBERG, "utf8"));
    const sections = [...sectionsOf1886(pages), ...sectionsOf1895(gutenberg)];
    expect(sections.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, section] of sections.entries()) {
      const passages = book.passages.filter(([index]) => index === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), section.label).toBe(wordsOf(textOf(section)));
    }
    // Against the sources, read apart from the module: the 1886 pieces taken, but for their headings, with the
    // errata's letters; the "PROSE" of the Gutenberg file, but for its headings, with the errata's letters.
    const { withoutFurniture } = await load<{ withoutFurniture: (html: string) => string }>("../../../scripts/works/fr/les-fleurs-du-mal.mjs");
    let raw1886 = pages
      .slice(1)
      .map(({ html }) => withoutFurniture(html.slice(html.indexOf('<div class="prp-pages-output"'))))
      .map((html) => html.replace(/<h[234]\b[\s\S]*?<\/h[234]>|<style\b[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&#?\w+;/g, " "))
      .join(" ")
      .replace(/\s+/g, " ");
    for (const [printed, read] of ERRATA) raw1886 = raw1886.replace(printed.replace(/\s+/g, " "), read.replace(/¶/g, " ").replace(/\s+/g, " "));
    const prose1895 = gutenberg.slice(gutenberg.search(/^PROSE$/m), gutenberg.search(/^TABLE$/m)).replace(/^(?:PROSE|[IV]+|FLAIRY|GUERRE|GÉNIE|JEUNESSE|DIMANCHE|SONNET|VINGT ANS|SOLDES)\r?$/gm, "");
    let raw1895 = prose1895.replace(/\s+/g, " ").replaceAll("'", "’");
    for (const [printed, read] of ERRATA_1895) raw1895 = raw1895.replaceAll(printed, read);
    expect(wordsOf(all)).toBe(wordsOf(raw1886) + wordsOf(raw1895));
  });
});
