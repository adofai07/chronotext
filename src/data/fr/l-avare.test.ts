// L'Avare, Molière (scripts/works/fr/l-avare.mjs): checks the built book file directly (public/books/l-avare.json), so
// it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=l-avare --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "l-avare";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Scene = { label: string; speeches: { speaker: string; lines: string[] }[] };
type Source = { text: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  SHA256: string;
  ERRATA: [string, string][];
  SUITE: number;
  sceneList: (source: Source) => Scene[];
};
type Ocr = { ocrSources: (file: string, sha256: string) => Source[] };

/** Passages as cut, before any review. */
const AS_CUT = 506;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"];
const scenes = (act: string, n: number) => ROMAN.slice(0, n).map((r) => `${act}, scène ${r}`);
/** The sections: the scenes of the five acts. */
const LABELS = [
  ...scenes("Acte premier", 10),
  ...scenes("Acte second", 6),
  ...scenes("Acte troisième", 15),
  ...scenes("Acte quatrième", 7),
  ...scenes("Acte cinquième", 6),
];
/** The speakers, as the print names them, in capitals. */
const SPEAKERS = [
  "HARPAGON",
  "CLÉANTE",
  "ÉLISE",
  "VALÈRE",
  "MARIANE",
  "ANSELME",
  "FROSINE",
  "MAÎTRE SIMON",
  "MAÎTRE JACQUES",
  "LA FLÈCHE",
  "BRINDAVOINE",
  "LA MERLUCHE",
  "LE COMMISSAIRE",
];
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A speaker's name where a line opens, as the cards read it. */
const NAME = new RegExp(`^(?:${[...SPEAKERS].sort((a, b) => b.length - a.length).map(escape).join("|")})\\. `);
/** The first passage of a section. */
const opening = (label: string) => texts[book.passages.findIndex(([section]) => book.sections[section][1] === label)];
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
const NNBSP = "\u202F";

describe("L'Avare (l-avare)", () => {
  it("is one book, L'Avare", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["L'Avare"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "L'Avare",
      englishTitle: "The Miser",
      language: "fr",
      author: "Molière",
      category: "plays-epics",
      format: "play",
      yearLabel: "1669",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "L'avare Harpagon, qui cache dix mille écus dans son jardin, veut épouser la jeune Mariane qu'aime son fils Cléante et donner sa fille Élise sans dot au vieil Anselme, jusqu'à ce que le vol de sa cassette et une reconnaissance inattendue dénouent tout.",
    );
    // A text read from a public-domain scan asks for no credit; read by OCR and not proofread as a whole, it is flagged.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBe("ocr");
    expect(work.books.map((b) => b.title)).toEqual(["L'Avare"]);
  });

  it("has the scenes of the five acts in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on Valère and Élise and closes on Harpagon going to his cassette", () => {
    expect(texts[0].startsWith(`VALÈRE. Hé quoi${NNBSP}! charmante Élise, vous devenez mélancolique, après les obligeantes assurances`)).toBe(true);
    expect(texts.at(-1)!.endsWith("HARPAGON. Et moi, voir ma chère cassette.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker as the print does, in capitals, at the start of a line", () => {
    for (const text of texts) expect(text, text).toMatch(NAME);
    const named = new Set<string>();
    for (const line of all.split("\n")) {
      const name = /^(\p{Lu}[\p{Lu}\p{M}’ ,-]*)\. /u.exec(line)?.[1];
      if (name) named.add(name);
    }
    expect([...named].sort()).toEqual([...SPEAKERS].sort());
    // A monologue the print heads with no name has the one its cast line gives.
    expect(opening("Acte premier, scène IV")).toMatch(/^HARPAGON\. Voilà un pendard de valet qui m’incommode fort/);
    expect(opening("Acte quatrième, scène VII")).toMatch(new RegExp(`^HARPAGON\\. Au voleur${NNBSP}! au voleur${NNBSP}! à l’assassin`));
  });

  it("puts back what the OCR lost on the faded pages, as the page prints it", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA.length).toBeGreaterThan(400);
    for (const restored of [
      `ÉLISE. Hélas${NNBSP}! mon frère, ne parlons point de ma sagesse${NNBSP};`,
      "CLÉANTE. Une jeune personne qui loge depuis peu en ces quartiers, et qui semble être faite pour donner de l’amour",
      "une bonne femme de mère qui est presque toujours malade",
      "LA FLÈCHE. Pardonnez-moi. Notre maitre Simon, le courtier qu’on nous a donné",
      "Lui, se mêler d’aimer",
      "HARPAGON. Et moi, voir ma chère cassette.",
    ]) {
      expect(all, restored).toContain(restored);
    }
    for (const misread of ["métancalique", "GLÂNTE", "Illà", "nuna", "fître", "funjaire", "confade", "trecler", "Et troi", "Cusfa"]) expect(all, misread).not.toContain(misread);
    // The misprint the transcription corrects ("Plût à Dieu que les eusse").
    expect(all).toContain("Plût à Dieu que je les eusse");
  });

  it('sets "maître" and "maitre" as the page prints each', () => {
    // Where the page shows a circumflex, worn to one stroke or not (pp. 46, 59 and 65)...
    for (const circumflex of [
      "Notre maître Simon qui parle à votre père",
      "Je me suis engagé, maître Jacques, à donner ce soir à souper",
      "A ce que je puis voir, maître Jacques, on paie mal votre franchise",
      "Ah\u202F! monsieur maître Jacques, ne vous fâchez pas",
    ]) {
      expect(all, circumflex).toContain(circumflex);
    }
    // ... and where it shows a dot, or on a faded page no mark (pp. 19, 41, 59, 83–85 and 106).
    for (const dot of ["les a faits les maitres de nos vœux", "Notre maitre Simon, le courtier", "Or çà, maitre Jacques", "toi-même, maitre Jacques", "Mon pauvre maitre Jacques", "HARPAGON. Maitre Jacques."]) {
      expect(all, dot).toContain(dot);
    }
  });

  it("keeps the print's own forms", () => {
    for (const kept of ["Je parle.. je parle à mon bonnet", "plutôt que de manquer a ce que je vous dois", "mon pere est mon rival", "dont les yeux maudits assiégent", "toutes lès peines du monde", "Ote-toi de mes yeux", "les graces", "nos desirs", "étoit"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("sets the articles La Flèche reads out between their guillemets, without the print's guillemets de suite", async () => {
    const { SUITE } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(SUITE).toBe(21);
    expect(all).toContain(`LA FLÈCHE. «${NNBSP}Supposé que le prêteur voie toutes ses sûretés, et que l’emprunteur soit majeur,`);
    expect(all).toContain(`auquel il importe le plus que l’acte soit dûment dressé.${NNBSP}»`);
    expect(all).toContain("Plus, un pavillon à queue, d’une bonne serge d’Aumale rose sèche");
    expect(all.match(/«/g)).toHaveLength(all.match(/»/g)!.length);
    expect(all).not.toMatch(/(^|\s)»\s\p{Ll}/mu);
  });

  it("leaves out the notes and their calls, the headings, the directions and the act ends", () => {
    for (const left of ["Louandre", "Voltaire", "Bret.", "Aimé Martin", "Riccoboni", "PERSONNAGES", "SCÈNE", "ACTE", "FIN DU", "[", "]", "bas, à", "en souffle une"]) expect(all, left).not.toContain(left);
    expect(all).not.toMatch(/\d/);
    expect(all).not.toMatch(/[()]/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\uE000-\uF8FF\u0000-\u0009\u000B-\u001F'_]|^\s|\s$| \n|\n |  /;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the play, in order", async () => {
    const { sceneList, SHA256 } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { ocrSources } = await load<Ocr>("../../../scripts/lib/sources/ocr.mjs");
    const zip = fileURLToPath(new URL(`../../../scripts/sources/${ID}/louandre-1910-ocr.zip`, import.meta.url));
    const read = sceneList(ocrSources(zip, SHA256)[0]);
    expect(read.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, scene] of read.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      // Each passage names the speaker of each speech it holds, and of the speech it opens inside.
      const spoken = passages.join("\n").split("\n").map((line) => line.replace(NAME, "")).join("\n");
      expect(wordsOf(spoken), scene.label).toBe(wordsOf(scene.speeches.flatMap((speech) => speech.lines).join(" ")));
    }
  });
});
