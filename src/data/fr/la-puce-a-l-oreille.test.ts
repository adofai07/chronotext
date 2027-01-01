// La Puce à l'oreille, Feydeau (scripts/works/fr/la-puce-a-l-oreille.mjs): checks the built book file directly
// (public/books/la-puce-a-l-oreille.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-puce-a-l-oreille --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "la-puce-a-l-oreille";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Source = { source: string; text: string; pages: { page: number; start: number; end: number }[] };
type Scene = { label: string; speeches: { speaker: string; lines: string[] }[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [number, string, string][];
  SHA256: string;
  SPEAKERS: string[];
  sceneList: (source: Source) => Scene[];
};
type Ocr = { ocrSources: (file: string, sha256: string) => Source[] };

/** Passages as cut, before any review. */
const AS_CUT = 804;
const ROMAN = ["première", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII"];
const scenes = (act: string, numbers: string[]) => numbers.map((r) => `${act}, scène ${r}`);
/** One section for each scene, as the print heads the acts and the scenes: the third act has no scene X. */
const LABELS = [
  ...scenes("Acte premier", ROMAN.slice(0, 13)),
  ...scenes("Acte deuxième", ROMAN.slice(0, 16)),
  ...scenes("Acte troisième", [...ROMAN.slice(0, 9), ...ROMAN.slice(10, 17)]),
];
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** The passages that end as the print ends the speech, without a stop. */
const UNSTOPPED = ["RAYMONDE. Faut bien faire son apprentissage,"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("La Puce à l'oreille (la-puce-a-l-oreille)", async () => {
  const { SPEAKERS } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
  const one = `(?:${[...SPEAKERS]
    .sort((a, b) => b.length - a.length)
    .map(escape)
    .join("|")})`;
  /** A speaker's name where a line opens, as the cards read it: one name, or several joined as the print joins them. */
  const NAME = new RegExp(`^${one}(?:(?: et |, )${one})*\\. `);

  it("is one book, La Puce à l'oreille", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["La Puce à l'oreille"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "La Puce à l'oreille",
      englishTitle: "A Flea in Her Ear",
      language: "fr",
      author: "Georges Feydeau",
      category: "plays-epics",
      format: "play",
      yearLabel: "1909",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Pour éprouver la fidélité de son mari Victor-Emmanuel Chandebise, Raymonde lui fait écrire par son amie Lucienne la lettre d'une inconnue qui lui donne rendez-vous à l'hôtel du Minet-Galant, où le valet Poche, son sosie, sème la confusion, la comédie en trois actes de Feydeau.",
    );
    // A text read from a public-domain scan asks for no credit.
    expect(work.credit).toBeUndefined();
    // Read from the scan by OCR, corrected and settled on the page images, but not proofread as a whole.
    expect(work.caution).toBe("ocr");
  });

  it("has the three acts' scenes in order, numbered as the print numbers them", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on Camille's first words and closes on the play's last", () => {
    expect(texts[0].startsWith("CAMILLE. Allons, voyons\u202F!\nANTOINETTE. Mais n’aie donc pas peur, quoi\u202F? Les patrons sont sortis.")).toBe(true);
    expect(texts.at(-1)!.endsWith("CAMILLE. Eh\u202F! bien moi écoutez si vous m’en croyez...\nTOUS. Ah\u202F! Non, demain\u202F! demain\u202F!")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker as the print does, in capitals, at the start of a line", () => {
    for (const text of texts) expect(text, text).toMatch(NAME);
    // A line of Olympe's, whose name carries the call of Feydeau's note ("OLYMPE,* qui a paru"), is hers.
    expect(passageWith("A qui en as-tu donc, Ferraillon\u202F?")).toContain("OLYMPE. A qui en as-tu donc, Ferraillon\u202F?");
    // Names Surya read wrong, and the print's FERRAILON, set as the speaker's name.
    expect(all).not.toMatch(/CHÂNDEBISE|RAYMONDÈ|GAMILLE|LUGIENNE|HOMÈNIDÈS|FERRAILON\b|FINACHE’|\(\d\)/);
  });

  it("puts right the OCR's misreadings, as the page images read", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(182);
    for (const printed of [
      "Elle est tout le temps à fouiner dans l’appartement",
      "Moi-vous\u202F! parfaitement\u202F!",
      "je n’ai pas voulu laisser un oncle à moi dans la mistoufle",
      "Vous êtes sûr de la fidélité de madame de Histangua.",
      "Mais je ne m’ trompe pas\u202F! c’est la livrée de Poche\u202F!...",
      "Une ressemblance pareille\u202F!...",
    ]) {
      expect(all, printed).toContain(printed);
    }
    // The print's own readings stay where the transcription departs from them.
    for (const kept of [
      "C’est pour ça que tu me regardais, hien\u202F?",
      "Ah\u202F! Chandébissse, eh\u202F! bien.",
      "une course d’un loin",
      "Oui, madame\u202F!.., C’est même",
    ]) {
      expect(all, kept).toContain(kept);
    }
    for (const misread of ["souiner", "Ouit", "Moi-rous", "presez", "Hlistangua", "mistousse", "trouve-ras", " | ", "[", "■"])
      expect(all, misread).not.toContain(misread);
  });

  it("leaves out the plans, the headings, the cast lines, the stage directions and Feydeau's notes", () => {
    for (const left of ["ACTE", "SCÈNE", "Plantation", "Décor", "Rideau", "Il s’assied", "Au lever du rideau", "habilleurs", "régisseur"]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).not.toMatch(/^FIN$/m);
    // The one parenthesis left is the print's gloss, set in the type of the speech.
    expect(all.match(/[()]/g)).toHaveLength(2);
    expect(passageWith("(Qui ça\u202F?)")).toContain("CAMILLE. Hi ha\u202F? (Qui ça\u202F?)");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\uE000-\uF8FF\u0000-\u0009\u000B-\u001F'_/|*°]|^\s|\s$| \n|\n |  /;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
  });

  it("ends every passage on a sentence, but where the print's speech has no stop, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr")).map((text) => text.split("\n").at(-1))).toEqual(UNSTOPPED);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
    // The dictated letter's guillemets, which the print opens in one speech and closes in another, are paired in each.
    expect(all).not.toMatch(/«\u202F«|»\u202F»/);
  });

  it("keeps every letter of the play, in order", async () => {
    const { sceneList, SHA256 } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { ocrSources } = await load<Ocr>("../../../scripts/lib/sources/ocr.mjs");
    const zip = fileURLToPath(new URL(`../../../scripts/sources/${ID}/theatrale-1910-ocr.zip`, import.meta.url));
    const list = sceneList(ocrSources(zip, SHA256)[0]);
    expect(list.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, scene] of list.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      // Each passage names the speaker of each speech it holds, and of the speech it opens inside.
      const spoken = passages
        .join("\n")
        .split("\n")
        .map((line) => line.replace(NAME, ""))
        .join("\n");
      expect(wordsOf(spoken), scene.label).toBe(wordsOf(scene.speeches.flatMap((speech) => speech.lines).join(" ")));
    }
  });
});
