// Un fil à la patte, Feydeau (scripts/works/fr/un-fil-a-la-patte.mjs): checks the built book file directly
// (public/books/un-fil-a-la-patte.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=un-fil-a-la-patte --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "un-fil-a-la-patte";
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
const AS_CUT = 649;
const ROMAN = ["première", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
const scenes = (act: string, numbers: string[]) => numbers.map((r) => `${act}, scène ${r}`);
/** One section for each scene, as the print heads the acts and the scenes. */
const LABELS = [...scenes("Acte premier", ROMAN.slice(0, 20)), ...scenes("Acte II", ROMAN.slice(0, 18)), ...scenes("Acte III", ROMAN.slice(0, 9))];
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** The passages that end as the print ends the speech, without a stop. */
const UNSTOPPED = [
  "BOIS-D’ENGHIEN. Il est revenu, mon Dieu, oui\u202F; il est revenu\u202F!... Allons, ça va bien\u202F! ça va très bien\u202F! Moi qui étais venu pour rompre\u202F!... ça va très bien",
  "DE CHENNEVIETTE. Eh bien\u202F! il ne l’a pas tiré\u202F!... et le cheval a gagné... Qu’est-ce que tu veux, ce n’est pas de ma faute si son jockey est un voleur",
  "TOUS. Allez-vous-en\u202F! allez-vous-en\u202F! allez-vous-en",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Un fil à la patte (un-fil-a-la-patte)", async () => {
  const { SPEAKERS } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
  const one = `(?:${[...SPEAKERS]
    .sort((a, b) => b.length - a.length)
    .map(escape)
    .join("|")})`;
  /** A speaker's name where a line opens, as the cards read it: one name, or several joined as the print joins them ("LUCETTE ET MARCELINE"). */
  const NAME = new RegExp(`^${one}(?:(?: et | ET |, )${one})*\\. `);

  it("is one book, Un fil à la patte", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Un fil à la patte"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Un fil à la patte",
      englishTitle: "Cat Among the Pigeons",
      language: "fr",
      author: "Georges Feydeau",
      category: "plays-epics",
      format: "play",
      yearLabel: "1899",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Décidé à rompre avec la chanteuse Lucette Gautier pour épouser Viviane, la fille de la baronne Duverger, Bois-d'Enghien n'ose pas lui annoncer son mariage, que Bouzin, un clerc de notaire auteur de chansons, et le général Irrigua, amoureux jaloux de Lucette, menacent sans cesse de trahir, la comédie en trois actes de Feydeau.",
    );
    // A text read from a public-domain scan asks for no credit.
    expect(work.credit).toBeUndefined();
    // Read from the scan by OCR, corrected and settled on the page images, but not proofread as a whole.
    expect(work.caution).toBe("ocr");
  });

  it("has the three acts' scenes in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on Marceline's first words and closes on the play's last", () => {
    expect(texts[0].startsWith("MARCELINE. Non, écoutez, Firmin, si vous ne servez pas, moi je tombe\u202F!")).toBe(true);
    expect(texts.at(-1)!.endsWith("BOUZIN. J’en appelle à la postérité\u202F!\nTOUS. Au poste\u202F!")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker as the print does, in capitals, at the start of a line", () => {
    for (const text of texts) expect(text, text).toMatch(NAME);
    // A line of Lucette's, whose name the print sets with a stop ("LUCETTE. qui s'est approchée"), is hers.
    expect(passageWith("ce n’est pas le suicide qui me ferait peur")).toContain("LUCETTE. Oh\u202F! ce n’est pas le suicide qui me ferait peur");
    // Names Surya read wrong, and the print's misprinted ones, set as the speaker's name.
    expect(all).not.toMatch(/BCIS|BGUZIN|SAITRI|SAI RONNE|ENGHIÉN|ENGHIÈN|ENGHEIN\.|BOIS D’|\(\d\)/);
  });

  it("puts right the OCR's misreadings, as the page images read", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(154);
    for (const printed of [
      "je n’ai jamais été mariée, moi\u202F!",
      "Non, ils me feront mourir d’inanition\u202F!",
      "Ah\u202F! le notaire\u202F! Bonjour, Maître Lentery.",
      "où yo donnais des léçouns dē francēss.",
      "Cré nom d’un chien\u202F!",
    ]) {
      expect(all, printed).toContain(printed);
    }
    // The print's own readings stay where the transcription departs from them.
    for (const kept of ["M. de Bois-d’Enghein", "quand il est oun ostacle", "the least illuess", "voici sa sa carte", "Buenos dies"]) {
      expect(all, kept).toContain(kept);
    }
    for (const misread of ["troi\u202F!", "manition", "Daine", "Incore", "1éflexions", "vcus", "ſ", "●", "remêttrai"])
      expect(all, misread).not.toContain(misread);
  });

  it("leaves out the plans, the headings, the cast lines, the stage directions and Feydeau's notes", () => {
    for (const left of ["ACTE", "SCÈNE", "RIDEAU", "Un salon chez Lucette", "Au lever du rideau", "Minaudant", "UN FIL A LA PATTE", "Tumulte"]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).not.toMatch(/[()]/);
    // The stop the print sets after a direction goes with it where the speech before it has ended its sentence...
    expect(passageWith("Alors, j’ai fait ça")).toContain("BOUZIN. Alors, j’ai fait ça\u202F! Tenez, rien que le refrain");
    expect(passageWith("je travaille toujours sans collaborateur")).toContain("sans collaborateur... Je vais porter");
    expect(all).toContain("BOIS-D’ENGHIEN. Oui\u202F?\nGais et contents");
    // ... and the print's own "!." and "...." stay (pp. 33, 173, 191 and 102).
    const printed = all.match(/[!?]\.(?!\.)/g) ?? [];
    expect(printed).toHaveLength(3);
    for (const own of ["Donnez-moi ça\u202F!. . donnez-moi ça\u202F!", "Comme vous voudrez, Madame\u202F!.", "Enlève-le\u202F!."]) expect(all, own).toContain(own);
    expect(all.match(/[^.]\.{4}(?!\.)/g)).toEqual(["e...."]);
    expect(all).toContain("tout de même.... moi qui allais lui dire");
  });

  it("keeps the lines of the songs, Bouzin's refrain on either side of his spoken aside among them", () => {
    expect(passageWith("Chacun sa façon de se divertir")).toContain(
      "Moi, j’piqu’ des éping’\nDans les p’lot’ des femm’s que j’disting’\u00A0:\nL’air n’est pas encore fait\nChacun sa façon de se divertir,\nQuand j’piqu’pas d’éping’moi, j’ai pas d’plaisir\u202F!",
    );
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
    // A closing guillemet after a mark ("dans la prairie\u202F; » les") does not carry the quotation on.
    expect(passageWith("Te souviens-tu...")).toContain("LUCETTE. Te souviens-tu...\u202F?");
  });

  it("keeps every letter of the play, in order", async () => {
    const { sceneList, SHA256 } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { ocrSources } = await load<Ocr>("../../../scripts/lib/sources/ocr.mjs");
    const zip = fileURLToPath(new URL(`../../../scripts/sources/${ID}/sela-1903-ocr.zip`, import.meta.url));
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
