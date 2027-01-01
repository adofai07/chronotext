// Dom Juan, Molière (scripts/works/fr/dom-juan.mjs): checks the built book file directly (public/books/dom-juan.json),
// so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=dom-juan --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "dom-juan";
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
  CENSORED: number;
  sceneList: (source: Source) => Scene[];
};
type Ocr = { ocrSources: (file: string, sha256: string) => Source[] };

/** Passages as cut, before any review. */
const AS_CUT = 390;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const scenes = (act: string, n: number) => ROMAN.slice(0, n).map((r) => `${act}, scène ${r}`);
/** The sections: the scenes of the five acts. */
const LABELS = [
  ...scenes("Acte premier", 4),
  ...scenes("Acte second", 10),
  ...scenes("Acte troisième", 6),
  ...scenes("Acte quatrième", 12),
  ...scenes("Acte cinquième", 7),
];
/** The speakers, as the print names them, in capitals. */
const SPEAKERS = [
  "DON JUAN",
  "SGANARELLE",
  "DONE ELVIRE",
  "GUSMAN",
  "DON CARLOS",
  "DON ALONSE",
  "DON LOUIS",
  "LE PAUVRE",
  "CHARLOTTE",
  "MATHURINE",
  "PIERROT",
  "LA STATUE",
  "LA VIOLETTE",
  "RAGOTIN",
  "MONSIEUR DIMANCHE",
  "LA RAMÉE",
  "LE SPECTRE",
];
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A speaker's name where a line opens, as the cards read it. */
const NAME = new RegExp(`^(?:${[...SPEAKERS].sort((a, b) => b.length - a.length).map(escape).join("|")})\\. `);
/** The first passage of a section. */
const opening = (label: string) => texts[book.passages.findIndex(([section]) => book.sections[section][1] === label)];
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
const NNBSP = "\u202F";
const NBSP = "\u00A0";

describe("Dom Juan (dom-juan)", () => {
  it("is one book, Dom Juan", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Dom Juan"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Dom Juan",
      englishTitle: "Don Juan",
      language: "fr",
      author: "Molière",
      category: "plays-epics",
      format: "play",
      // First printed after Molière's death, in the Œuvres of 1682; read from Louandre's edition of 1910.
      yearLabel: "1682 / 1910",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Dom Juan, grand seigneur libertin, abandonne Elvire, courtise deux paysannes, se moque du ciel devant son valet Sganarelle et invite à souper la statue du Commandeur qu'il a tué, qui l'entraîne dans les flammes.",
    );
    // A text read from a public-domain scan asks for no credit; read by OCR and not proofread as a whole, it is flagged.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBe("ocr");
    expect(work.books.map((b) => b.title)).toEqual(["Dom Juan"]);
  });

  it("has the scenes of the five acts in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on Sganarelle's praise of tobacco and closes on his wages", () => {
    expect(texts[0].startsWith(`SGANARELLE. Quoi que puisse dire Aristote et toute la philosophie, il n’est rien d’égal au tabac${NBSP}: c’est la passion des honnêtes gens,`)).toBe(true);
    expect(texts.at(-1)!.endsWith(`SGANARELLE. Mes gages, mes gages, mes gages${NNBSP}!`)).toBe(true);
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
    expect(opening("Acte troisième, scène III")).toMatch(/^SGANARELLE\. Mon maître est un vrai enragé d’aller se présenter à un péril/);
    expect(opening("Acte cinquième, scène VII")).toMatch(new RegExp(`^SGANARELLE\\. Ah${NNBSP}! mes gages${NNBSP}! mes gages${NNBSP}!`));
  });

  it("puts back what the OCR lost, as the page prints it", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA.length).toBeGreaterThan(180);
    for (const restored of [
      `DON JUAN. Tout ce que vous lui direz sera inutile${NNBSP}; elle s’est mis cela dans la tête.`,
      "rendre grace au ciel de la pitié",
      "son air languissant et ses larmes",
      "c’est ne devoir rien proprement, que d’être redevable de la vie à qui nous a ôté l’honneur.",
      // Pierrot's "fin" (p. 83), which archive.org's OCR reads "tin".
      "je m’en vas te conter tout fin drait comme cela est venu",
    ]) {
      expect(all, restored).toContain(restored);
    }
    for (const misread of ["honacées", "SGANARILLE", "impétucsité", "Gomband", "fierement", "ACTE IV", "épuisé tous les genres", "Vertubleul", "tout tin drait"]) expect(all, misread).not.toContain(misread);
  });

  it("keeps the print's own forms, Pierrot's and Charlotte's speech among them", () => {
    for (const kept of ["Non-seulement", "parcequ’ils croient", "Parguienne", "Palsanguienne", "Jerniguienne", "Tétiguienne", "queuque", "parsonnes", "comme alle est assottée", "ranvarsés", "déja", "connoitre", "le ciel tout d’un coup à fait en moi", "dont mà raison"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("leaves out Louandre's guillemets around the passage the censorship cut", async () => {
    const { CENSORED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(CENSORED).toBe(8);
    expect(all).toContain(`Et dites-moi un peu, le moine bourru, qu’en croyez-vous${NNBSP}? eh${NNBSP}!`);
    expect(all).toContain(`car il n’y a rien de plus vrai que le moine bourru, et je me ferois pendre pour celui-là.`);
    expect(all).not.toMatch(/[«»]/);
  });

  it("leaves out the list of characters, the notes and their calls, the headings, the directions and the act ends", () => {
    for (const left of ["Louandre", "Aimé Martin", "PERSONNAGES", "La scène est en Sicile", "Le théâtre représente", "SCÈNE", "ACTE", "FIN DU", "[", "]", "bas, à"]) expect(all, left).not.toContain(left);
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

  it("ends every passage on a sentence but one, inside Sganarelle's portrait of his master, with its guillemets paired", () => {
    // The sentence runs past the longest passage the play allows, so the cut falls at a comma; the reviews may join
    // the two passages.
    const open = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(open).toHaveLength(1);
    expect(open[0].endsWith("un pourceau d’Épicure, un vrai Sardanapale,")).toBe(true);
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
