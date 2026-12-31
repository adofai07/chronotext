// Le Roman de Renart in Méon's edition (scripts/works/fr/le-roman-de-renart.mjs): checks the built book file directly
// (public/books/le-roman-de-renart.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=le-roman-de-renart --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a branch, with a line break between them;
// the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "le-roman-de-renart";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, string, number][];
  ERRATA: [number, number, string, string][];
  CORRECTIONS: [string, string][];
  branchesOf: (pages: { html: string }[]) => { label: string; lines: string[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 3320;
/** The branches' headings, without their full stops, the first and last few. */
const FIRST_LABELS = [
  "C’est la branche de Renart et d’Ysengrin com il issirent de la mer",
  "Si coume Renart manja le poisson aus charretiers",
  "Si coume Renart fist Ysengrin moine",
];
const LAST_LABELS = ["C’est la Branche de Renart com il fu Empereres", "Si conme Renart volt mengier son Confessor", "La Mort Renart"];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Seignor, oï avez maint conte\nQue maint conteres vos aconte,";
const LAST = "Ici luec de Renart vos lès\nLa vie et la procession.\nCi fine de Renart le non.";
/** The rendered pages as the build caches them (the coverage check is skipped without them). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Le Roman de Renart (le-roman-de-renart)", () => {
  it("is one book, the thirty-two branches of Méon's three tomes", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Le Roman de Renart"]);
    expect(book.sections).toHaveLength(32);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Le Roman de Renart",
      englishTitle: "The Romance of Reynard the Fox",
      language: "fr",
      author: "Anonyme",
      category: "plays-epics",
      yearLabel: "c. 1175–1250 / 1826",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Les trente-deux branches en ancien français publiées par Méon, où Renart le goupil dupe Ysengrin le loup, Chantecler le coq, Tibert le chat et Brun l'ours, comparaît à la cour du roi Noble et se joue de tous jusqu'à sa mort feinte.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the branches in Méon's order, each by its heading", () => {
    const labels = book.sections.map(([, label]) => label);
    expect(labels.slice(0, 3)).toEqual(FIRST_LABELS);
    expect(labels.slice(-3)).toEqual(LAST_LABELS);
    expect(labels.every((label) => !label.endsWith("."))).toBe(true);
    expect(labels).not.toContain("du Renart");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(31);
  });

  it("opens on the prologue of the first branch and closes on Renart's death, without the closing lines of the tomes", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["FIN DU TOME", "FIN DU ROMAN", "Voir l’errata", "Al.", "Couronnemens"]) expect(all, left).not.toContain(left);
    expect(all).not.toMatch(/\d|^:/m);
  });

  it("mends the transcription's slips and takes its marked corrections, as read on the scan", async () => {
    const { ERRATA, CORRECTIONS } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(58);
    expect(CORRECTIONS).toHaveLength(12);
    for (const [, , slip, printed] of ERRATA) {
      expect(all, slip).not.toContain(slip.replace(/ ([;:!?])/g, (_, mark) => (mark === ":" ? "\u00A0:" : `\u202F${mark}`)));
      expect(all, printed).toContain(printed.replace(/ ([;:!?])/g, (_, mark) => (mark === ":" ? "\u00A0:" : `\u202F${mark}`)));
    }
    expect(passageWith("Si a conmencié à chanter")).toContain("Et l’Arche-prestre à orguener,");
    expect(all).not.toContain("jucbant");
  });

  it("keeps the print's marks of a gap, spaced as it spaces them", () => {
    expect(passageWith("Por la c. . . . . qu’il a perdue.")).toBeTruthy();
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |\s,|_|--|\*|\[|\]/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Renart", "Ysengrin", "Hersent", "Chantecler", "Tiecelin", "Noble", "Brichemer", "Malpertuis"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage where a sentence ends", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the branches, in order", async (context) => {
    const { branchesOf, PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (!PAGES.every(([, , revid]) => existsSync(cached(revid)))) return context.skip();
    const branches = branchesOf(PAGES.map(([, , revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
    expect(branches.map(({ label }) => label)).toEqual(book.sections.map(([, label]) => label));
    for (const [s, { label, lines }] of branches.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join("\n")), label).toBe(wordsOf(lines.join("\n")));
    }
  });
});
