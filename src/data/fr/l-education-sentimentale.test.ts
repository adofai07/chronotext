// L'Éducation sentimentale, Gustave Flaubert (scripts/works/fr/l-education-sentimentale.mjs): checks the built book
// file directly (public/books/l-education-sentimentale.json), so it runs before the work is in the catalog.
// Rebuild with
//   node scripts/build-books.mjs --only=l-education-sentimentale --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "l-education-sentimentale";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (texts: string[]) => [string, Paragraph[]][];
};

/** The two Gutenberg files the module pins, as the build caches them (the coverage check is skipped without them). */
const FILES = [49773, 52893].map((id) => new URL(`../../../.cache/gutenberg/${id}.txt`, import.meta.url));
/** Passages as cut, before any review. */
const AS_CUT = 4010;
/** The novel's first passage and its last, as cut. */
const FIRST = "Le 15 septembre 1840, vers six heures du matin, la Ville-de-Montereau, près de partir, fumait à gros tourbillons devant le quai Saint-Bernard.";
const LAST = "«\u202F—\u00A0Oui, peut-être bien\u202F? C'est là ce que nous avons eu de meilleur\u202F!\u202F» dit Deslauriers.";
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];
/** The sections: the chapters of the three parts. */
const LABELS = [
  ...ROMAN.slice(0, 6).map((n) => `Première partie, chapitre ${n}`),
  ...ROMAN.slice(0, 6).map((n) => `Deuxième partie, chapitre ${n}`),
  ...ROMAN.slice(0, 7).map((n) => `Troisième partie, chapitre ${n}`),
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("L'Éducation sentimentale (l-education-sentimentale)", () => {
  it("is one book, the novel joined from its two volumes", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["L'Éducation sentimentale"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "L'Éducation sentimentale",
      englishTitle: "Sentimental Education",
      language: "fr",
      author: "Gustave Flaubert",
      category: "novels",
      yearLabel: "1869",
    });
    expect(work.description).toBe(
      "De 1840 au coup d'État de 1851, Frédéric Moreau aime en vain Mme Arnoux, entre Rosanette, Mme Dambreuse, ses amis Deslauriers et Sénécal et la révolution de 1848.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the nineteen chapters of the three parts, in order, the second part going on across the volumes", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
    expect(passageWith("La Maréchale était prête et l'attendait.").startsWith("La Maréchale était prête")).toBe(true);
  });

  it("opens on the Ville-de-Montereau and closes on the two friends' last words, without the volumes' apparatus", () => {
    expect(texts[0].startsWith(`${FIRST} `)).toBe(true);
    // The reviews join the two friends' last words where a cut closed and reopened them: the marks the cut added go.
    expect(texts.at(-1)!.endsWith(`dit Frédéric. ${LAST.slice(2)}`)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["FIN DU", "VOLUME", "(SUITE)", "QUANTIN", "TOUS DROITS", "TABLE", "CHAPITRE PREMIER", "Liste des modifications", "Au lecteur", "L'ÉDUCATION SENTIMENTALE"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the sign, the songs and the letters' short lines on lines of their own", () => {
    expect(passageWith("JACQUES ARNOUX.")).toMatch(/il lut sur une plaque de marbre\u00A0:\nJACQUES ARNOUX\.\nComment n'avait-il pas songé à elle/);
    expect(passageWith("Ah\u202F! j'ai t'y ri")).toContain("le refrain\u00A0:\nAh\u202F! j'ai t'y ri, j'ai t'y ri,\nDans ce gueusard de Paris\u202F!\nsoulevait des trépignements");
    expect(passageWith("Justice de paix du Havre")).toMatch(/Enfin il lut\u00A0:\n«\u202FJustice de paix du Havre, 3e arrondissement\.\n»\u202FMonsieur,\n»\u202FM\. Moreau, votre oncle, étant mort ab intestat\.\.\.\u202F»\nIl héritait\u202F!/);
    expect(passageWith("Ma femme se joint à moi")).toMatch(/«\u202FQuoi de neuf\u202F\?\n»\u202FMa femme se joint à moi, cher ami, dans l'espérance, etc\.\n»\u202FA vous\.\u202F»\nEt un parafe\./);
    expect(passageWith("Mon vieux,")).toContain("«\u202FMon vieux,\n»\u202FLa poire est mûre.");
    expect(passageWith("Chapeau bas")).toMatch(/la poésie du jour\u00A0:\nChapeau bas devant ma casquette,\nA genoux devant l'ouvrier\u202F!$/);
  });

  it("closes a dialogue's quotation before the narration the print sets inside it, and opens it at the replies that close it", () => {
    expect(passageWith("C'était le nom du jeune homme")).toContain("«\u202FTu ne nous reconnais pas\u202F? dit Hussonnet.\u202F» C'était le nom du jeune homme à moustaches.");
    expect(passageWith("Madame est-elle là")).toContain("«\u202FMadame est-elle là\u202F?\u202F» «\u202F—\u00A0Entrez\u202F!\u202F»");
    expect(passageWith("jolies jambes")).toContain("a-t-elle toujours d'aussi jolies jambes\u202F?\u202F» prouvant par ce mot");
    expect(all).toContain("Frédéric se taisait. «\u202FUne commission dont j'étais chargé");
    expect(passageWith("Je dormais dessus")).not.toContain("«\u202FLa table");
    expect(passageWith("votre bonne avait raison")).toContain("reprit la Maréchale, votre bonne avait raison");
    expect(passageWith("Il faut passer de la brune")).toMatch(/^«\u202FIl faut passer de la brune à la blonde\u202F! —\u00A0Est-ce votre avis, père Dussardier\u202F\?\u202F»/);
    // The transcription's slip, as the print reads.
    expect(all).toContain("une marmotte dans une boîte");
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]\u2060-\u2064\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["Frédéric", "Deslauriers", "Rosanette", "Mme Arnoux", "Nogent", "cœur", "Una oracion funebre"]) expect(all, kept).toContain(kept);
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

  it.skipIf(FILES.some((file) => !existsSync(file)))("keeps every letter of the novel, in order", async () => {
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const raws = FILES.map((file) => stripGutenbergBoilerplate(readFileSync(file, "utf8")));
    // Against the files themselves: each volume from its first part's heading to its closing line, less the headings,
    // with the one slip of the transcription that changes a letter put right.
    const bodies = [
      raws[0].slice(raws[0].indexOf("PREMIÈRE PARTIE\n\nL'ÉDUCATION SENTIMENTALE"), raws[0].indexOf("FIN DU PREMIER VOLUME.")),
      raws[1].slice(raws[1].indexOf("  DEUXIÈME PARTIE\n      (SUITE)"), raws[1].indexOf("FIN DU DEUXIÈME VOLUME.")).replace("une boite lui", "une boîte lui"),
    ];
    const headings = /^\s*(?:[IVX]+|(?:PREMIÈRE|DEUXIÈME|TROISIÈME) PARTIE|\(SUITE\)|L'ÉDUCATION SENTIMENTALE)$/gm;
    expect(wordsOf(all)).toBe(wordsOf(bodies.join("\n").replace(headings, "")));
    const sections = sectionsOf(raws);
    expect(sections.map(([label]) => label)).toEqual(LABELS);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const text = paragraphs.map((paragraph) => (typeof paragraph === "symbol" ? "" : paragraph.text)).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(text));
    }
  });
});
