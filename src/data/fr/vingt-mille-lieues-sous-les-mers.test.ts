// Vingt mille lieues sous les mers, Jules Verne (scripts/works/fr/vingt-mille-lieues-sous-les-mers.mjs): checks the
// built book file directly (public/books/vingt-mille-lieues-sous-les-mers.json), so it runs before the work is in the
// catalog. Rebuild with
//   node scripts/build-books.mjs --only=vingt-mille-lieues-sous-les-mers --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "vingt-mille-lieues-sous-les-mers";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PARTS: [string, string[]][];
  sectionsOf: (body: string) => [string, string[]][];
};

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/54873.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 3784;
/** The passages as cut that end inside a sentence: the longest of Verne's lists, cut at a comma. */
const CUT = 15;
/** The novel's first passage and its last, as cut. */
const FIRST = "L'année 1866 fut marquée par un événement bizarre, un phénomène inexpliqué et inexplicable que personne n'a sans doute oublié.";
const LAST = "deux hommes entre tous les hommes ont le droit de répondre maintenant. Le capitaine Nemo et moi.";
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Vingt mille lieues sous les mers (vingt-mille-lieues-sous-les-mers)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Vingt mille lieues sous les mers"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Vingt mille lieues sous les mers",
      englishTitle: "Twenty Thousand Leagues Under the Seas",
      language: "fr",
      author: "Jules Verne",
      category: "novels",
      yearLabel: "1869–1870",
    });
    expect(work.description).toBe(
      "De la chasse au prétendu narwal jusqu'au Maelstrom, le professeur Aronnax, Conseil et Ned Land prisonniers du capitaine Nemo à bord du Nautilus, autour du monde sous les mers.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the two parts' forty-seven chapters in order, each cited by its part, its number and its title", async () => {
    const { PARTS } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(PARTS.map(([part, titles]) => [part, titles.length])).toEqual([
      ["Première partie", 24],
      ["Deuxième partie", 23],
    ]);
    const numerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
    const roman = (n: number) => "X".repeat(Math.floor(n / 10)) + (n % 10 ? numerals[(n % 10) - 1] : "");
    const labels = PARTS.flatMap(([part, titles]) => titles.map((title, i) => `${part}, chapitre ${roman(i + 1)}. ${title}`));
    expect(book.sections.map(([, label]) => label.replace(/\u202F([?!])/g, "$1"))).toEqual(labels);
    expect(book.sections[0][1]).toBe("Première partie, chapitre I. Un écueil fuyant");
    expect(book.sections[4][1]).toBe("Première partie, chapitre V. A l'aventure\u202F!");
    expect(book.sections[46][1]).toBe("Deuxième partie, chapitre XXIII. Conclusion");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(46);
  });

  it("opens on the year 1866 and closes on Nemo and Aronnax, without the edition's apparatus or Verne's notes", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["FIN DE LA", "DEUXIÈME PARTIE", "TABLE DES MATIÈRES", "Corrections", "Au lecteur", "Illustration", "1ère Carte", "GAUTHIER-VILLARS", "J. V."]) {
      expect(all, left).not.toContain(left);
    }
    // The seven footnotes go with their calls.
    for (const note of ["Environ 106 mètres", "Sorte de quai spécial", "Petits bateaux à vapeur", "Couteau à large lame", "Domestique à bord", "on parle d'une découverte de ce genre", "Petits nuages blancs"]) {
      expect(all, note).not.toContain(note);
    }
    expect(passageWith("trois cent cinquante pieds anglais")).toContain("plus de trois cent cinquante pieds anglais, puisque le Shannon");
  });

  it("sets the letters, the device, the ship's name, the verses and the word on the rock on lines of their own", () => {
    expect(passageWith("Monsieur Aronnax, professeur au Muséum")).toContain(
      "libellée en ces termes\u00A0:\n«\u202FMonsieur Aronnax, professeur au Muséum de Paris,\n»\u202FFifth Avenue Hotel.\n»\u202FNew-York.\n»\u202FMonsieur,\n" +
        "»\u202FSi vous voulez vous joindre à l'expédition de l'Abraham-Lincoln, le gouvernement de l'Union verra avec plaisir que la France soit représentée par vous dans cette entreprise.",
    );
    expect(passageWith("J.-B. HOBSON")).toContain("»\u202FTrès-cordialement, votre\n»\u202FJ.-B. HOBSON,\n»\u202FSecrétaire de la marine.\u202F»");
    expect(passageWith("MOBILIS IN MOBILI")).toContain("le fac-simile exact\u00A0:\nMOBILIS IN MOBILI\nN\nMobile dans l'élément mobile\u202F!");
    expect(passageWith("16 novembre 1867")).toContain(
      "«\u202FMonsieur le professeur Aronnax, à bord du Nautilus.\n»\u202F16 novembre 1867.\n»\u202FLe capitaine Nemo invite monsieur le professeur Aronnax",
    );
    expect(passageWith("Capitaine NEMO")).toContain("»\u202FLe commandant du Nautilus,\n»\u202FCapitaine NEMO.\u202F»\n");
    expect(passageWith("Florida, Sunderland")).toMatch(/tableau d'arrière\u00A0:\nFlorida, Sunderland\.$/);
    expect(passageWith("Devint la mer rouge")).toContain(
      "à la voix de Moïse\u00A0:\nEn signe de cette merveille,\nDevint la mer rouge et vermeille.\nNon puis ne surent la nommer\nAutrement que la rouge mer.\n—\u00A0Explication de poëte",
    );
    expect(passageWith("Carpathio")).toContain("sur un point du planisphère\u00A0:\nEst in Carpathio Neptuni gurgite vates\nCæruleus Proteus...\nC'était, en effet,");
    expect(passageWith("ATLANTIDE.")).toContain("et traça ce seul mot\u00A0:\nATLANTIDE.\nQuel éclair traversa mon esprit\u202F!");
    // Maury's account is a paragraph of the text.
    expect(passageWith("L'explication qu'on en peut donner")).toContain("«\u202FL'explication qu'on en peut donner, dit-il, me semble résulter d'une expérience");
  });

  it("carries a quotation of several paragraphs on with the guillemet de suite, and puts right the marks that break one", () => {
    expect(passageWith("Les grandes profondeurs de l'Océan")).toMatch(/^»\u202FLes grandes profondeurs de l'Océan nous sont totalement inconnues\./);
    expect(all).toContain("»\u202FVous suivez bien l'enchaînement des faits\u202F? me demanda le capitaine Nemo.");
    expect(passageWith("Go ahead")).toMatch(/—\u00A0Go ahead,\u202F» cria le commandant Farragut\./);
    expect(passageWith("le gouvernail sont brisés")).toContain("«\u202FL'hélice et le gouvernail sont brisés...\u202F»");
    expect(passageWith("genre des torpilles")).toMatch(/genre des torpilles\u202F!(?: —\u00A0Oui, mon ami|\u202F»$)/);
    // Ned Land's speeches end on the words they quote, each closing with its own mark.
    expect(passageWith("jamais tué de")).toContain("je n'ai jamais tué de «\u202Fcela\u202F».\u202F»");
    expect(passageWith("Vous parlez au futur")).toContain("Vous parlez au futur\u00A0: «\u202FNous serons là\u202F! Nous serons ici\u202F!\u202F» Moi je parle au présent\u00A0: «\u202FNous sommes ici, et il faut en profiter.\u202F»\u202F»");
    // The paragraph the transcription breaks in two is one.
    expect(passageWith("l'argent ne lui manquait pas, à la condition toutefois")).toBeTruthy();
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["très-sérieux", "cortége", "poëte", "Norvége", "Nautron respoc lorni virch"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but the longest lists, cut at a comma, with French spacing and its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    for (const text of cut) expect(text, text).toMatch(/,$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the novel, in order", async () => {
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const sections = sectionsOf(stripGutenbergBoilerplate(readFileSync(FILE, "utf8")));
    expect(sections).toHaveLength(47);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      expect(book.sections[s][1]).toBe(label);
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.join(" ")));
    }
  });
});
