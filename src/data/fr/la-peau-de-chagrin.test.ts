// La Peau de chagrin, Honoré de Balzac (scripts/works/fr/la-peau-de-chagrin.mjs): checks the built book file directly
// (public/books/la-peau-de-chagrin.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-peau-de-chagrin --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a part, with a space between them (or the
// line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "la-peau-de-chagrin";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] } };

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/71773.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 2187;
/** The passages as cut that end inside a sentence: Balzac's longest periods, cut at a comma. */
const CUT = 1;
/** The novel's first passage and its last, as cut. */
const FIRST =
  "A MONSIEUR SAVARY,\nMEMBRE DE L’ACADÉMIE DES SCIENCES.\nVers la fin du mois d’octobre dernier, un jeune homme entra dans le Palais-Royal au moment où les maisons de jeu s’ouvraient, conformément à la loi qui protége une passion essentiellement imposable.";
const LAST = "Elle était hier aux Bouffons, elle ira ce soir à l’Opéra, elle est partout.\nParis, 1830-31.";
/** The three parts and the epilogue. */
const LABELS = ["Le Talisman", "La Femme sans cœur", "L’Agonie", "Épilogue"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("La Peau de chagrin (la-peau-de-chagrin)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["La Peau de chagrin"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "La Peau de chagrin",
      englishTitle: "The Wild Ass's Skin",
      language: "fr",
      author: "Honoré de Balzac",
      category: "novels",
      yearLabel: "1831",
    });
    expect(work.description).toBe(
      "Ruiné et prêt à se jeter dans la Seine, Raphaël de Valentin reçoit d'un antiquaire une peau d'onagre qui exauce tous ses désirs, mais rétrécit à chacun d'eux avec les jours qui lui restent à vivre.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the three parts and the epilogue, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the dedication to Savary and closes on Fœdora and the date line, without the edition's plates", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Illustration", "STERNE", "Tristram", "(LA PEAU DE CHAGRIN.)", "Son regard attestait", "EUPHRASIE         AQUILINA", "Corrections", "Pillet", "JÉSUS-CHRIST"]) {
      expect(all, left).not.toContain(left);
    }
    // The part headings are labels, not text.
    for (const heading of ["LE TALISMAN.", "LA FEMME SANS CŒUR.", "L’AGONIE.", "ÉPILOGUE."]) expect(all, heading).not.toContain(heading);
  });

  it("keeps the talisman's inscription whole, in Arabic and in French, each line a line", () => {
    const inscription = passageWith("SI TU ME POSSÈDES");
    expect(inscription).toContain("Les paroles mystérieuses étaient disposées de la manière suivante\u00A0:\nلو ملكتنى ملكت آلكلّ\nو لكن عمرك ملكى\n");
    expect(inscription).toContain("\nالله مجيبك\nآمين\nCe qui voulait dire en français\u00A0:\n");
    expect(inscription).toContain(
      [
        "SI TU ME POSSÈDES, TU POSSÉDERAS TOUT.",
        "MAIS TA VIE M’APPARTIENDRA. DIEU L’A",
        "VOULU AINSI. DÉSIRE, ET TES DÉSIRS",
        "SERONT ACCOMPLIS. MAIS RÈGLE",
        "TES SOUHAITS SUR TA VIE.",
        "ELLE EST LA. A CHAQUE",
        "VOULOIR JE DÉCROITRAI",
        "COMME TES JOURS.",
        "ME VEUX-TU\u202F?",
        "PRENDS. DIEU",
        "T’EXAUCERA.",
        "SOIT\u202F!",
      ].join("\n"),
    );
  });

  it("sets Pauline's burnt letters apart and mends the transcription's marks", () => {
    expect(passageWith("Assise à ta porte")).toMatch(/\n«\u202F\.\.\.\. Assise à ta porte\.\.\.\. attendu\.\.\.\./);
    expect(all).toContain("ce que tu....\u202F»");
    // The letter in another type, marked =X= by the transcribers.
    expect(passageWith("entassé des X sous des Aa−gG,")).not.toContain("=");
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*=[\]{}\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["Raphaël", "Fœdora", "Pauline", "long-temps", "protége", "cœur"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but Balzac's longest periods, cut at a comma, with French spacing and its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    for (const text of cut) expect(text, text).toMatch(/,$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the novel, in order, as the transcription has it", () => {
    const lines = readFileSync(FILE, "utf8").replace(/\r/g, "").split("\n");
    const from = lines.findIndex((line) => line.trim() === "A MONSIEUR SAVARY,");
    const to = lines.findIndex((line, i) => i > from && line.trim() === "JÉSUS-CHRIST EN FLANDRE.");
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    const source = lines
      .slice(from, to)
      .join("\n")
      // The plates and their captions; one caption runs on after the bracket that closes its plate's title.
      .replace(/\[Illustration[^\]]*\]/g, "")
      .replace(/^ +Son regard attestait des efforts trahis, mille espérances trompées!\n\n +\(LA PEAU DE CHAGRIN\.\)\]$/m, "")
      // The part headings.
      .replace(/^(?:LE TALISMAN|LA FEMME SANS CŒUR|L’AGONIE|ÉPILOGUE)\.$/gm, "");
    expect(source).not.toMatch(/Illustration|\(LA PEAU DE CHAGRIN\.\)/);
    expect(wordsOf(all)).toBe(wordsOf(source));
  });
});
