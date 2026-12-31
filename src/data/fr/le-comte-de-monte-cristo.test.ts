// Le Comte de Monte-Cristo, Alexandre Dumas (scripts/works/fr/le-comte-de-monte-cristo.mjs): checks the built book file
// directly (public/books/le-comte-de-monte-cristo.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=le-comte-de-monte-cristo --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space (or the line break
// before a line set apart); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "le-comte-de-monte-cristo";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Section = { label: string; paragraphs: { text: string; kind: string }[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number][];
  sectionsOf: (root: { title: string; html: string }, pages: { title: string; html: string }[]) => { sections: Section[] };
};

/** Passages as cut, before any review (two passages repeated verbatim, one after the other, are one). */
const AS_CUT = 12656;
/** The index page and the chapter pages as the build caches them (the coverage check is skipped without them). */
const ROOT = ["Le Comte de Monte-Cristo", 5081346] as const;
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
const pageOf = (revid: number, title: string) => ({ title, html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string });
const FIRST = "Le 24 février 1815, la vigie de Notre-Dame de la Garde signala le trois-mâts le Pharaon, venant de Smyrne, Trieste et Naples.";
const LAST = "le comte ne vient-il pas de nous dire que l’humaine sagesse était tout entière dans ces deux mots\u00A0: —\u00A0Attendre et espérer\u202F!";
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const lettersOf = (text: string) => text.normalize("NFC").replace(/[^\p{L}\p{N}]/gu, "");

describe("Le Comte de Monte-Cristo (le-comte-de-monte-cristo)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Le Comte de Monte-Cristo"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Le Comte de Monte-Cristo",
      englishTitle: "The Count of Monte Cristo",
      language: "fr",
      author: "Alexandre Dumas",
      category: "novels",
      yearLabel: "1844–1846",
    });
    expect(work.description).toBe(
      "Trahi le jour de ses fiançailles et jeté au château d'If, le marin Edmond Dantès s'évade au bout de quatorze ans, s'empare du trésor que lui a révélé l'abbé Faria et revient sous le nom de comte de Monte-Cristo se venger de Fernand, de Danglars et de Villefort.",
    );
    // Wikisource asks for no credit, every page of the text is validated, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the hundred and seventeen chapters of the six volumes, in order", () => {
    const labels = book.sections.map(([, label]) => label);
    expect(labels).toHaveLength(117);
    // Each volume numbers its chapters from I.
    const volumes = [21, 17, 19, 20, 20, 20];
    const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"];
    const expected = volumes.flatMap((n, v) => roman.slice(0, n).map((c) => `Tome ${roman[v]}, chapitre ${c}. `));
    labels.forEach((label, i) => expect(label.startsWith(expected[i]), label).toBe(true));
    expect(labels[0]).toBe("Tome I, chapitre I. Marseille. —\u00A0L’arrivée");
    expect(labels[29]).toBe("Tome II, chapitre IX. Le cinq septembre");
    expect(labels[30]).toBe("Tome II, chapitre X. Italie. —\u00A0Simbad le marin");
    expect(labels[116]).toBe("Tome VI, chapitre XX. Le 5 octobre");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(116);
  });

  it("opens on the Pharaon's arrival and closes on \"Attendre et espérer\", without the volumes' closing lines", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(all).not.toMatch(/fin du (?:premier|deuxième|troisième|quatrième|cinquième) volume|FIN DU PREMIER VOLUME|fin du comte de monte-cristo/i);
    expect(all).not.toContain("TABLE DU");
  });

  it("leaves out Dumas's footnotes", () => {
    for (const note of ["Brucea ferruginea", "Proverbes xix", "Argent et sainteté", "De ton père le sort"]) expect(all, note).not.toContain(note);
  });

  it("keeps the print's readings where the proofreaders normalised them, and their corrections of its misprints", () => {
    expect(passageWith("Montaigne, Shakspeare, Spinosa")).toBeTruthy();
    expect(passageWith("L’homme au fallot obéit")).toBeTruthy();
    expect(passageWith("les deux dames dans le landeau de M. de Villefort")).toBeTruthy();
    for (const misprint of ["Danglas,", "Montre-Cristo", "matyr", "cohabition", "insommies", "s’emblait"]) expect(all, misprint).not.toContain(misprint);
    // The inscriptions in capitals, the signatures typed in lower case for small capitals.
    expect(passageWith("FAMILLE SAINT-MÉRAN ET VILLEFORT")).toBeTruthy();
    expect(passageWith("«\u202FMON DIEU\u202F! lut Monte-Cristo, CONSERVEZ-MOI LA MÉMOIRE\u202F!\u202F»")).toBeTruthy();
    expect(all).toContain("\u202FAlbert de Morcerf.\u202F»");
    expect(all).not.toMatch(/luigi vampa|albert de morcerf/);
  });

  it("keeps the cardinal's letter, the register's entries and Albert's account as lines", () => {
    expect(passageWith("Ce trésor qui peu monter")).toMatch(/\n«\u202FCe trésor qui peu monter à deux\nd’écus romains dans l’angle le plus él\n/);
    expect(passageWith("ant été invité à dîner par Sa Sainteté\n")).toMatch(/\nloigné de la deuxième,\nte propriété, comme à mon\nar † Spada\.\u202F»$/);
    expect(texts.filter((text) => text.includes("\nEdmond Dantès.\nBonapartiste enragé\u202F; a pris une part active au retour de l’île d’Elbe.\nÀ tenir au plus grand secret"))).toHaveLength(1);
    expect(passageWith("Coupé, trente-cinq francs")).toMatch(/\nCoupé, trente-cinq francs, ci 35 fr\.\nDe Châlons à Lyon, vous allez par le bateau à vapeur, six francs, ci 6\n[\s\S]*\nTotal 114 fr\.\nMettons cent vingt, ajouta Albert/);
    expect(all).not.toContain("Dépenses de route, Total");
    expect(passageWith("Tous les méchants sont buveurs d’eau")).toMatch(/\nTous les méchants sont buveurs d’eau,\nC’est bien prouvé par le déluge\.\n—\u00A0Vous disiez, Monsieur,/);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_[\]{}<>\u2060-\u2064\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but where a long one is cut, with French spacing and its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr")).length).toBeLessThanOrEqual(Math.floor(AS_CUT * 0.005));
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
    expect(texts.filter((text) => (text.match(/“/g) ?? []).length !== (text.match(/”/g) ?? []).length)).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of each chapter, in order", { timeout: 120_000 }, async (context) => {
    const { sectionsOf, PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (![ROOT[1], ...PAGES.map(([, revid]) => revid)].every((revid) => existsSync(cached(revid)))) return context.skip();
    const { sections } = sectionsOf(
      pageOf(ROOT[1], ROOT[0]),
      PAGES.map(([page, revid]) => pageOf(revid, `${ROOT[0]}/${page}`)),
    );
    expect(sections.map(({ label }) => label)).toEqual(book.sections.map(([, label]) => label));
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(lettersOf(passages.join(" ")), label).toBe(lettersOf(paragraphs.map(({ text }) => text).join(" ")));
    }
  });
});
