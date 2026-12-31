// Le Jeu de l'amour et du hasard, Marivaux (scripts/works/fr/le-jeu-de-l-amour-et-du-hasard.mjs): checks the built book
// file directly (public/books/le-jeu-de-l-amour-et-du-hasard.json), so it runs before the work is in the catalog.
// Rebuild with
//   node scripts/build-books.mjs --only=le-jeu-de-l-amour-et-du-hasard --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "le-jeu-de-l-amour-et-du-hasard";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Source = { source: string; text: string; pages: { page: number; start: number; end: number }[] };
type Scene = { label: string; speeches: { speaker: string; lines: string[] }[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [number, string, string][];
  SHA256: string;
  sceneList: (source: Source) => Scene[];
};
type Ocr = { ocrSources: (file: string, sha256: string) => Source[] };

/** Passages as cut, before any review. */
const AS_CUT = 385;
const ROMAN = ["première", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII"];
const scenes = (act: string, n: number) => ROMAN.slice(0, n).map((r) => `${act}, scène ${r}`);
/** One section for each scene, as the print heads the acts and the scenes. */
const LABELS = [...scenes("Acte premier", 10), ...scenes("Acte deuxième", 13), ...scenes("Acte troisième", 9)];
/** The speakers, as the print names them. */
const SPEAKERS = ["SILVIA", "LISETTE", "MONSIEUR ORGON", "MARIO", "UN VALET", "DORANTE", "ARLEQUIN"];
/** A speaker's name where a line opens, as the cards read it. */
const NAME = new RegExp(`^(?:${SPEAKERS.join("|")})\\. `);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Le Jeu de l'amour et du hasard (le-jeu-de-l-amour-et-du-hasard)", () => {
  it("is one book, Le Jeu de l'amour et du hasard", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Le Jeu de l'amour et du hasard"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Le Jeu de l'amour et du hasard",
      englishTitle: "The Game of Love and Chance",
      language: "fr",
      author: "Marivaux",
      category: "plays-epics",
      format: "play",
      yearLabel: "1730",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Promise à Dorante, qu'elle ne connaît pas, Silvia prend la place de sa suivante Lisette pour l'observer, sans savoir qu'il a eu la même idée et vient chez monsieur Orgon déguisé en valet sous le nom de Bourguignon, la comédie en trois actes de Marivaux.",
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

  it("opens on Silvia's first words and closes on Arlequin's last", () => {
    expect(texts[0].startsWith("SILVIA. Mais, encore une fois, de quoi vous mêlez-vous\u202F? Pourquoi répondre de mes sentiments\u202F?")).toBe(true);
    expect(texts.at(-1)!.endsWith("ARLEQUIN. Je n’y perds pas. Avant notre connaissance, votre dot valait mieux que vous\u202F; à présent, vous valez mieux que votre dot. Allons, saute, marquis\u202F!")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker as the print does, in capitals, at the start of a line", () => {
    for (const text of texts) expect(text, text).toMatch(NAME);
    const named = new Set<string>();
    for (const line of all.split("\n")) {
      const name = /^(\p{Lu}[\p{Lu} ]*)\. /u.exec(line)?.[1];
      if (name) named.add(name);
    }
    expect([...named].sort()).toEqual([...SPEAKERS].sort());
    // The monologue the print heads with no name has the one its cast line gives.
    expect(passageWith("Je frissonne encore de ce que je lui ai entendu dire.")).toMatch(/^SILVIA\. Je frissonne/);
    // Names Surya lost or read wrong, put back.
    expect(passageWith("Vous m’aimez donc\u202F?")).toContain("DORANTE. Vous m’aimez donc\u202F?");
    expect(passageWith("Je ferai encore mieux dans la suite")).toContain("ARLEQUIN. Je ferai encore mieux dans la suite");
    expect(all).not.toMatch(/STLVIA|STEVIA|ORGAN\b|ARLEOUIN|SH\.VIA/);
  });

  it("puts right the OCR's misreadings, as the page images read", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(142);
    for (const printed of [
      "je l’ai répondu moi-même\u202F;",
      "ce superflu-là sera mon nécessaire",
      "je réponds sur-le-champ à l’honneur que tu me fais",
      "Mon fils, vous perdrez votre procès\u202F; retirons-nous.",
      "J’aurais honte que mon orgueil tînt encore contre toi",
      "en dépit du sort qui ne m’a mis qu’au buffet.",
      "Je suivrai vos ordres.",
      "Eh\u202F! voilà où gît le lièvre.",
      "Mais le valet, comment se gouverne-t-il\u202F?",
    ]) expect(all, printed).toContain(printed);
    // The print's own readings stay where the transcription departs from them.
    for (const kept of ["Quel fantasque avec ses deux visages", "Ton prétendu arrive aujourd’hui", "qui est mon intime et ancien ami", "quand finera la comédie", "Quel dénoûment"]) {
      expect(all, kept).toContain(kept);
    }
    for (const misread of ["Te suivrai", "Te suis", "moimême", "beaupère", "nétéroclite", "Faguin", "casague", "émii"]) expect(all, misread).not.toContain(misread);
  });

  it("leaves out the headings, the cast lines, the stage directions, the running heads and the pencil marks", () => {
    for (const left of ["ACTE", "SCÈNE", "Scène", "à part.", "(Haut.)", "Haut.", "Il se jette à genoux", "se met à genoux", "LE JEU DE", "HASARD", "Note Out", "street", "June", "Willefield", "Contract", "14 a"]) {
      expect(all, left).not.toContain(left);
    }
    // No figure is left: the stray page numbers, signatures and pencilled figures are gone.
    expect(all).not.toMatch(/\d/);
    expect(all).not.toMatch(/[()]/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\uE000-\uF8FF\u0000-\u0009\u000B-\u001F'_/]|^\s|\s$| \n|\n |  /;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(texts.filter((text) => /[^\p{L}\p{M}\s.,;:!?’«»\-—\u00A0\u202F]|\.\.\.\./u.test(text))).toEqual([]);
  });

  it("ends every passage on a sentence, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the play, in order", async () => {
    const { sceneList, SHA256 } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { ocrSources } = await load<Ocr>("../../../scripts/lib/sources/ocr.mjs");
    const zip = fileURLToPath(new URL(`../../../scripts/sources/${ID}/nelson-1915-ocr.zip`, import.meta.url));
    const scenes = sceneList(ocrSources(zip, SHA256)[0]);
    expect(scenes.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, scene] of scenes.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      // Each passage names the speaker of each speech it holds, and of the speech it opens inside.
      const spoken = passages.join("\n").split("\n").map((line) => line.replace(NAME, "")).join("\n");
      expect(wordsOf(spoken), scene.label).toBe(wordsOf(scene.speeches.flatMap((speech) => speech.lines).join(" ")));
    }
  });
});
