// Poil de Carotte, Jules Renard (scripts/works/fr/poil-de-carotte.mjs): checks the built book file directly
// (public/books/poil-de-carotte.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=poil-de-carotte --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them,
// never across a scene break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "poil-de-carotte";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number, string][];
  MISPRINTS: [string, string, number][];
  PRINTED: [string, string, number][];
  ERRATA: [string, string, string, number][];
  sectionsOf: (pages: { html: string }[]) => { label: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 975;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI", "XXVII", "XXVIII", "XXIX", "XXX"];
/** The chapters the print parts, and their parts. */
const PARTS: Record<string, string[]> = {
  "Le Pot": ROMAN.slice(0, 3),
  "Les Joues rouges": ROMAN.slice(0, 4),
  "Le Chat": ROMAN.slice(0, 2),
  "Coup de théâtre": ["scène première", "scène II", "scène III", "scène IV", "scène V"],
  "La Pièce d’argent": ROMAN.slice(0, 3),
  "La Révolte": ROMAN.slice(0, 2),
  "L’Album de Poil de Carotte": ROMAN,
};
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "—\u00A0Je parie, dit madame Lepic, qu’Honorine a encore oublié de fermer les poules.";
const LAST = "Et Poil de Carotte ajoute, éperdu\u00A0: —\u00A0Excepté maman.";
/** The rendered pages as the build caches them (the coverage checks are skipped without them). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
const module = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
const LABELS = module.PAGES.flatMap(([, , title]) => (PARTS[title] ? PARTS[title].map((part) => `${title}, ${part}`) : [title]));
const HAVE = module.PAGES.every(([, revid]) => existsSync(cached(revid)));
/** The module's sections, read from the cached pages. */
const sections = () => module.sectionsOf(module.PAGES.map(([, revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));

describe("Poil de Carotte (poil-de-carotte)", () => {
  it("is one book, Poil de Carotte", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Poil de Carotte"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", () => {
    const work = module.default;
    expect(work).toMatchObject({
      id: ID,
      title: "Poil de Carotte",
      englishTitle: "Carrot Top",
      language: "fr",
      author: "Jules Renard",
      category: "novels",
      yearLabel: "1894",
    });
    expect(work.description).toBe(
      "Cadet roux de la famille Lepic, souffre-douleur de sa mère et ignoré de son père, Poil de Carotte grandit entre corvées et brimades, jusqu'au jour où il ose dire non.",
    );
    // Wikisource asks for no credit, the text measured within the bar needs no caution, and the book is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the forty-nine chapters by their titles, and the parts of those the print parts, in order", () => {
    expect(LABELS).toHaveLength(91);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the hens and closes on the Album's last words, without the print's FIN, its drawings or the table", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    for (const left of ["FIN", "TABLE", "LES PERDRIX", "Vallotton"]) expect(all, left).not.toContain(left);
  });

  it("sets each speaker's name in capitals on a line of its own over the speech, and never ends a passage on one", () => {
    expect(passageWith("Qu’est-ce que tu attends pour les tuer")).toContain("MADAME LEPIC\nQu’est-ce que tu attends pour les tuer\u202F?\nPOIL DE CAROTTE\nMaman, j’aimerais autant");
    expect(passageWith("Il a mis sa cravate neuve")).toContain("POIL DE CAROTTE\nIl a mis sa cravate neuve et craché sur ses souliers à les noyer.\nJe vas me promener avec papa.");
    expect(passageWith("Au fond d’un placard")).toBe("POIL DE CAROTTE\nAu fond d’un placard. Dans sa bouche, deux doigts\u202F; dans son nez, un seul.\nTout le monde ne peut pas être orphelin.");
    expect(texts.filter((text) => /(?:^|\n)[A-ZÉÈÊŒ’ -]+$/u.test(text))).toEqual([]);
    expect(all).not.toMatch(/Madame Lepic\n|Poil de Carotte\n/);
  });

  it("sets the letters' lines, a speech's title and the row of dots apart", () => {
    expect(passageWith("Mes parties de pêche")).toContain("De Poil de Carotte à M. Lepic\nInstitution Saint-Marc.\nMon cher papa,\nMes parties de pêche");
    expect(passageWith("VÉNÉRÉ MAITRE,")).toContain("d’une voix forte\u00A0:\nVÉNÉRÉ MAITRE,\nque M. Jâques se lève furieux");
    expect(passageWith(". . . .")).toContain("—\u00A0Maman\u202F! Honorine\u202F!\n. . . . . . . . . . . . . . . . . . . .\nQu’est-ce qu’il veut encore");
    expect(passageWith("Y êtes-vous")).toContain("comme pour leur demander\u00A0:\n—\u00A0Y êtes-vous\u202F?\nlève lentement, lentement la dernière cuillerée");
  });

  it("puts right the transcription's departures from the 1902 print", () => {
    expect(module.ERRATA.length).toBe(25);
    expect(passageWith("La culotte du vrai chasseur")).toContain("La culotte du vrai chasseur traîne sur ses talons.");
    expect(passageWith("menace du poing Poil de Carotte")).toBeTruthy();
    expect(passageWith("Il les laisse retomber sur ses cuisses")).toBeTruthy();
    expect(passageWith("vous avez donné à M. Lepic un verre sale")).toBeTruthy();
    expect(passageWith("Ça m’exaspère qu’on dise que je boude")).toBeTruthy();
    for (const left of ["culotte de vrai chasseur", "menace du doigt", "Monsieur Lepic, non plus", "Quand on change le plat", "grand Frère"]) expect(all, left).not.toContain(left);
  });

  it("takes the misprints the transcription corrects, and keeps the print's reading where a correction would change it", () => {
    expect(module.MISPRINTS.map(([print]) => print)).toEqual(["restan", "s", "d’étud", "&nbsp;", "murmur ient.", "usqu’au", "es", "&nsp;", "ça", "?"]);
    expect(passageWith("trouverez toujours un restant de soupe")).toBeTruthy();
    expect(passageWith("Il me semble que je ne te demande pas le Pérou")).toBeTruthy();
    expect(module.PRINTED.map(([print]) => print)).toEqual(["seneçon", "dit Poil de Carotte.", "d’ordinaire.", "?", "râclée", "halette", "Pistolet", "Romain", "—", "vas", "dit"]);
    expect(passageWith("Je vas me promener avec papa.")).toBeTruthy();
    expect(passageWith("de seneçon rongé")).toBeTruthy();
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Poil de Carotte", "madame Lepic", "grand frère Félix", "sœur Ernestine", "Honorine", "Mathilde", "Pyrame"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, never on an abbreviation, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => /(?:^|[\s’])(?:M|MM|Mme|Mlle|St|chap)\.$/u.test(text))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it.skipIf(!HAVE)("keeps every letter of the text, in order", () => {
    const read = sections();
    expect(read.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, { label, paragraphs }] of read.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const text = paragraphs.map((paragraph) => (typeof paragraph === "symbol" ? "" : paragraph.text)).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(text));
    }
  });

  it.skipIf(!HAVE)("ends a passage at each scene break, which no review's merge crosses", () => {
    let breaks = 0;
    for (const [s, { label, paragraphs }] of sections().entries()) {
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
    expect(breaks).toBe(BREAKS);
  });
});

/** The scene breaks: the blank lines inside a chapter and the rules and blanks that part the letters. */
const BREAKS = 15;
