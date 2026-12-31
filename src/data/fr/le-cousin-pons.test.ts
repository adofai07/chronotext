// Le Cousin Pons, Honoré de Balzac (scripts/works/fr/le-cousin-pons.mjs): checks the built book file directly
// (public/books/le-cousin-pons.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=le-cousin-pons --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "le-cousin-pons";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] } };

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/74126.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 2669;
/** The passages as cut that end inside a sentence: the summons's longest period, cut at a comma. */
const CUT = 1;
/** The novel's first passage and its last, as cut. */
const FIRST =
  "Vers trois heures de l’après-midi, dans le mois d’octobre de l’année 1844, un homme âgé d’une soixantaine d’années, mais à qui tout le monde eût donné plus que cet âge, allait le long du boulevard des Italiens,";
const LAST = "Excusez les fautes du copiste\u202F!\nParis, juillet 1846. —\u00A0mai 1847.";
/** The five stages of the story, which cite the passages. */
const STAGES = ["Début", "Première partie", "Milieu", "Dernière partie", "Fin"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Le Cousin Pons (le-cousin-pons)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Le Cousin Pons"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Le Cousin Pons",
      englishTitle: "Cousin Pons",
      language: "fr",
      author: "Honoré de Balzac",
      category: "novels",
      yearLabel: "1847",
    });
    expect(work.description).toBe(
      "Vieux musicien gourmand et collectionneur, le bonhomme Pons, que ses riches cousins chassent de leur table, meurt dépouillé de ses trésors par la portière Cibot et les gens d'affaires, sous les yeux de son ami Schmucke.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("is cited by the five stages of the story, in order", () => {
    expect(book.sections).toEqual(STAGES.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(STAGES.length - 1);
  });

  it("opens on Pons on the boulevard des Italiens and closes on the copyist's excuse and the date line, without the heading", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["DEUXIÈME ÉPISODE", "LE COUSIN PONS.", "FIN.", "TABLE DES MATIÈRES", "Illustration", "(LE COUSIN PONS.)", "casse-noisettes_", "Disponible dans le volume", "Note de transcription", "gutenberg.org"]) {
      expect(all, left).not.toContain(left);
    }
    // The novel's opening is no dedication: that of Les Parents pauvres goes with La Cousine Bette.
    expect(all).not.toContain("CAJETANI");
  });

  it("sets the will, the summons and the verses apart, each line a line", () => {
    // The will's heading stays with its first paragraph.
    expect(passageWith("CECI EST MON TESTAMENT.")).toMatch(/^CECI EST MON TESTAMENT\.\n«\u202FAujourd’hui, quinze avril mil huit cent quarante-cinq,/);
    expect(passageWith("Soyons amis, Cinna")).toMatch(/déclama ce vers\u00A0:\nSoyons amis, Cinna\u202F!\.\.\.\n—\u00A0Allons, Héloïse/);
    expect(passageWith("Pauvres moutons, toujours")).toMatch(/le sublime Béranger\u00A0:\nPauvres moutons, toujours on vous tondra\.\nEt il chanta cette opinion/);
    // The summons opens again with « after Fraisier's aside: a guillemet de suite here.
    expect(passageWith("je passe le verbiage")).toContain("Et il lut la pièce suivante\u00A0:\n«\u202FA la requête de, etc....., je passe le verbiage.");
    expect(all).toContain("»\u202FAttendu qu’il a été déposé entre les mains de monsieur le président");
    expect(all).not.toContain("«\u202FAttendu");
  });

  it("puts back the hyphen the transcription lost, and closes the Cibot's speech where its paragraph ends", () => {
    expect(passageWith("avec son Werther")).toContain("un instant en tête-à-tête avec son Werther.");
    expect(all).not.toContain("àtête");
    expect(passageWith("comme un chien aime son maître")).toMatch(/il vous n’aime, celui-là, comme un chien aime son maître\.\u202F»$/);
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*=[\]{}\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["Schmucke", "madame Cibot", "Rémonencq", "Fraisier", "Élie Magus", "long-temps", "privilége", "poëme"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but the summons's longest period, with French spacing and its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    for (const text of cut) expect(text, text).toMatch(/,(?:\u202F»)?$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the novel, in order, as the transcription has it", () => {
    const lines = readFileSync(FILE, "utf8").replace(/\r/g, "").split("\n");
    const from = lines.findIndex((line) => line.trim() === "DEUXIÈME ÉPISODE.");
    const to = lines.findIndex((line, i) => i > from && line.trim() === "FIN.");
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    const source = lines
      .slice(from, to)
      .join("\n")
      // The heading, the plates and their captions, the transcribers' notes and their calls.
      .replace(/^ *(?:DEUXIÈME ÉPISODE|LE COUSIN PONS)\.$/gm, "")
      .replace(/\[Illustration[^\]]*\]/g, "")
      .replace(/^ *\[\*\] Disponible[^\n]*\n[^\n]*\(Note de transcription\.\)$/gm, "")
      .replaceAll("[*]", "");
    expect(source).not.toMatch(/Illustration|Disponible|\[/);
    expect(wordsOf(all)).toBe(wordsOf(source));
  });
});
