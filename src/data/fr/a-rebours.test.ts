// À rebours, Joris-Karl Huysmans (scripts/works/fr/a-rebours.mjs): checks the built book file directly
// (public/books/a-rebours.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=a-rebours --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "a-rebours";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (body: string) => [string, string[][]][];
};

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/56149.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1414;
/** The passages as cut that end inside a sentence: Huysmans's longest periods, cut at a comma. */
const CUT = 7;
/** The novel's first passage and its last, as cut. */
const FIRST = "Je pense que tous les gens de lettres sont comme moi, que jamais ils ne relisent leurs œuvres lorsqu'elles ont paru.";
const LAST = "sous un firmament que n'éclairent plus les consolants fanaux du vieil espoir\u202F!";
/** The sections: the preface, the notice and the sixteen chapters. */
const LABELS = [
  "Préface écrite vingt ans après le roman",
  "Notice",
  ...["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI"].map((n) => `Chapitre ${n}`),
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("À rebours (a-rebours)", () => {
  it("is one book, the novel with its preface", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["À rebours"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "À rebours",
      englishTitle: "Against Nature",
      language: "fr",
      author: "Joris-Karl Huysmans",
      category: "novels",
      yearLabel: "1884",
    });
    expect(work.description).toBe(
      "Retiré à Fontenay, le duc Jean des Esseintes, dernier rejeton d'une race épuisée, se compose une vie d'artifices, de livres, de parfums et de pierreries, jusqu'à ce que la maladie le rende à Paris.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the preface, the notice and the sixteen chapters, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(17);
  });

  it("opens on the preface of 1903, signed, and closes on des Esseintes's prayer, without the edition's apparatus", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(passageWith("J.-K. HUYSMANS.")).toMatch(/C'est fait\.\nJ\.-K\. HUYSMANS\.\n\(1903\.\)$/);
    expect(passageWith("A en juger par les quelques portraits")).toMatch(/^A en juger par les quelques portraits conservés au château de Lourps/);
    for (const left of ["JUSTIFICATION DU TIRAGE", "TABLE DES HORS-TEXTE", "ACHEVÉ D'IMPRIMER", "FERROUD", "Note sur la Transcription", "Illustration", "pinx."]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the first word of the preface and of each chapter as a word that opens a sentence", () => {
    for (const opening of ["Plus de deux mois s'écoulèrent", "Après la vente de ses biens", "Enfoncé dans un vaste fauteuil", "Cahin-caha, quelques jours", "Des Esseintes s'enferma dans sa chambre"]) {
      expect(passageWith(opening).startsWith(opening), opening).toBe(true);
    }
    expect(all).not.toMatch(/\b(?:JE|PLUS|APRÈS|ENFONCÉ|CAHIN-CAHA|ALLUMÉ|DEPUIS) [a-zé]/);
    // Barbey d'Aurevilly's verdict stays in the capitals the print sets it in.
    expect(all).toContain("«\u202FAPRÈS UN TEL LIVRE, IL NE RESTE PLUS A L'AUTEUR QU'A CHOISIR ENTRE LA BOUCHE D'UN PISTOLET OU LES PIEDS DE LA CROIX.\u202F»");
  });

  it("sets the verses and the prescription on lines of their own", () => {
    expect(passageWith("Le soir tombait")).toContain(
      "des Fêtes Galantes\u00A0:\nLe soir tombait, un soir équivoque d'automne\u00A0:\nLes belles, se pendant rêveuses à nos bras,\nDirent alors des mots si spécieux, tout bas,\nQue notre âme, depuis ce temps, tremble et s'étonne.",
    );
    expect(passageWith("rien que la nuance")).toContain(
      "son système poétique\u00A0:\nCar nous voulons la nuance encore,\nPas la couleur, rien que la nuance\n...........................\nEt tout le reste est littérature.\nVolontiers,",
    );
    expect(passageWith("Obscène confesseur")).toMatch(/^Obscène confesseur des dévotes mort-nées\.\nC'était à peine français/);
    expect(passageWith("O miroir")).toContain(
      "que Mallarmé lui prête\u00A0:\n«\u202F..... O miroir\u202F!\n»\u202FEau froide par l'ennui dans ton cadre gelée\n»\u202FQue de fois, et pendant les heures, désolée\n",
    );
    expect(passageWith("connu la nudité")).toContain("»\u202FJ'ai de mon rêve épars connu la nudité\u202F!\u202F»");
    expect(passageWith("ferveur première")).toContain(
      "«\u202FAlors m'éveillerai-je à la ferveur première,\n»\u202FDroit et seul sous un flot antique de lumière,\n»\u202FLys\u202F! et l'un de vous tous pour l'ingénuité.\u202F»\nCe vers",
    );
    expect(passageWith("Huile de foie de morue")).toContain(
      "il lut\u00A0:\nHuile de foie de morue 20 grammes\nThé de bœuf 200 grammes\nVin de Bourgogne 200 grammes\nJaune d'œuf nº 1\nIl resta rêveur.",
    );
  });

  it("carries a quotation of several paragraphs on with the guillemet de suite", () => {
    expect(passageWith("Dont lui promit, avec serment")).toContain("»\u202FDont lui promit, avec serment, de lui donner tout ce qu'elle lui demanderait.");
    expect(passageWith("Non\u202F; jamais")).toContain("»\u202F—\u00A0Non\u202F; jamais.\u202F»");
  });

  it("sets the dashes as French spaces them, and keeps the title of Baudelaire's prose poem whole", () => {
    // The transcription runs the dash together with the words on either side ("il fait--plus que Durtal--l'éloge").
    expect(passageWith("plus que Durtal")).toContain("dont il fait — plus que Durtal — l'éloge,");
    // A reply run on after narration in its paragraph, and two paragraphs of dialogue in one passage.
    expect(passageWith("Tu n'y es pas")).toContain("Des Esseintes haussa les épaules. —\u00A0Tu n'y es pas\u202F; oh\u202F! mais pas du tout, fit-il\u202F;");
    expect(passageWith("Dans la rue, ma chère")).toMatch(/ —\u00A0Dans la rue, ma chère\. —\u00A0Tu n'es pourtant pas gris, murmura la vieille dame\./);
    expect(passageWith("Any where out of the world")).toContain("«\u202FAny where out of the world. —\u00A0N'importe où, hors du monde\u202F».");
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["des Esseintes", "Fontenay", "œuvre", "chef-d'œuvre"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but Huysmans's longest periods, cut at a comma, with French spacing and its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    // A comma, or the elided "d'" before Corbière's line.
    for (const text of cut) expect(text, text).toMatch(/(?:,|d')$/);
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
    expect(sections.map(([label]) => label)).toEqual(LABELS);
    for (const [s, [label, parts]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(parts.flat().join(" ")));
    }
  });

  it.skipIf(!existsSync(FILE))("ends a passage at each scene break, which no review's merge crosses", async () => {
    // The module marks the passage after a break (`breakBefore`), so that neither review joins it to the one before.
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const sections = sectionsOf(stripGutenbergBoilerplate(readFileSync(FILE, "utf8")));
    let breaks = 0;
    for (const [s, [label, parts]] of sections.entries()) {
      // Where each passage of the section ends and each scene before a break ends, counted in letters from its start.
      const ends = new Set<number>();
      let at = 0;
      for (const [section, , text] of book.passages) if (section === s) ends.add((at += wordsOf(text).length));
      let scene = 0;
      for (const [k, part] of parts.entries()) {
        if (k > 0) {
          expect(ends.has(scene), `${label}: a passage runs across the row of asterisks before part ${k + 1}`).toBe(true);
          breaks++;
        }
        scene += wordsOf([part].flat(2).join(" ")).length;
      }
    }
    expect(breaks).toBe(3);
  });
});
