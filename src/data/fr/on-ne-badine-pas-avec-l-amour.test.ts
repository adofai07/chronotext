// On ne badine pas avec l'amour, Alfred de Musset (scripts/works/fr/on-ne-badine-pas-avec-l-amour.mjs): checks the
// built book file directly (public/books/on-ne-badine-pas-avec-l-amour.json), so it runs before the work is in the
// catalog. Rebuild with
//   node scripts/build-books.mjs --only=on-ne-badine-pas-avec-l-amour --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene; the checks hold before and
// after them.
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "on-ne-badine-pas-avec-l-amour";
const TITLE = "On ne badine pas avec l'amour";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  SHA256: string;
  HTML_SHA256: string;
  SPEAKERS: string[];
};

/** The Gutenberg files as the build caches them (the coverage check is skipped without them). */
const SOURCE = new URL("../../../.cache/gutenberg/20246.txt", import.meta.url);
const HTML = new URL("../../../.cache/web/fr/gutenberg/pg20246-images.html", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 326;
/** The scenes of each act, as the print numbers them. */
const SCENES: [string, number][] = [
  ["I", 5],
  ["II", 5],
  ["III", 8],
];
const LABELS = SCENES.flatMap(([act, n]) => Array.from({ length: n }, (_, i) => `Acte ${act}, scène ${i + 1}`));
/** The speakers, in capitals, as the print heads them. */
const SPEAKERS = ["LE CHŒUR", "MAÎTRE BLAZIUS", "DAME PLUCHE", "LE BARON", "MAÎTRE BRIDAINE", "PERDICAN", "CAMILLE", "ROSETTE", "LE PAYSAN"];
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const SPEAKER_LABEL = new RegExp(`(^|\\n)(?:${[...SPEAKERS].sort((a, b) => b.length - a.length).map(escape).join("|")})\\. `, "g");
/** Letters and figures only, in lower case, œ as oe: what "every word in order" compares. */
const letters = (text: string) => text.toLowerCase().replace(/œ/g, "oe").replace(/[^\p{L}\p{N}]/gu, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

/**
 * The words of the play's speeches as the Gutenberg plain text has them, read without the module's reader: from the
 * first act to the play's closing line, without its act and scene headings, the "Fin de l'acte" lines, the blocks in
 * italics alone (settings and directions), the lines of who enters or is on stage, the speakers' headings with the
 * directions after them, the variants' note anchors and the edition's square brackets.
 */
function sourceLetters(raw: string) {
  const text = raw.replace(/\r\n?/g, "\n");
  const from = text.indexOf("\nACTE PREMIER\n", text.indexOf("\nON NE BADINE PAS\n"));
  const body = text.slice(from, text.indexOf("\nFIN DE ON NE BADINE PAS AVEC L'AMOUR.\n"));
  const names = SPEAKERS.map((name) => escape(name.replace("Œ", "OE"))).join("|");
  const heading = new RegExp(`^\\[?(?:_Entre_\\]? )?(?:${names})(?:\\.|, _[^_]*_\\.)\\]?$`);
  const kept = body
    .split(/\n[ \t]*\n/)
    .map((block) => block.replace(/\[\d+\]/g, "").trim().replace(/^\[\/f\s*/, "[").replace(/\s*f\/$/, ""))
    .filter((block) => block && !/^(ACTE |SCÈNE |FIN DE L'ACTE)/.test(block))
    .filter((block) => !/^\[? *_[^_]*_\.?\]?$/.test(block) && !/^\[? *_Entrent?_\]? [^_]*$/.test(block))
    .filter((block) => !/^\[?(?:LE CHOEUR, PERDICAN|LE BARON ET CAMILLE)\.\]?$/.test(block))
    .filter((block) => !heading.test(block));
  return letters(kept.join("\n"));
}

describe("On ne badine pas avec l'amour (on-ne-badine-pas-avec-l-amour)", () => {
  it("is one book, On ne badine pas avec l'amour", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual([TITLE]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: TITLE,
      englishTitle: "No Trifling with Love",
      language: "fr",
      author: "Alfred de Musset",
      category: "plays-epics",
      format: "play",
      yearLabel: "1834",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Perdican et sa cousine Camille, sortie du couvent, s'aiment sans vouloir se l'avouer, et le jeu d'orgueil où Perdican courtise la paysanne Rosette pour piquer Camille finit par la mort de Rosette, la comédie en trois actes de Musset.",
    );
    // Gutenberg asks for no credit, and the proofread text needs no caution.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual([TITLE]);
  });

  it("has the eighteen scenes in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the chorus greeting Blazius and closes on Camille's farewell", () => {
    expect(texts[0]).toMatch(/^LE CHŒUR\. Doucement bercé sur sa mule fringante, messer Blazius s'avance dans les bluets fleuris/);
    expect(passageWith("Maître Bridaine, vous êtes mon ami\u202F; je vous présente maître Blazius")).toMatch(/^LE BARON\. Maître Bridaine, vous êtes mon ami\u202F;/);
    expect(texts.at(-1)!.endsWith("CAMILLE. Elle est morte. Adieu, Perdican\u202F!")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    // A passage sits at its midpoint: the reviews join the last lines to the speeches before them.
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker in capitals at the start of a line, the directions after the names left out", async () => {
    const { SPEAKERS: listed } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(listed).toEqual(SPEAKERS);
    book.passages.forEach(([, , text]) => {
      expect(text, text).toMatch(new RegExp(`^(?:${SPEAKERS.map(escape).join("|")})\\. `));
      for (const line of text.split("\n")) {
        const speaker = /^(\p{Lu}[\p{Lu} ]*\p{Lu})\. /u.exec(line)?.[1];
        if (speaker) expect(SPEAKERS, line).toContain(speaker);
      }
    });
    // A speech that goes on after a direction set between its paragraphs stays one speech.
    expect(passageWith("Vous voilà, bonne dame Pluche")).toMatch(/Brisons là\u202F; je vous répète que cela est impossible\.\nVous voilà, bonne dame Pluche\u202F\?/);
  });

  it("leaves out the title lines, the cast, the stage directions, the variants and the closing line", () => {
    for (const left of [
      "COMÉDIE EN TROIS ACTES",
      "PUBLIÉE EN 1834",
      "PERSONNAGES",
      "Provost",
      "à genoux",
      "Une place devant le château",
      "Le salon du baron",
      "Il sort",
      "Elle sort",
      "saluant",
      "à part",
      "s'avançant",
      "Entrent",
      "ADDITIONS ET VARIANTES",
      "tabellion du pays",
      "FIN DE",
      "SCÈNE",
      "ACTE",
    ]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).not.toMatch(/[[\]_]|--/);
  });

  it("keeps the passages the stage version cut, without the edition's brackets, and the print's œ", () => {
    expect(passageWith("Vous ouvririez des yeux")).toContain("pourquoi. Vous ouvririez des yeux grands comme la porte que voilà, de le voir dérouler un des parchemins");
    expect(passageWith("chère nonnain")).toMatch(/que cette chère nonnain\u202F; que le Seigneur Dieu du ciel la conduise\u202F!$/);
    expect(passageWith("Ainsi soit-il\u202F! Rangez-vous, canaille")).toMatch(/^DAME PLUCHE\. Ainsi soit-il\u202F! Rangez-vous, canaille/);
    expect(passageWith("Descends vite, Rosette")).toContain("PERDICAN. Descends vite, Rosette, et viens ici.\nROSETTE. Oui, monseigneur.");
    for (const kept of ["cœur", "sœur", "LE CHŒUR", "Ita œdepol", "hic jacet lepus"]) expect(all, kept).toContain(kept);
    expect(all).not.toMatch(/oe(?:ur|il)|CHOEUR/);
  });

  it("reads Camille's letter as a quotation, its signature carrying it on", () => {
    expect(passageWith("Je pars aujourd'hui")).toMatch(/Bon, je n'y changerai rien\.\n«\u202FJe pars aujourd'hui, ma chère/);
    expect(passageWith("Toute à vous du meilleur de mon âme.")).toContain("Toute à vous du meilleur de mon âme.\n»\u202FCamille.\u202F»\nEst-il possible\u202F?");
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

  it.skipIf(!existsSync(SOURCE) || !existsSync(HTML))("keeps every word of the play's speeches, in order", async () => {
    const raw = readFileSync(SOURCE, "utf8");
    const { SHA256, HTML_SHA256 } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(createHash("sha256").update(raw).digest("hex")).toBe(SHA256);
    expect(createHash("sha256").update(readFileSync(HTML, "utf8")).digest("hex")).toBe(HTML_SHA256);
    expect(letters(all.replace(SPEAKER_LABEL, "$1"))).toBe(sourceLetters(raw));
  });
});
