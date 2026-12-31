// L'École des femmes, Molière (scripts/works/fr/l-ecole-des-femmes.mjs): checks the built book file directly
// (public/books/l-ecole-des-femmes.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=l-ecole-des-femmes --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section; the checks hold before and
// after them.
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "l-ecole-des-femmes";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  SHA256: string;
  ERRATA: [string, string, number][];
  UNSPOKEN: { first: string; last: string; lines: number }[];
};

/** The Gutenberg file as the build caches it (the coverage check is skipped without it). */
const SOURCE = new URL("../../../.cache/gutenberg/43535.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 374;
/** The scenes of each act, as the print numbers them. */
const SCENES: [string, number][] = [
  ["I", 7],
  ["II", 6],
  ["III", 5],
  ["IV", 9],
  ["V", 10],
];
const LABELS = ["À Madame", "Préface", ...SCENES.flatMap(([act, n]) => Array.from({ length: n }, (_, i) => `Acte ${act}, scène ${i + 1}`))];
/** The speakers, in capitals, as the print heads them. */
const SPEAKERS = ["ARNOLPHE", "AGNÈS", "HORACE", "ALAIN", "GEORGETTE", "ALAIN et GEORGETTE", "CHRYSALDE", "ORONTE", "ENRIQUE", "LE NOTAIRE"];
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const SPEAKER_LABEL = new RegExp(`(^|\\n)(?:${[...SPEAKERS].sort((a, b) => b.length - a.length).map(escape).join("|")})\\. `, "g");
/** Letters and figures only, in lower case: what "every word in order" compares. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

/**
 * The words of the dedication, the preface and the play as the Gutenberg file has them, read without the module's
 * reader: from the dedication's heading to the print's closing line, without the editor's footnotes and their
 * anchors, the headings, the list of characters, the stage directions (blocks indented four spaces) and the speakers'
 * headings with the directions after them.
 */
function sourceLetters(raw: string) {
  const text = raw.replace(/\r\n?/g, "\n");
  const body = text.slice(text.indexOf("  A MADAME[107]"), text.indexOf("FIN DE L'ÉCOLE DES FEMMES"));
  const blocks = body.split(/\n(?:[ \t]*\n)+/).filter((block) => block.trim());
  const cast = blocks.findIndex((block) => /^ {2}PERSONNAGES\s+ACTEURS/.test(block));
  const play = blocks.findIndex((block) => block.trim() === "ACTE PREMIER");
  const speaker = new RegExp(`^\\s*(?:ALAIN ET GEORGETTE|LE NOTAIRE|ARNOLPHE|AGNÈS|HORACE|ALAIN|GEORGETTE|CHRYSALDE|ORONTE|ENRIQUE)(?:\\.|,? \\S)`);
  const kept = blocks
    .filter((_, i) => i < cast || i >= play)
    .filter((block) => !/^\s*\[\d+\] /.test(block))
    .filter((block) => !/^(ACTE |SCÈNE [IVX]+\.--|PRÉFACE$)/.test(block.trim()))
    .filter((block) => !block.split("\n").every((line) => /^ {4}\S/.test(line)))
    .map((block) => {
      if (!speaker.test(block)) return block;
      // A heading, which may run on to a second line, and any lines of the speech in the same block.
      const lines = block.split("\n");
      let h = 0;
      while (h < lines.length - 1 && !lines[h].trim().endsWith(".")) h += 1;
      return lines.slice(h + 1).join("\n");
    });
  return letters(kept.join("\n").replace(/\[\d+\]/g, "").replace("A MADAME", "").replace("J.-B. P.", "J.-B.-P."));
}

describe("L'École des femmes (l-ecole-des-femmes)", () => {
  it("is one book, L'École des femmes", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["L'École des femmes"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "L'École des femmes",
      englishTitle: "The School for Wives",
      language: "fr",
      author: "Molière",
      category: "plays-epics",
      format: "play",
      yearLabel: "1663",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Arnolphe, qui a fait élever Agnès dans l'ignorance pour l'épouser sans crainte, reçoit les confidences du jeune Horace, son rival, sans pouvoir empêcher leur amour, la comédie en cinq actes avec l'épître à Madame et la préface de Molière.",
    );
    // Gutenberg asks for no credit, and the proofread text needs no caution.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["L'École des femmes"]);
  });

  it("has the dedication, the preface and the thirty-seven scenes in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the dedication to Madame and closes on Chrysalde's thanks to heaven", () => {
    expect(texts[0].startsWith("MADAME,\nJe suis le plus embarrassé homme du monde, lorsqu'il me faut dédier un livre\u202F;")).toBe(true);
    expect(passageWith("J.-B.-P. MOLIÈRE.")).toMatch(/que je suis,\nDE VOTRE ALTESSE ROYALE,\nMADAME,\nLe très-humble, très-obéissant,\net très-obligé serviteur,\nJ\.-B\.-P\. MOLIÈRE\.$/);
    expect(passageWith("Bien des gens ont frondé d'abord cette comédie")).toMatch(/^Bien des gens ont frondé d'abord cette comédie\u202F; mais les rieurs/);
    expect(passageWith("CHRYSALDE. Vous venez, dites-vous, pour lui donner la main")).toMatch(/^CHRYSALDE\. Vous venez, dites-vous, pour lui donner la main\u202F\?\nARNOLPHE\. Oui\. Je veux terminer la chose dans demain\./);
    expect(texts.at(-1)!.endsWith("Payer à notre ami ses soins officieux,\nEt rendre grâce au ciel, qui fait tout pour le mieux.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker in capitals at the start of a line, the directions after the names left out", () => {
    book.passages.forEach(([section, , text]) => {
      if (section < 2) return;
      expect(text, text).toMatch(new RegExp(`^(?:${SPEAKERS.map(escape).join("|")})\\. `));
      for (const line of text.split("\n")) {
        const speaker = /^(\p{Lu}[\p{Lu} ]*(?: et \p{Lu}+)?)\. /u.exec(line)?.[1];
        if (speaker) expect(SPEAKERS, line).toContain(speaker);
      }
    });
    // A monologue's speaker is the one the scene's heading names; the two servants speak together once.
    expect(passageWith("Je ne puis faire mieux que d'en faire ma femme.")).toMatch(/^ARNOLPHE\. Je ne puis faire mieux/);
    expect(passageWith("ALAIN et GEORGETTE. Ah\u202F! ah\u202F!")).toBeTruthy();
    expect(passageWith("Monsieur, nous nous por....")).toContain("ALAIN. Monsieur, nous nous...\nMonsieur, nous nous por....\nDieu merci,\nNous nous...");
  });

  it("leaves out the editor's notice, notes and cast list, the stage directions and the print's closing line", () => {
    for (const left of [
      "Voici Molière marié",
      "Ellipse trop dure",
      "Les huit vers indiqués",
      "PERSONNAGES",
      "Mlle DEBRIE",
      "La scène est dans une place",
      "Il frappe à sa porte",
      "Arnolphe ôte le chapeau",
      "Il se lève",
      "à part",
      "se croyant seul",
      "HORACE lit",
      "SCÈNE",
      "ACTE",
      "FIN DE L'ÉCOLE",
      "Au lecteur",
      "Liste des modifications",
    ]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).not.toMatch(/\[\d+\]|_|--/);
  });

  it("keeps the print's spelling, the lines it marks as not spoken without their marks, the maxims Agnès reads and her letter", async () => {
    for (const kept of ["seroit", "connoître", "présens", "talens", "avecque", "Aurois-je deviné", "Et chacun d'eux s'en est aussitôt", "qu'au moins ces choses soient secrètes."]) expect(all, kept).toContain(kept);
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toEqual([["J.-B. P. MOLIÈRE.", "J.-B.-P. MOLIÈRE.", 1]]);
    // The lines not spoken in Molière's day, which the print marks with guillemets: the marks, the edition's, go.
    const { UNSPOKEN } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(UNSPOKEN.map(({ lines }) => lines)).toEqual([8, 20]);
    expect(all).toMatch(/Voyez, sans y penser, où vous vous étiez mise\.\n(?:ARNOLPHE\. )?Vous enfiliez tout droit, sans mon instruction,\nLe grand chemin d'enfer et de perdition\./);
    expect(all).toContain("De l'honneur féminin cherche à faire curée\u202F;\nMais, encore une fois,");
    expect(passageWith("dans la même disgrâce")).toContain("Pour me trouver après dans la même disgrâce\u202F!");
    expect(all).toContain("De mes soins vigilants confondre la prudence\u202F;\nEt je serai la dupe, en ma maturité,\nD'une jeune innocente et d'un jeune éventé\u202F!");
    expect(all).not.toMatch(/(?:^|\n)(?:[A-ZÈ ]+\. )?»\u202F(?:Le grand chemin|Et je serai la dupe|D'une jeune innocente|En sage philosophe)/);
    // The book's title and the maxims' headings stay with what follows them.
    expect(passageWith("LES MAXIMES DU MARIAGE")).toContain("AGNÈS. LES MAXIMES DU MARIAGE\nOU LES DEVOIRS DE LA FEMME MARIÉE\nAVEC SON EXERCICE JOURNALIER.\nPREMIÈRE MAXIME.\nCelle qu'un lien honnête");
    for (const head of ["DEUXIÈME", "TROISIÈME", "QUATRIÈME", "CINQUIÈME", "SIXIÈME", "SEPTIÈME", "HUITIÈME", "NEUVIÈME", "DIXIÈME"]) {
      expect(passageWith(`${head} MAXIME.`)).toMatch(new RegExp(`${head} MAXIME\\.\\n\\S`));
    }
    expect(passageWith("Je veux vous écrire")).toContain("HORACE. «\u202FJe veux vous écrire, et je suis bien en peine par où je m'y prendrai.");
    expect(passageWith("j'en mourrois de déplaisir")).toMatch(/je pense que j'en mourrois de déplaisir\.\u202F»$/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n |\s,|  /;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it.skipIf(!existsSync(SOURCE))("keeps every word of the dedication, the preface and the play, in order", async () => {
    const raw = readFileSync(SOURCE, "utf8");
    const { SHA256 } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(createHash("sha256").update(raw).digest("hex")).toBe(SHA256);
    expect(letters(all.replace(SPEAKER_LABEL, "$1"))).toBe(sourceLetters(raw));
  });
});
