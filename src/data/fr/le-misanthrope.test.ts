// Le Misanthrope, Molière (scripts/works/fr/le-misanthrope.mjs): checks the built book file directly
// (public/books/le-misanthrope.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=le-misanthrope --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "le-misanthrope";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Read = { scenes: { label: string; speeches: { speaker: string; lines: string[] }[] }[] };
type Source = { source: string; text: string; pages: { page: number }[] };
type Module = {
  default: Record<string, unknown>;
  SHA256: string;
  ERRATA: [string, string][];
  readMisanthrope: (source: Source) => Read;
};
type Ocr = { ocrSources: (file: string, sha256: string) => Source[] };

/** Passages as cut, before any review. */
const AS_CUT = 351;
/** The scenes of each act, as the print numbers them. */
const SCENES = [3, 7, 7, 4, 8];
/** The acts and the scenes as the print heads them ("ACTE PREMIER.", "SCÈNE I."). */
const ACTS = ["Acte premier", "Acte second", "Acte troisième", "Acte quatrième", "Acte cinquième"];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
const LABELS = SCENES.flatMap((n, a) => ROMAN.slice(0, n).map((r) => `${ACTS[a]}, scène ${r}`));
/** The speakers, in capitals, as the print names them. */
const SPEAKERS = ["ALCESTE", "PHILINTE", "ORONTE", "CÉLIMÈNE", "ÉLIANTE", "ARSINOÉ", "ACASTE", "CLITANDRE", "CLITANDRE et ACASTE", "BASQUE", "DUBOIS", "LE GARDE"];
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A speaker's name where a line opens, as the cards read it. */
const NAME = new RegExp(`^(?:${[...SPEAKERS].sort((a, b) => b.length - a.length).map(escape).join("|")})\\. `);
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
const NNBSP = "\u202F";

describe("Le Misanthrope (le-misanthrope)", () => {
  it("is one book, Le Misanthrope", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Le Misanthrope"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Le Misanthrope",
      englishTitle: "The Misanthrope",
      language: "fr",
      author: "Molière",
      category: "plays-epics",
      format: "play",
      yearLabel: "1667",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Alceste, qui hait la complaisance et les flatteries du monde, aime pourtant la coquette Célimène, se brouille avec Oronte pour un sonnet et finit par fuir la société des hommes.",
    );
    // A text read from a public-domain scan asks for no credit; read by OCR and not proofread as a whole, it is flagged.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBe("ocr");
  });

  it("has the 29 scenes in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on Philinte's question and closes on his last lines", () => {
    expect(texts[0].startsWith(`PHILINTE. Qu'est-ce donc${NNBSP}? qu'avez-vous${NNBSP}?\nALCESTE. Laissez-moi, je vous prie.`)).toBe(true);
    expect(texts.at(-1)!.endsWith("PHILINTE. Allons, madame, allons employer toute chose\nPour rompre le dessein que son cœur se propose.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker as the print does, in capitals, at the start of a line", () => {
    for (const text of texts) expect(text, text).toMatch(NAME);
    const named = new Set<string>();
    for (const line of all.split("\n")) {
      const name = /^(\p{Lu}[\p{Lu}\p{M}' -]*(?: et \p{Lu}[\p{Lu}\p{M}' -]*)?)\. /u.exec(line)?.[1];
      if (name) named.add(name);
    }
    expect([...named].sort()).toEqual([...SPEAKERS].sort());
  });

  it("sets each line of verse on a line of its own, the letters of Act V as prose", () => {
    const lines = all.split("\n").map((line) => line.replace(NAME, ""));
    expect(lines.filter((line) => !/^[\p{Lu}«»]/u.test(line))).toEqual([]);
    // Only Célimène's letters, read in Act V, scene 4, run longer than a line of verse.
    const letters = book.passages.filter(([s]) => book.sections[s][1] === "Acte cinquième, scène IV").map(([, , text]) => text);
    const wide = lines.filter((line) => line.length > 62);
    expect(wide.length).toBeGreaterThan(0);
    expect(wide.filter((line) => !letters.some((text) => text.includes(line)))).toEqual([]);
    // The song Alceste sings, line by line, and the guillemets de suite of his words as Philinte reports them.
    expect(all).toContain("Si le roi m'avoit donné\nParis, sa grand' ville,\nEt qu'il me fallût quitter\nL'amour de ma mie,");
    expect(all).toContain(`PHILINTE.${" "}»${NNBSP}On peut être honnête homme, et faire mal des vers,\n»${NNBSP}Ce n'est point à l'honneur que touchent ces matières,`);
  });

  it("puts back page 245, which the OCR left out, as the page prints it", () => {
    expect(all).toContain("par qui vous commencez vos plaintes, est un homme qui ne sauroit me revenir");
    expect(all).toContain("A vous le dé, monsieur.");
    expect(all).toContain("Voici votre paquet.");
    expect(all).toContain("CLITANDRE. Me voici maintenant, moi.");
    // A passage that goes on with a letter after a cut that closed it opens it again.
    expect(all).toContain(`ACASTE. «${NNBSP}Il n'y a rien de plus injuste`);
    expect(all).toContain(`ACASTE. «${NNBSP}Pour le petit marquis...`);
  });

  it("puts right what Surya misread, as the page prints it, and keeps the print's own forms", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA.length).toBeGreaterThan(350);
    for (const misread of ["your", "ALCUSTE", "PHICINTE", "CÉLIVÈNE", "ACTE II, SCÈNE", "comm neez"]) expect(all, misread).not.toContain(misread);
    // The circumflexes the worn type shows as one stroke.
    for (const printed of ["vous êtes admirable", "une honnête pudeur", "avec honnêteté", "un cas extrême"]) expect(all, printed).toContain(printed);
    for (const misread of ["ètes", "honnète", "honnéte", "extréme"]) expect(all, misread).not.toContain(misread);
    for (const kept of ["étoit", "connoître", "desirs", "Et voila votre ami", "pour Acaste ecrit", "Des siéges pour tous", "J'aime mieux ma mie, ô gue"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("leaves out the notes and their calls, the cast, the headings, the directions and the act ends", () => {
    for (const left of ["Aimé Martin", "Louandre", "PERSONNAGES", "SCÈNE", "ACTE", "FIN DU", "(", ")", "à part", "bas, à Philinte"]) expect(all, left).not.toContain(left);
    expect(all).not.toMatch(/\d/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\uE000-\uF8FF\u0000-\u0009\u000B-\u001F_]|^\s|\s$| \n|\n |  /;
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
    const { readMisanthrope, SHA256 } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { ocrSources } = await load<Ocr>("../../../scripts/lib/sources/ocr.mjs");
    const zip = fileURLToPath(new URL(`../../../scripts/sources/${ID}/louandre-1910-ocr.zip`, import.meta.url));
    const { scenes } = readMisanthrope(ocrSources(zip, SHA256)[0]);
    expect(scenes.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, scene] of scenes.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const read = passages.join("\n").split("\n").map((line) => line.replace(NAME, "")).join("\n");
      expect(wordsOf(read), scene.label).toBe(wordsOf(scene.speeches.flatMap((speech) => speech.lines).join(" ")));
    }
  });
});
