// Britannicus, Jean Racine (scripts/works/fr/britannicus.mjs): checks the built book file directly
// (public/books/britannicus.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=britannicus --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section; the checks hold before and
// after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "britannicus";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Correction = [string, string, number];
type Rendered = { headings: { index: number }[]; paragraphs: string[] };
/** The French Wikisource's reading of a rendered page (scripts/lib/sources/wikisource.mjs), loaded for the coverage check. */
type Wikisource = { wikisource: (lang: string) => { renderedText: (html: string) => Rendered } };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: { revid: number; title: string }[];
  SPEC: { front: { heading: string[]; label: string | null }[]; misprints: Correction[]; printed: Correction[]; errata: Correction[] };
};

/** Passages as cut, before any review. */
const AS_CUT = 382;
/** The scenes of each act, as the print numbers them. */
const SCENES = [4, 8, 9, 4, 8];
const ROMAN = ["I", "II", "III", "IV", "V"];
const FRONT = ["À Monseigneur le duc de Chevreuse", "Première préface", "Seconde préface"];
const LABELS = [...FRONT, ...SCENES.flatMap((n, a) => Array.from({ length: n }, (_, i) => `Acte ${ROMAN[a]}, scène ${i + 1}`))];
/** The speakers, in capitals, as the print heads them. */
const SPEAKERS = ["AGRIPPINE", "ALBINE", "BURRHUS", "BRITANNICUS", "NARCISSE", "NÉRON", "JUNIE"];
const SPEAKER_LABEL = new RegExp(`(^|\\n)(?:${SPEAKERS.join("|")})\\. `, "g");
/** The one passage that ends with no stop: the line of Terence that closes the first preface, as the print ends it. */
const TERENCE = "«\u202FHomine imperito numquam quidquam injustius\u202F»";
/** The rendered pages as the build caches them (the check against the source is skipped without them). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
/** Letters and figures only, in lower case: what "every word in order" compares. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

/**
 * The words of the dedication, the prefaces and the play as the transcription has them, read without the module's
 * reader: each page as MediaWiki renders it, without the repeats it hides, the speakers' names and the stage
 * directions, its headings apart; the list of characters and the front's headings left out; the marked corrections
 * decided as the module decides them, and its errata made.
 */
function sourceLetters(pages: { title: string; html: string }[], spec: Module["SPEC"], renderedText: (html: string) => Rendered) {
  const decided = (print: string, read: string) => (spec.misprints.some(([p, r]) => p === print && r === read) ? read : print);
  const headings = new Set(spec.front.flatMap((piece) => piece.heading));
  const paragraphs = pages
    .filter(({ title }) => !title.endsWith("/Personnages"))
    .flatMap(({ html }) =>
      renderedText(
        html
          .replace(/<span style="visibility:hidden; color:transparent;">[^<]*<\/span>/g, "")
          .replace(/<span class="coquille" title="([^"]*)">([^<]*)<\/span>/g, (_, print: string, read: string) => decided(print, read))
          .replace(/<span class="personnage"[^>]*>[^<]*<\/span>/g, "")
          .replace(/<div class="didascalie"[^>]*>[\s\S]*?<\/div>/g, "")
          .replace(/<span class="didascalie"[^>]*>[^<]*<\/span>/g, ""),
      ).paragraphs,
    )
    .filter((paragraph) => !headings.has(paragraph));
  const text = spec.errata.reduce((t, [wrong, right]) => t.replaceAll(wrong, right), paragraphs.join("\n"));
  return letters(text);
}

describe("Britannicus (britannicus)", () => {
  it("is one book, Britannicus", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Britannicus"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Britannicus",
      englishTitle: "Britannicus",
      language: "fr",
      author: "Jean Racine",
      category: "plays-epics",
      format: "play",
      yearLabel: "1670",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Néron fait enlever Junie, la fiancée de son frère Britannicus, s'affranchit de sa mère Agrippine et, poussé par Narcisse contre les conseils de Burrhus, empoisonne son rival, la tragédie avec l'épître au duc de Chevreuse et les deux préfaces de Racine.",
    );
    // Wikisource asks for no credit, and the text, collated with the scans, needs no caution.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Britannicus"]);
  });

  it("has the dedication, the two prefaces and the thirty-three scenes in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the dedication to the duc de Chevreuse and closes on Burrhus's last words", () => {
    expect(texts[0].startsWith("MONSEIGNEUR,\nVous serez peut-être étonné de voir votre nom à la tête de cet ouvrage\u202F;")).toBe(true);
    expect(passageWith("RACINE.")).toMatch(/avec combien de respect je suis,\nMONSEIGNEUR,\nVotre très-humble, très-obéissant, et très-fidèle serviteur,\nRACINE\.$/);
    expect(passageWith("tandis que Néron s’abandonne au sommeil")).toMatch(/^ALBINE\. Quoi\u202F! tandis que Néron s’abandonne au sommeil,\nFaut-il que vous veniez attendre son réveil\u202F\?/);
    expect(texts.at(-1)).toBe("BURRHUS. Plût aux dieux que ce fût le dernier de ses crimes\u202F!");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker in capitals at the start of a line", () => {
    book.passages.forEach(([section, , text]) => {
      if (section < FRONT.length) return;
      expect(text, text).toMatch(new RegExp(`^(?:${SPEAKERS.join("|")})\\. `));
      for (const line of text.split("\n")) {
        const speaker = /^(\p{Lu}[\p{Lu}\p{M}]*)\. /u.exec(line)?.[1];
        if (speaker) expect(SPEAKERS, line).toContain(speaker);
      }
    });
  });

  it("keeps Terence's lines in the first preface, and carries the quotations of several lines on with the guillemet de suite", () => {
    expect(passageWith("Occœpta est agi")).toMatch(/\n«\u202F… Occœpta est agi\u00A0:\n»\u202FExclamat, etc\.\.\u202F»\nOn me pouvait faire une difficulté/);
    // Terence's line, which the reviews join to the sentence that introduces it, on a line of its own.
    expect(texts.filter((text) => text.endsWith(`ses sentiments, il nous traite de présomptueux qui ne veulent croire personne, et ne songe pas qu’il tire quelquefois plus de vanité d’une critique fort mauvaise que nous n’en tirons d’une assez bonne pièce de théâtre.\n${TERENCE}`))).toHaveLength(1);
    expect(passageWith("Tant d’honneurs, disaient-ils")).toContain("«\u202FTant d’honneurs, disaient-ils, et tant de déférences,\n»\u202FSont-ce de ses bienfaits de faibles récompenses\u202F?");
    expect(passageWith("Prince, par ces genoux")).toContain("«\u202FPrince, par ces genoux, dit-elle, que j’embrasse,\n»\u202FProtége en ce moment le reste de ta race\u202F;");
    expect(all).not.toMatch(/«\u202F«|»\u202F»/);
  });

  it("leaves out the list of characters, the headings, the stage directions and the editor's notes", () => {
    for (const left of ["PERSONNAGES", "veuve de Domitius Ænobarbus", "La scène est à Rome", "TRAGÉDIE", "ACTE", "Scène", "aux gardes", "se jetant aux pieds de Junie", "s’asseyant", "Annales", "(G.)", "La plus enjouée des jeunes filles"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("puts back the print's readings, and mends its three slips", async () => {
    const { SPEC } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(SPEC.errata.map(([wrong]) => wrong)).toEqual([
      "« ……… Occœpta est agi :",
      "ce privilège.",
      "« Homine imperito numquam quidquam injustius",
      "sa vertu ; Civitati",
      "Julia Silana",
      "n’est-il pas temps qu’il règne. ?",
      "plaindre sa disgrâce.",
      "h ! si je le croyais…",
      "quelques pièges dressés",
    ]);
    expect(SPEC.misprints.map(([print, read]) => `${print} → ${read}`)).toEqual(["importunes → importunés"]);
    expect(SPEC.printed.map(([print, read]) => `${print} → ${read}`)).toEqual(["h → Oh"]);
    for (const kept of [
      "tant de grands hommes qui avaient mérité ce privilége.",
      "à cause de sa vertu\u00A0: Civitati grande",
      "qui s’appelait Junia Silana",
      "n’est-il pas temps qu’il règne\u202F?",
      "Je vous laisse écouter et plaindre sa disgrâce,",
      "Ah\u202F! si je le croyais…",
      "quelques piéges dressés",
      "Souffrez que les dieux seuls en soient importunés.",
      "malevoli veteris poetœ",
    ]) {
      expect(all, kept).toContain(kept);
    }
    expect(all.split("privilége").length - 1).toBe(2);
    for (const gone of ["privilège", "Julia Silana", "règne.\u202F?", "pièges", "Oh\u202F! si je le croyais"]) expect(all, gone).not.toContain(gone);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F·]|^\s|\s$| \n|\n |\s,|  /;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but the one Terence's line ends, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([passageWith("Homine imperito")]);
    expect(passageWith("Homine imperito").endsWith(`\n${TERENCE}`)).toBe(true);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every word of the dedication, the prefaces and the play, in order", async (context) => {
    const { PAGES, SPEC } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (!PAGES.every(({ revid }) => existsSync(cached(revid)))) return context.skip();
    const pages = PAGES.map(({ title, revid }) => ({ title, html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string }));
    const { wikisource } = await load<Wikisource>("../../../scripts/lib/sources/wikisource.mjs");
    expect(letters(all.replace(SPEAKER_LABEL, "$1"))).toBe(sourceLetters(pages, SPEC, wikisource("fr").renderedText));
  });
});
