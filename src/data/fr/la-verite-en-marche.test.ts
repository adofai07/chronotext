// La Vérité en marche, Émile Zola (scripts/works/fr/la-verite-en-marche.mjs): checks the built book file directly
// (public/books/la-verite-en-marche.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-verite-en-marche --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a piece, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "la-verite-en-marche";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string };
type Entry = [string, string, number];
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (text: string) => [string, Paragraph[]][];
  ERRATA: Entry[];
  LAYOUT: Entry[];
  SECTIONS: { label: string; half?: string[]; title: string[] }[];
};

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/56808.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1524;
const FIRST = "Je crois nécessaire de recueillir, dans ce volume, les quelques articles que j'ai publiés sur l'affaire Dreyfus";
const LAST = "La vérité ne pourrait venir de là, et elle viendra.\nBien affectueusement à vous, mon cher et grand ami.\nÉMILE ZOLA.";
/** The sections: the Préface, the pieces, "Mon père" and its three articles, and the letter to Labori. */
const LABELS = [
  "Préface",
  "M. Scheurer-Kestner",
  "Le Syndicat",
  "Procès-verbal",
  "Lettre à la jeunesse",
  "Lettre à la France",
  "Lettre à M. Félix Faure, président de la République",
  "Déclaration au jury",
  "Lettre à M. Brisson, président du Conseil des ministres",
  "Justice",
  "Le Cinquième Acte",
  "Lettre à Madame Alfred Dreyfus",
  "Lettre au Sénat",
  "Lettre à M. Loubet, président de la République",
  "Mon père",
  "François Zola, I",
  "François Zola, II",
  "François Zola, III",
  "Lettre à Me Labori",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("La Vérité en marche (la-verite-en-marche)", () => {
  it("is one book, the Préface, the pieces in the print's order and the letter to Labori", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["La Vérité en marche"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "La Vérité en marche",
      englishTitle: "The Truth on the March (J'accuse…!)",
      language: "fr",
      author: "Émile Zola",
      category: "history-documents",
      yearLabel: "1901",
    });
    expect(work.description).toMatch(/J'accuse…! adressé à Félix Faure/);
    // A Gutenberg text asks for no credit, and the transcription was read against the print.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("opens on the Préface and closes on the letter to Labori, without the title pages or the table", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["TABLE DES MATIÈRES", "DIXIÈME MILLE", "BIBLIOTHÈQUE-CHARPENTIER", "Madeleine Fournier", "LETTRE A", "SCHEURER-KESTNER", "FIN"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps J'accuse and the notes Zola sets before each piece", () => {
    expect(passageWith("Ces pages ont paru dans l'Aurore, le 13 janvier 1898.")).toMatch(/^Ces pages ont paru dans l'Aurore, le 13 janvier 1898\./);
    expect(passageWith("Me permettez-vous, dans ma gratitude")).toMatch(/^Monsieur le Président,\nMe permettez-vous, dans ma gratitude/);
    expect(passageWith("J'accuse le général Mercier")).toBe("J'accuse le général Mercier de s'être rendu complice, tout au moins par faiblesse d'esprit, d'une des plus grandes iniquités du siècle.");
    expect(all.match(/J'accuse /g)!.length).toBeGreaterThanOrEqual(8);
    expect(passageWith("La vérité est en marche, et rien ne l'arrêtera.").endsWith("en l'aggravant encore. La vérité est en marche, et rien ne l'arrêtera.")).toBe(true);
  });

  it("reads as the print does where the transcription slipped", () => {
    expect(passageWith("Nous lui disons que nous voulons")).toMatch(/^Nous lui disons que nous voulons l'honneur de l'armée/);
    expect(passageWith("permis de souffler au peuple")).toContain("souffler au peuple la rage antisémite");
    expect(passageWith("sous l'épouvantable menace")).toContain("menace\u00A0: avant même");
    expect(passageWith("son abomination totale")).toContain("dans son abomination totale.");
    for (const slip of ["Nom lui", "gu'il", "El les deux", "lé projet", "servi à faite", "souiller au", "où se prouve", "1830\u00A0:", "avec ses gens", "on te verra", "dès documents", "second a dix", "moi le disent", "totale\u202F»", "Enfin\u202F;", "nos Conseils"]) {
      expect(all, slip).not.toContain(slip);
    }
  });

  it("sets the documents Zola quotes as the print does, their letterheads, dates and signatures on lines of their own", () => {
    expect(passageWith("P. Roux").endsWith("son exécution.\n»\u202FAgréez, monsieur, l'assurance de ma considération très distinguée.\n»\u202FLe maire d'Aix,\n»\u202FP. Roux.\u202F»")).toBe(true);
    expect(passageWith("BUREAU DU GÉNIE")).toMatch(/\nMINISTÈRE\nDE LA GUERRE\nBUREAU DU GÉNIE\nSECTION DU MATÉRIEL\nInvitation de faire parvenir la description du nouveau système de fortification dont il est l'inventeur\.\n«\u202FParis, 14 avril 1831\./);
    expect(passageWith("Palais de Saint-Cloud")).toContain("AIDE DE CAMP\nDE SERVICE\nPRÈS DU ROI\n«\u202FPalais de Saint-Cloud, 9 octobre 1840.");
    expect(passageWith("Paris, le 1er février 1901.")).toMatch(/\nParis, le 1er février 1901\.\nÉmile ZOLA\.$/);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["Esterhazy", "Picquart", "Scheurer-Kestner", "cœur", "l'Aurore", "Me Labori"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with French spacing and its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the book, in order", async () => {
    const { sectionsOf, ERRATA, LAYOUT, SECTIONS } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const raw = stripGutenbergBoilerplate(readFileSync(FILE, "utf8")).replace(/\r\n?/g, "\n");
    // Against the file itself, its slips mended and its two-column letterheads read in order: from the Préface to the
    // end, less the headings, the ornaments and the "FIN".
    let text = raw;
    for (const [printed, read] of [...ERRATA, ...LAYOUT]) text = text.replaceAll(printed, read);
    const body = text.slice(text.indexOf("\n                                PRÉFACE\n"));
    const headings = new Set(["FIN", ...SECTIONS.flatMap(({ half = [], title }) => [...half, ...title])]);
    const kept = body.split("\n").filter((line) => !headings.has(line.trim()) && !/^\s*\*(?:\s+\*){4}\s*$/.test(line));
    expect(wordsOf(all)).toBe(wordsOf(kept.join("\n")));
    const sections = sectionsOf(raw);
    expect(sections.map(([label]) => label)).toEqual(LABELS);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , passage]) => passage);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map((paragraph) => paragraph.text).join(" ")));
    }
  });
});
