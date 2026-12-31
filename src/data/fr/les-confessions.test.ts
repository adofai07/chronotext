// Les Confessions, Jean-Jacques Rousseau (scripts/works/fr/les-confessions.mjs): checks the built book file directly
// (public/books/les-confessions.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=les-confessions --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a book, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "les-confessions";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number][];
  MISPRINTS: [string, string, number][];
  PRINTED: [string, string, number][];
  ERRATA: [string, string, string, string][];
  CAPTIONS: [string, string][];
  sectionsOf: (pages: { html: string }[]) => { label: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 5754;
const LABELS = ["premier", "second", "troisième", "quatrième", "cinquième", "sixième", "septième", "huitième", "neuvième", "dixième", "onzième", "douzième"].map(
  (ordinal) => `Livre ${ordinal}`,
);
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Je forme une entreprise qui n’eut jamais d’exemple, et dont l’exécution n’aura point d’imitateur.";
const LAST = "Tel fut le fruit que je tirai de cette lecture et de ma déclaration.";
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
const HAVE = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).PAGES.every(([, revid]) => existsSync(cached(revid)));

describe("Les Confessions (les-confessions)", () => {
  it("is one book, Les Confessions", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Les Confessions"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Les Confessions",
      englishTitle: "Confessions",
      language: "fr",
      author: "Jean-Jacques Rousseau",
      category: "memoirs-letters",
      yearLabel: "1782–1789 / 1889",
    });
    expect(work.description).toMatch(/^De son enfance à Genève à sa fuite de l'île Saint-Pierre, Rousseau raconte sa vie/);
    // Wikisource asks for no credit, the text measured within the bar needs no caution, and the work is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the twelve books, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the first words of book I and closes on the reading at Madame d'Egmont's", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out Claretie's preface, the editors' date lines, the headings and the illustrations' captions", async () => {
    const { CAPTIONS } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(CAPTIONS).toHaveLength(48);
    for (const [, caption] of CAPTIONS) expect(texts.filter((text) => text.split("\n").includes(caption)), caption).toEqual([]);
    for (const left of ["Claretie", "JULES CLARETIE", "1712-1728", "LIVRE PREMIER", "Le Peigne cassé", "Partie d’échecs avec le Prince de Conti", "Launette"]) {
      expect(all, left).not.toContain(left);
    }
    // Rousseau's own labels of the letters he copies stay.
    expect(passageWith("Billet de madame d’Épinay, liasse A, n° 44.")).toContain("Billet de madame d’Épinay, liasse A, n° 44.\n«\u202FPourquoi donc");
    expect(texts.filter((text) => /(^|\n)réponse\.(\n|$)/.test(text))).toHaveLength(2);
  });

  it("puts right the transcription's departures from the 1889 print", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA.length).toBe(78);
    // Wording: the print's, as its scans read.
    expect(passageWith("dégénérait probablement en fureur")).toBeTruthy();
    expect(passageWith("dont ils puissent dire la même chose")).toBeTruthy();
    expect(passageWith("seul pouvait inspirer")).toBeTruthy();
    expect(passageWith("de fort bonnes leçons")).toBeTruthy();
    expect(passageWith("la honte seule fit mon imprudence")).toBeTruthy();
    for (const left of ["apparemment en fureur", "en dire autant, qu", "semblait pouvoir inspirer", "de force bonnes leçons", "fit mon impudence", "n° i."]) {
      expect(all, left).not.toContain(left);
    }
    // Capitals and stops: the print's.
    expect(passageWith("de la part de monsieur le comte")).toBeTruthy();
    expect(passageWith("Nous la perdîmes enfin, je la vis expirer.")).toBeTruthy();
    // The print sets "héron" three times in book III and VI, and "Héron" once in book VII.
    expect(all.match(/fontaine de héron/g)).toHaveLength(3);
    expect(texts.filter((text) => text.includes("fontaine de Héron"))).toEqual([passageWith("Voilà comment ma fontaine de Héron fut encore cassée")]);
    expect(all).not.toContain("un Antonin");
    expect(passageWith("Je mets sans crainte sa quatrième Partie")).toBeTruthy();
    expect(passageWith("jugis aquæ fons")).toBeTruthy();
  });

  it("takes the misprints the transcription corrects, and keeps Rousseau's words where a correction would change them", async () => {
    const { MISPRINTS, PRINTED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(MISPRINTS.map(([print]) => print)).toEqual(["chose,", "levis", "ressemblait", "ne"]);
    expect(passageWith("Beaucoup d’autres meilleures choses étaient à ma portée")).toBeTruthy();
    expect(PRINTED.map(([print]) => print)).toEqual(["faucigneran", "d’homme"]);
    expect(passageWith("un jeune abbé faucigneran")).toBeTruthy();
    expect(passageWith("Environné de dames, et seul d’homme sur le devant de la loge")).toBeTruthy();
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\uFEFF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |\s,|_|--|\[|\]/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    // Asterisks only as Rousseau sets them for a name he leaves out ("les Confessions du comte de***").
    expect(all.replace(/\p{L}\*\*\*/gu, "")).not.toContain("*");
    for (const kept of ["madame de Warens", "Thérèse", "Diderot", "Grimm", "madame d’Houdetot", "l’Ermitage", "cœur", "Charmettes"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("reads each book's decorated initial as its letter, and joins the paragraphs an illustration's page parts", () => {
    expect(passageWith("Hoc erat in votis")).toMatch(/^Hoc erat in votis/);
    expect(all).not.toMatch(/(^|\s)e forme une entreprise/);
    expect(passageWith("partagée jusqu’alors entre deux ou trois ministres en guerre ouverte")).toBeTruthy();
    expect(passageWith("des demi-talents en tout genre")).toBeTruthy();
  });

  it("sets the verse and lines Rousseau quotes on lines of their own", () => {
    expect(passageWith("Auctius atque")).toContain("Je ne puis pas ajouter\u00A0:\nAuctius atque\nDi melius fecere\u202F;\nmais n’importe");
    expect(passageWith("Conservami la bella")).toContain("commençait ainsi\u00A0:\nConservami la bella\nChe si m’accende il cor.");
    expect(passageWith("Quos vult perdere")).toContain("\nQuos vult perdere Jupiter dementat.");
    expect(passageWith("«\u202FÀ l’Ermitage, le 23 novembre 1757.")).toContain("Voici ma lettre.\n«\u202FÀ l’Ermitage, le 23 novembre 1757.");
  });

  it("ends every passage on a sentence, never on an abbreviation, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => /(?:^|[\s’])(?:M|P|MM|Mme|Mlle|St)\.$/u.test(text))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it.skipIf(!HAVE)("keeps every letter of the text, in order", async () => {
    const module = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const read = module.sectionsOf(module.PAGES.map(([, revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
    expect(read.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, { label, paragraphs }] of read.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const text = paragraphs.map((paragraph) => (typeof paragraph === "symbol" ? "" : paragraph.text)).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(text));
    }
  });
});
