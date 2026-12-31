// Carmen, Prosper Mérimée (scripts/works/fr/carmen.mjs): checks the built book file directly (public/books/carmen.json),
// so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=carmen --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "carmen";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number, unknown][];
  MISPRINTS: [string, string, number][];
  PRINTED: [string, string, number][];
  ERRATA: [string, string, string][];
  sectionsOf: (pages: ({ html: string } | null)[]) => { label: string; paragraphs: (Paragraph | symbol)[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 502;
const LABELS = ["Épigraphe", "Chapitre I", "Chapitre II", "Chapitre III", "Chapitre IV"];
/** The epigraph, the first passage of the novella and the last (a merge only adds the passage after one, or before the last). */
const EPIGRAPH = "Πᾶσα γυνὴ χόλος ἐστίν· ἔχει δ’ἀγαθὰς δύο ὥρας\nΤὴν μίαν ἐν θαλάμῳ, τὴν μίαν ἐν θανάτῳ.\nPalladas.";
const FIRST = "J’avais toujours soupçonné les géographes de ne savoir ce qu’ils disent";
const LAST = "En retudi panda nasti abela macha. En close bouche, n’entre point mouche.";
/** The rendered pages as the build caches them (the checks against them are skipped without them). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
const page = (revid: number) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string });
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** The work's sections as its module reads them from the cached pages, or null without them. */
const sections = async () => {
  const mod = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
  if (!mod.PAGES.every(([, revid]) => existsSync(cached(revid)))) return null;
  return mod.sectionsOf([null, ...mod.PAGES.map(([, revid]) => page(revid))]);
};

describe("Carmen (carmen)", () => {
  it("is one book, Carmen", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Carmen"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Carmen",
      englishTitle: "Carmen",
      language: "fr",
      author: "Prosper Mérimée",
      category: "novels",
      yearLabel: "1847",
    });
    expect(work.description).toBe(
      "En Andalousie, un archéologue rencontre le bandit don José, qui lui conte avant d'être garrotté comment il a déserté pour la bohémienne Carmen, est devenu contrebandier, puis l'a tuée parce qu'elle ne l'aimait plus.",
    );
    // Wikisource asks for no credit, the transcription as the module mends it needs no caution, and the novella is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Carmen"]);
  });

  it("has its sections, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the epigraph in its two lines and closes on the proverb, without the footnotes or the half-title", () => {
    expect(texts[0]).toBe(EPIGRAPH);
    expect(texts[1].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // Mérimée's footnotes gloss the Spanish and Romani words; none is kept, nor the row of points closing chapter I.
    for (const left of ["Costume ordinaire des paysannes", "La bonne aventure", "jabeque", "Mon amant, ou plutôt mon caprice", ". . .", "CARMEN"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("puts right where the transcription departs from the scan", async () => {
    const { ERRATA, MISPRINTS, PRINTED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(73);
    expect(MISPRINTS).toEqual([["javeque", "jabeque", 1]]);
    expect(PRINTED).toEqual([]);
    expect(passageWith("très-vif plaisir")).toContain("l’apparence d’un très-vif plaisir.");
    expect(passageWith("Sortant du collége")).toContain("Sortant du collége, je l’avouerai à ma honte, j’avais perdu quelque temps");
    expect(passageWith("moi aussi j’avais mon projet")).toContain("Je partis\u202F; moi aussi j’avais mon projet.");
    expect(passageWith("Par exemple\u00A0: cocal")).toContain("os de κόκκαλον\u202F; petalli, fer de cheval, de πέταλον\u202F; cafi, clou, de καρφί, etc.");
    expect(passageWith("et, à cause de vous")).toContain("pour aller à Pampelune, et, à cause de vous, je crois");
    expect(passageWith("comme il y en a à Séville")).toBeTruthy();
    expect(passageWith("Si tu es si difficile")).toBeTruthy();
    for (const departure of ["avouerais", "quelques temps", "mois aussi", "vielle", "cimitière", "example", "χόχχαλον", "très vif", "collège", "règlerons"]) {
      expect(all, departure).not.toContain(departure);
    }
    // The print's own readings stay.
    expect(passageWith("très vains")).toContain("ils en sont très vains.");
    expect(passageWith("une peigne d’or")).toContain("un châle sur ses épaules, une peigne d’or");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses.
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u007F-\u009F'˙<>]|^\s|\s$| \n|\n |\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    // Only the epigraph keeps its lines.
    expect(texts.filter((text) => text.includes("\n"))).toEqual([EPIGRAPH]);
    for (const kept of ["Carmen", "José", "Garcia", "Dancaïre", "Lucas", "cœur", "Bœtica", "Monsieur"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired, and none on an abbreviation", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
    // The sentence rules are given the abbreviations the text uses (M. Vidocq), so no passage ends on one.
    expect(texts.filter((text) => /(?:^|[\s\u00A0])(?:M|MM|Mme|Mlle|St|chap)\.?$/u.test(text.trim()))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const read = await sections();
    if (!read) return context.skip();
    expect(read.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, { label, paragraphs }] of read.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const text = paragraphs.flatMap((paragraph) => (typeof paragraph === "symbol" ? [] : [paragraph.text])).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(text));
    }
  });
});
