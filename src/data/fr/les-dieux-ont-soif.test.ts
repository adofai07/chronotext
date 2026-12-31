// Les Dieux ont soif, Anatole France (scripts/works/fr/les-dieux-ont-soif.mjs): checks the built book file directly
// (public/books/les-dieux-ont-soif.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=les-dieux-ont-soif --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them,
// never across a scene break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "les-dieux-ont-soif";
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
  ERRATA: [string, string, string, number][];
  sectionsOf: (pages: { html: string }[]) => { label: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 1704;
/** The passages as cut that end inside a sentence: one long period cut at a comma (chapter II). */
const CUT = 1;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI", "XXVII", "XXVIII", "XXIX"];
const LABELS = ROMAN.map((numeral) => `Chapitre ${numeral}`);
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Évariste Gamelin, peintre, élève de David, membre de la section du Pont-Neuf, précédemment section Henri IV";
const LAST = "Élodie laissa retomber sur l’oreiller sa tête heureuse et lasse.";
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
/** The module's chapters, read from the cached pages. */
const sections = async (module: Module) => module.sectionsOf(module.PAGES.map(([, revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
const HAVE = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).PAGES.every(([, revid]) => existsSync(cached(revid)));

describe("Les Dieux ont soif (les-dieux-ont-soif)", () => {
  it("is one book, Les Dieux ont soif", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Les Dieux ont soif"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Les Dieux ont soif",
      englishTitle: "The Gods Will Have Blood",
      language: "fr",
      author: "Anatole France",
      category: "novels",
      yearLabel: "1912",
    });
    expect(work.description).toBe(
      "Sous la Terreur, le peintre Évariste Gamelin, devenu juré au Tribunal révolutionnaire, envoie à l'échafaud le vieux Brotteaux et l'émigré Maubel, qu'il croit le séducteur d'Élodie, puis y monte à son tour avec Robespierre après Thermidor.",
    );
    // Wikisource asks for no credit, the text measured within the bar needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Les Dieux ont soif"]);
  });

  it("has the twenty-nine chapters, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on Gamelin at the Barnabites and closes on Élodie, without the print's FIN or the table", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of [" FIN", "TABLE", "Chapitre I", "Calmann"]) expect(all, left).not.toContain(left);
  });

  it("puts right the transcription's departures from the 1912 print", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA.length).toBe(124);
    // Words: the print's, as its scan and Gutenberg's text read them.
    expect(passageWith("deux fois la semaine")).toContain("C’est dans cette nef que, deux fois la semaine, de cinq heures");
    expect(passageWith("toits d’ardoise ")).toContain("leurs nobles toits d’ardoise contre deux ou trois");
    expect(passageWith("que l’un l’offrît")).toContain("que l’un l’offrît, que l’autre l’acceptât");
    expect(passageWith("il craignit d’avoir offensé")).toBeTruthy();
    expect(passageWith("de Bailly, de Pétion, de Brissot")).toBeTruthy();
    expect(passageWith("Delourmel avisa, au coin")).toBeTruthy();
    for (const left of ["par semaine", "d’ardoises", "Piéton", "Demourmel", "ci-devant devant", "Marceline", "tout entière de ses ondes"]) expect(all, left).not.toContain(left);
    // Capitals and stops: the print's.
    expect(passageWith("monsieur Gail")).toContain("j’allai prier monsieur Gail, qui professait");
    expect(all).not.toContain("Monsieur Gamelin");
    expect(passageWith("Vous ne l’emmenez pas")).toContain("Vous ne l’emmenez pas\u202F? ce n’est pas possible");
    expect(passageWith("l’Amour Peintre, dans la chambre bleue")).toBeTruthy();
  });

  it("takes the misprints the transcription corrects, and keeps the print's reading where a correction would change it", async () => {
    const { MISPRINTS, PRINTED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(MISPRINTS.map(([print]) => print)).toEqual(["deux", "parles"]);
    expect(passageWith("en s’attaquant à l’un d’eux")).toBeTruthy();
    expect(passageWith("Ne parle pas ainsi, maman")).toBeTruthy();
    expect(PRINTED.map(([print]) => print)).toEqual(["frémissants", "et", "cela", "voyaient", "lune", "Lesueur", "Hubert-Robert", "querir", "n’excitait", "Et", "empruntés", "père", "Foucher", "Peintre"]);
    expect(passageWith("va querir de l’eau")).toBeTruthy();
    expect(passageWith("ses bras frémissants du désir de peindre")).toBeTruthy();
    expect(all).toContain("le père Longuemare");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Évariste Gamelin", "Brotteaux", "Élodie", "Longuemare", "Athénaïs", "cœur", "Louis XIV"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("sets the verse sung at Orangis and the address of Maubel's letter on lines of their own", () => {
    expect(passageWith("Je suis Denis")).toContain("Je suis Denis et saint de mon métier,\nJ’aime la Gaule…");
    expect(passageWith("Quelques-uns prirent le cochon")).toContain("Quelques-uns prirent le cochon\nDe ce bon saint Antoine,\nEt, lui mettant un capuchon,\nIls en firent un moine.\nIl n’en coûtait que la façon…");
    expect(passageWith("née Maubel.")).toContain("écrivit la suscription\u00A0:\nÀ la citoyenne Clémence Dezeimeries, née Maubel.\nLa Réole.");
    // The passages with lines set apart (3 after the reviews join two of them).
    expect(texts.filter((text) => text.includes("\n")).length).toBe(3);
  });

  it("ends every passage on a sentence, never on an abbreviation, with its guillemets paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    expect(texts.filter((text) => /(?:^|[\s’])(?:M|MM|Mme|Mlle|St|chap)\.$/u.test(text))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
    // The indictment of chapter XXIV, a speech opened by a dash and carried on with the guillemet de suite.
    expect(passageWith("L’un des plus pernicieux auteurs")).toContain("il disait\u00A0: «\u202F—\u00A0L’un des plus pernicieux auteurs");
  });

  it.skipIf(!HAVE)("keeps every letter of the text, in order", async () => {
    const module = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const read = await sections(module);
    expect(read.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, { label, paragraphs }] of read.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const text = paragraphs.map((paragraph) => (typeof paragraph === "symbol" ? "" : paragraph.text)).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(text));
    }
  });

  it.skipIf(!HAVE)("ends a passage at each scene break, which no review's merge crosses", async () => {
    const module = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    let breaks = 0;
    for (const [s, { label, paragraphs }] of (await sections(module)).entries()) {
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
    expect(breaks).toBe(13);
  });
});
