// Bouvard et Pécuchet, Gustave Flaubert (scripts/works/fr/bouvard-et-pecuchet.mjs): checks the built book file directly
// (public/books/bouvard-et-pecuchet.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=bouvard-et-pecuchet --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "bouvard-et-pecuchet";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (text: string) => [string, Paragraph[]][];
};

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/66505.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 2605;
/** The novel's first passage and its last, as cut: the manuscript stops on the way to the lecture. */
const FIRST = "Comme il faisait une chaleur de trente-trois degrés, le boulevard Bourdon se trouvait absolument désert.";
const LAST = "et ils étaient fort émus quand ils traversèrent le village et arrivèrent à l'hôtel de la Croix d'Or...";
const LABELS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"].map((n) => `Chapitre ${n}`);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Bouvard et Pécuchet (bouvard-et-pecuchet)", () => {
  it("is one book, the ten chapters Flaubert wrote", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Bouvard et Pécuchet"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Bouvard et Pécuchet",
      englishTitle: "Bouvard and Pécuchet",
      language: "fr",
      author: "Gustave Flaubert",
      category: "novels",
      yearLabel: "1881 / 1885",
    });
    expect(work.description).toBe(
      "Deux copistes parisiens, Bouvard et Pécuchet, retirés à Chavignolles grâce à un héritage, essaient tour à tour l'agriculture, la chimie, l'histoire, la politique, l'amour et la religion, et échouent en tout.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the ten chapters, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the boulevard Bourdon and stops where the manuscript does, without Maupassant's study or the plan", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["ÉTUDE SUR GUSTAVE FLAUBERT", "GUY DE MAUPASSANT", "UNE NUIT DE DON JUAN", "Ici s'arrête", "extrait du plan", "CONFÉRENCE", "Discours de Pécuchet", "Ils s'y mettent", ". . .", "QUANTIN", "TABLE", "Au lecteur"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the notary's letter, the verse and Mme Dumouchel's salutation on lines of their own", () => {
    expect(passageWith("Me TARDIVEL")).toContain("Bouvard montra les lignes suivantes\u00A0:\nSavigny-en-Septaine, 14 janvier 1839.\nÉTUDE\nDE\nMe TARDIVEL\nNotaire\nMONSIEUR,\nJe vous prie de vous rendre en mon étude");
    expect(passageWith("Agréez, monsieur")).toMatch(/une disposition très importante\.\nAgréez, monsieur, l'assurance de mes respects\.\nTARDIVEL,\nNotaire\.$/);
    expect(passageWith("je brûle pour Thésée")).toMatch(/\nOui, prince, je languis, je brûle pour Thésée,\nJe l'aime\u202F!\nEt, parlant au profil de Pécuchet/);
    expect(passageWith("N'est-ce pas qu'il est doux")).toContain("ses dents.\nN'est-ce pas qu'il est doux\nD'aimer, et de savoir qu'on vous aime à genoux\u202F?");
    expect(passageWith("Inventez des ressorts")).toMatch(/\nInventez des ressorts qui puissent m'attacher,\ndit Boileau\. Par quel moyen inventer des ressorts\u202F\?\nQue dans tous vos discours/);
    expect(passageWith("A nous l'animal timide")).toMatch(/Au pas de course\u00A0:\nA nous l'animal timide\u202F!\nAtteignons le cerf rapide\u202F!\nOui, nous vaincrons\u202F!\nCourons\u202F! courons\u202F! courons\u202F!$/);
    expect(passageWith("CHARPEAU")).toMatch(/\n«\u202FMONSIEUR,\n»\u202FCraignant que M\. Pécuchet ne soit malade/);
  });

  it("sets the print's quotation marks in today's way, and mends its slips in them", () => {
    expect(passageWith("CHARPEAU")).toContain("De qui donc la signature\u202F? «\u202F—\u00A0Olympe DUMOUCHEL, née CHARPEAU.\u202F»");
    expect(passageWith("Il est son image")).toContain("«\u202FIl est son image\u202F», écrit Bossuet.");
    expect(passageWith("dispensé d'avoir raison")).toContain("d'un tyran. Il est même, dit Jurieu, dispensé d'avoir raison.\u202F»");
    expect(passageWith("treize sur la nappe")).toContain("on en vit treize sur la nappe, formant la croix.");
    expect(all).not.toContain("formant la croix.\u202F»");
    expect(passageWith("Debetur pueris")).toContain("vous savez\u00A0: Debetur pueris.\u202F»");
    expect(passageWith("Comme vous êtes drôle")).toContain("«\u202F—\u00A0Comme vous êtes drôle\u202F!\u202F»");
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]\u2060-\u2064\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["Chavignolles", "Mme Bordin", "Gorju", "Vaucorbeil", "Hégel", "cœur", "nº 9"]) expect(all, kept).toContain(kept);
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
    // Against the file itself: from the novel's title over chapter I to the publisher's notice, less the headings.
    const start = raw.indexOf("BOUVARD ET PÉCUCHET\n\n\n\n\nI\n");
    const body = raw.slice(start, raw.indexOf("_Ici s'arrête le manuscrit", start));
    expect(wordsOf(all)).toBe(wordsOf(body.replace(/^(?:[IVX]+|BOUVARD ET PÉCUCHET)$/gm, "")));
    const sections = sectionsOf(raw);
    expect(sections.map(([label]) => label)).toEqual(LABELS);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const text = paragraphs.map((paragraph) => (typeof paragraph === "symbol" ? "" : paragraph.text)).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(text));
    }
  });
});
