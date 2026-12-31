// Lorenzaccio, Alfred de Musset (scripts/works/fr/lorenzaccio.mjs): checks the built book file directly
// (public/books/lorenzaccio.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=lorenzaccio --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section; the checks hold before and
// after them.
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "lorenzaccio";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  SHA256: string;
  ERRATA: [string, string, number][];
  UNNAMED: Record<string, string>;
};

/** The Gutenberg file as the build caches it (the coverage check is skipped without it). */
const SOURCE = new URL("../../../.cache/gutenberg/22394.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 817;
/** The scenes of each act, as the print numbers them. */
const SCENES: [string, number][] = [
  ["I", 6],
  ["II", 7],
  ["III", 7],
  ["IV", 11],
  ["V", 8],
];
const LABELS = SCENES.flatMap(([act, n]) => Array.from({ length: n }, (_, i) => `Acte ${act}, scène ${i + 1}`));
/** A speaker's name at the start of a line, as the cards read it: capitals, "et" between two. */
const SPEAKER = /(^|\n)(\p{Lu}[\p{Lu}\p{M}'’ ,-]*(?: et \p{Lu}[\p{Lu}\p{M}'’ ,-]*)?\p{Lu})\. /gu;
/** Letters and figures only, in lower case, œ spelled oe as the Gutenberg file spells it: what "every word in order" compares. */
const letters = (text: string) => text.replace(/œ/g, "oe").replace(/Œ/g, "Oe").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

/**
 * The words of the play as the Gutenberg file has them, read without the module's reader: from the first act's
 * heading to "FIN DE LORENZACCIO.", without the engravings, Musset's notes and their calls, the act and scene headings,
 * the directions (blocks in italics, and the one in parentheses inside a speech), the speakers' headings and the cast
 * lines (a block that opens with a name in capitals, or with "Entre" or "Entrent" in italics before one).
 */
function sourceLetters(raw: string) {
  const text = raw.replace(/\r\n?/g, "\n");
  const body = text.slice(text.indexOf("\nACTE PREMIER\n"), text.indexOf("FIN DE LORENZACCIO."));
  const blocks = body
    .replace(/\[Illustration:[^\]]*\]/g, "")
    .replace(/\[Note [A-F]:[^\]]*\]/g, "")
    .replace(/\[[A-F]\]/g, "")
    .replace(/\(_Plus bas\._\) /, "")
    .split(/\n(?:[ \t]*\n)+/)
    .map((block) => block.trim())
    .filter(Boolean);
  const kept = blocks.filter(
    (block) =>
      !/^(ACTE |SCÈNE |FIN DE L'ACTE )/.test(block) &&
      !/^_[\s\S]*_\.?$/.test(block) &&
      !/^(?:_Entre(?:nt)?_ )?\p{Lu}[\p{Lu}'\s]*(?:[.,;]|$| _| ET )/u.test(block.replace(/^(?:L'|D')/, "")),
  );
  return letters(kept.join("\n").replace(/_/g, ""));
}

describe("Lorenzaccio (lorenzaccio)", () => {
  it("is one book, Lorenzaccio", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Lorenzaccio"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Lorenzaccio",
      englishTitle: "Lorenzaccio",
      language: "fr",
      author: "Alfred de Musset",
      category: "plays-epics",
      format: "play",
      yearLabel: "1834",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Pour délivrer Florence du duc Alexandre de Médicis, son cousin, Lorenzo s'est fait le compagnon de ses débauches ; il le tue, mais les républicains ne bougent pas, Lorenzo est assassiné à Venise et Côme de Médicis prend le pouvoir, le drame en cinq actes.",
    );
    // Gutenberg asks for no credit, and the proofread text needs no caution.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Lorenzaccio"]);
  });

  it("has the thirty-nine scenes in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the duke waiting in the garden and closes on Côme's oath and address", () => {
    expect(texts[0]).toBe(
      "LE DUC. Qu'elle se fasse attendre encore un quart d'heure, et je m'en vais. Il fait un froid de tous les diables.\nLORENZO. Patience, Altesse, patience.",
    );
    expect(passageWith("CÔME. Je le jure à Dieu et à vous, cardinal.")).toMatch(/LE CARDINAL\. Sur l'Évangile\.\nCÔME\. Je le jure à Dieu et à vous, cardinal\. Maintenant, donnez-moi la main\.$/);
    expect(texts.at(-1)).toMatch(/^CÔME\. «\u202FTrès nobles et très puissants seigneurs,\n»\u202FLe remercîment que je veux faire/);
    expect(texts.at(-1)!.endsWith("auxquelles je m'offre en tout, et recommande bien dévotement.\u202F»")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker in capitals at the start of each speech, the directions after the names left out", () => {
    const names = new Set<string>();
    for (const text of texts) {
      expect(text, text).toMatch(/^\p{Lu}[\p{Lu}\p{M}'’ ,-]*(?: et \p{Lu}[\p{Lu}\p{M}'’ ,-]*)?\p{Lu}\. /u);
      for (const m of text.matchAll(SPEAKER)) names.add(m[2]);
    }
    for (const name of ["LE DUC", "LORENZO", "PHILIPPE", "LA MARQUISE", "LE CARDINAL", "L'ORFÈVRE", "PIERRE", "CATHERINE", "MARIE", "SCORONCONCOLO", "CÔME", "TEBALDEO"]) {
      expect(names, name).toContain(name);
    }
    // No direction survives in a name: a name is capitals only.
    expect([...names].filter((name) => /\p{Ll}/u.test(name.replace(/ et /g, "")))).toEqual([]);
    // Catherine reads the duke's letter; the speech after the direction that names her.
    expect(passageWith("Lorenzo a dû vous parler de moi")).toMatch(/^CATHERINE\. «\u202FLorenzo a dû vous parler de moi/);
    expect(passageWith("GIOMO. Halte-là\u202F! maître sot")).toBeTruthy();
  });

  it("leaves out the notice, the chronicle, the notes, the engravings, the headings and the stage directions", () => {
    for (const left of [
      "Alfred de Musset conçut l'idée",
      "TRADUCTION DU LIVRE XV",
      "La nuit était venue que le destin",
      "C'était l'usage au carnaval",
      "Note de l'auteur",
      "Voir la conspiration des Pazzi",
      "Dessin de Bida",
      "PERSONNAGES",
      "chancelier des Huit",
      "La scène est à Florence",
      "Un jardin",
      "Clair de lune",
      "Ils s'éloignent",
      "Entre Maffio",
      "GIOMO, l'épée",
      "Plus bas",
      "Il lui présente l'Évangile",
      "SCÈNE",
      "ACTE",
      "FIN DE",
    ]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).not.toMatch(/\[[A-F]\]|_|--|<|>/);
    expect(passageWith("toutes tristes sans vous")).toContain("elles sont toutes tristes sans vous. Elles ont été joyeuses autrefois");
  });

  it("puts right the transcription's departures from the print, and keeps the print's own forms", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(16);
    const spaced = (text: string) => text.replace(/ ?([;:!?])/g, (_, mark: string) => (mark === ":" ? "\u00A0:" : `\u202F${mark}`));
    for (const [wrong, right] of ERRATA) {
      expect(all, right).toContain(spaced(right).replace("—", "— "));
      if (!right.includes(wrong)) expect(all, wrong).not.toContain(spaced(wrong));
    }
    for (const kept of ["O honte\u202F! ô excès de misère\u202F!", "François Ier", "Quand je mourrai, mon échanson,\nPorte mon cœur à ma maîtresse\u202F;", "gaîté", "remercîment"]) {
      expect(all, kept).toContain(kept);
    }
    // The letter's signature, set off as the print sets it, its « become the » that carries the quotation on.
    expect(passageWith("Alexandre de Médicis.\u202F»")).toContain("signer de son sang.\n»\u202FAlexandre de Médicis.\u202F»");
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

  it.skipIf(!existsSync(SOURCE))("keeps every word of the play, in order, but where the errata put the print's words back", async () => {
    const raw = readFileSync(SOURCE, "utf8");
    const { SHA256, ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(createHash("sha256").update(raw).digest("hex")).toBe(SHA256);
    let source = sourceLetters(raw);
    for (const [wrong, right, times] of ERRATA) {
      const [from, to] = [letters(wrong), letters(right)];
      if (from === to) continue;
      expect(source.split(from).length - 1, wrong).toBe(times);
      source = source.replaceAll(from, to);
    }
    expect(letters(all.replace(SPEAKER, "$1"))).toBe(source);
  });
});
