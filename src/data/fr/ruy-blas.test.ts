// Ruy Blas, Victor Hugo (scripts/works/fr/ruy-blas.mjs): checks the built book file directly
// (public/books/ruy-blas.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=ruy-blas --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section; the checks hold before and
// after them.
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "ruy-blas";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  HTML_SHA256: string;
  ERRATA: [string, string, number, { first?: boolean }?][];
  SOLE: Record<string, string>;
};

/** The Gutenberg HTML as the build caches it (the coverage check is skipped without it). */
const SOURCE = new URL("../../../.cache/web/fr/gutenberg/pg60354-images.html", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 581;
/** The scenes of each act, as the print numbers them. */
const SCENES: [string, number][] = [
  ["I", 5],
  ["II", 5],
  ["III", 5],
  ["IV", 8],
  ["V", 4],
];
const LABELS = ["Préface", ...SCENES.flatMap(([act, n]) => Array.from({ length: n }, (_, i) => `Acte ${act}, scène ${i + 1}`)), "Note"];
/** A speaker's name at the start of a line, as the cards read it: capitals, "et" between two. */
const SPEAKER = /(^|\n)(\p{Lu}[\p{Lu}\p{M}'’ -]*(?: et \p{Lu}[\p{Lu}\p{M}'’ -]*)?\p{Lu})\. /gu;
/** Letters and figures only, in lower case: what "every word in order" compares. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text without its spaces, which French spacing sets afresh. */
const flat = (text: string) => text.replace(/\s+/g, "");

/**
 * The words of the preface, the play and the note as the HTML has them, read without the module's reader: the
 * paragraphs of the preface and the note (class "just", and the preface's dateline) and the lines of the speeches
 * (classes "i0" to "i42") in order, without the page numbers, the preface's footnote and its call.
 */
function sourceLetters(html: string) {
  const body = html
    .slice(html.indexOf('<h2 class="nobreak">PRÉFACE.</h2>'), html.indexOf('<h2 class="nobreak">TABLE.</h2>'))
    .replace(/<span class="pagenum"[^>]*>[^<]*<\/span>/g, "")
    .replace(/<a class="fnanchor[^>]*>[^<]*<\/a>/g, "")
    .replace(/<div class="footnotes">[\s\S]*?<\/div>\s*<\/div>/, "");
  const kept: string[] = [];
  for (const m of body.matchAll(/<div class="just">([\s\S]*?)<\/div>|<p class="mt3">([\s\S]*?)<\/p>|<p class="i\d+[^"]*">([\s\S]*?)<\/p>/g)) {
    kept.push(m[1] ?? m[2] ?? m[3]);
  }
  return letters(kept.join(" ").replace(/<[^>]+>/g, " "));
}

describe("Ruy Blas (ruy-blas)", () => {
  it("is one book, Ruy Blas", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Ruy Blas"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Ruy Blas",
      englishTitle: "Ruy Blas",
      language: "fr",
      author: "Victor Hugo",
      category: "plays-epics",
      format: "play",
      yearLabel: "1838",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Instrument de la vengeance de don Salluste contre la reine, son laquais Ruy Blas devient sous le nom de don César le ministre aimé de Marie de Neubourg, puis tue son maître et s'empoisonne, le drame en cinq actes avec la préface et la note de Hugo.",
    );
    // Gutenberg asks for no credit, and the proofread text needs no caution.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Ruy Blas"]);
  });

  it("has the preface, the twenty-seven scenes and the note in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the preface, plays from Don Salluste's first line to Ruy Blas's last, and closes on the note", () => {
    expect(texts[0].startsWith("Trois espèces de spectateurs composent ce qu’on est convenu d’appeler le public\u00A0:")).toBe(true);
    expect(passageWith("Paris, 25 novembre 1838.")).toMatch(/dans Ruy Blas, il se couche\.\nParis, 25 novembre 1838\.$/);
    expect(passageWith("Ruy Blas, fermez la porte")).toMatch(/^DON SALLUSTE\. Ruy Blas, fermez la porte, —\u00A0ouvrez cette fenêtre\.\n/);
    expect(passageWith("RUY BLAS. Merci\u202F!")).toMatch(/RUY BLAS\. Merci\u202F!$/);
    expect(texts.at(-1)!.endsWith("la soirée du 8 novembre 1838 n’a pas été une représentation, mais une transfiguration.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker in capitals at the start of each speech, and the speakers of the three solo scenes", () => {
    const names = new Set<string>();
    book.passages.forEach(([section, , text]) => {
      if (section === 0 || section === LABELS.length - 1) return;
      expect(text, text).toMatch(/^\p{Lu}[\p{Lu}\p{M}'’ -]*(?: et \p{Lu}[\p{Lu}\p{M}'’ -]*)?\p{Lu}\. /u);
      for (const m of text.matchAll(SPEAKER)) names.add(m[2]);
    });
    for (const name of ["RUY BLAS", "DON SALLUSTE", "DON CÉSAR", "LA REINE", "DON GURITAN", "CASILDA", "LA DUCHESSE", "LA DUÈGNE", "LE LAQUAIS", "L’ALCADE"]) {
      expect(names, name).toContain(name);
    }
    expect(passageWith("A ses dévotions\u202F? dis donc à sa pensée\u202F!")).toMatch(/^LA REINE\. A ses dévotions/);
    expect(passageWith("Devant mes yeux c’est le ciel que je voi\u202F!")).toMatch(/^RUY BLAS\. /);
    expect(passageWith("Tant pis\u202F! c’est moi\u202F!")).toMatch(/^DON CÉSAR\. Tant pis/);
  });

  it("leaves out the title pages, the casts, the settings, the stage directions, the footnote and the table", () => {
    for (const left of ["ACTEURS", "PERSONNAGES", "Frédérick-Lemaître.", "Madrid. —", "Le salon de Danaé", "Ruy Blas obéit", "Il déboutonne violemment", "s’inclinant", "révérence avec un signe de croix", "C’est-à-dire du style", "sibi constet", "FIN DU", "FIN DE LA NOTE", "TABLE", "Note de transcription", "ACTE", "SCÈNE"]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).not.toMatch(/\[\d+\]|_|--|<|>|ñ/);
  });

  it("puts right the transcription's departures from the print and keeps the print's own forms", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(20);
    const flatAll = flat(all.replace(SPEAKER, "$1"));
    for (const [, right] of ERRATA) expect(flatAll, right).toContain(flat(right));
    for (const kept of ["Je pouvais largement renter les Célimènes.", "De côte, et Fernambouc,", "S’il n’est Olivarez\u202F!", "Que vous ne pensiez pas à moi.", "à flots s’écoule", "Je respire\u202F!!", "Lisez donc.", "un remercîment public", "poëte", "collége", "piége", "Shakspeare", "j’en convien\u202F!", "alègrement", "subitò", "comte d’Onate", "dona"]) {
      expect(flatAll, kept).toContain(flat(kept));
    }
    for (const wrong of ["renier les Célimènes", "Pernambouc", "Olivarès", "Que tous ne", "à flots coule", "Oñate"]) expect(all, wrong).not.toContain(wrong);
    // The letters the print sets with « at the head of every line: the » that carries a quotation on.
    expect(flatAll).toContain(flat("Écrivez : — « Moi, Ruy Blas, » Laquais de monseigneur le marquis de Finlas,"));
    expect(passageWith("Ma reine seule peut conjurer la tempête")).toContain("RUY BLAS. «\u202FUn danger terrible est sur ma tête.\n»\u202FMa reine seule peut conjurer la tempête...\nLA REINE. »\u202FEn venant me trouver ce soir dans ma maison.");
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

  it.skipIf(!existsSync(SOURCE))("keeps every word of the preface, the play and the note, in order, but where the errata put the print's words back", async () => {
    const html = readFileSync(SOURCE, "utf8");
    const { HTML_SHA256, ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(createHash("sha256").update(html).digest("hex")).toBe(HTML_SHA256);
    let source = sourceLetters(html).replace(/ñ/g, "n");
    for (const [wrong, right, times, { first } = {}] of ERRATA) {
      const [from, to] = [letters(wrong), letters(right)];
      if (from === to) continue;
      if (!first) expect(source.split(from).length - 1, wrong).toBe(times);
      source = first ? source.replace(from, to) : source.replaceAll(from, to);
    }
    expect(letters(all.replace(SPEAKER, "$1"))).toBe(source);
  });
});
