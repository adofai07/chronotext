// Le Mystère de la chambre jaune, Gaston Leroux (scripts/works/fr/le-mystere-de-la-chambre-jaune.mjs): checks the built
// book file directly (public/books/le-mystere-de-la-chambre-jaune.json), so it runs before the work is in the catalog.
// Rebuild with
//   node scripts/build-books.mjs --only=le-mystere-de-la-chambre-jaune --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, with a space (or the line break
// before a line set apart); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "le-mystere-de-la-chambre-jaune";
const TITLE = "Le Mystère de la chambre jaune";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number][];
  LABELS: string[];
  DEDICATION: string[];
  MISPRINTS: [string, string, number][];
  PRINTED: [string, string, number][];
  ERRATA: [string, string, string, number][];
  QUOTES: [string, string, string, number][];
  ABBREVIATIONS: string[];
  sectionsOf: (pages: { root: { html: string }; chapters: { html: string }[] }) => { label: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 2051;
/** The passages as cut that end inside a sentence: the dedication, which ends on Leroux's name, and one period cut at a comma. */
const CUT = 2;
/**
 * The passages as cut whose guillemets do not pair: two long speeches quoted inside Rouletabille's and the Époque's
 * own, each cut at a clause, where grouping closes and reopens the outer quotation only.
 */
const UNPAIRED = 2;
/** The root page's revision (its table and the dedication). */
const ROOT = 16096657;
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "À Robert CHARVAY\nSouvenir reconnaissant des débuts\ndu jeune Rouletabille.\nAffectueusement,\nGaston LEROUX";
const OPENING = "Ce n’est pas sans une certaine émotion que je commence à raconter ici les aventures extraordinaires de Joseph Rouletabille.";
const LAST = "—\u00A0Peut-être, un jour… un jour, peut-être… fit Rouletabille. Et il poussa un gros soupir.";
/** The rendered pages as the build caches them (the coverage check is skipped without them). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
const html = (revid: number) => JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Le Mystère de la chambre jaune (le-mystere-de-la-chambre-jaune)", () => {
  it("is one book, Le Mystère de la chambre jaune", () => {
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
      englishTitle: "The Mystery of the Yellow Room",
      language: "fr",
      author: "Gaston Leroux",
      category: "novels",
      yearLabel: "1908",
    });
    expect(work.description).toBe(
      "Au Glandier, Mlle Stangerson est frappée dans une chambre close d'où l'assassin s'est évanoui, et le jeune reporter Joseph Rouletabille, aux prises avec le grand policier Frédéric Larsan, perce le mystère.",
    );
    // Wikisource asks for no credit, the transcription read against its scan needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual([TITLE]);
  });

  it("has the dedication and the twenty-nine chapters, in order, by their titles", async () => {
    const { LABELS } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(LABELS).toHaveLength(30);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label.replace(/« /g, "«\u202F").replace(/ »/g, "\u202F»")]));
    expect(book.sections[1][1]).toBe("Chapitre I. Où l’on commence à ne pas comprendre");
    expect(book.sections[10][1]).toBe("Chapitre X. «\u202FMaintenant, il va falloir manger du saignant\u202F»");
    expect(book.sections[29][1]).toBe("Chapitre XXIX. Le mystère de Mlle Stangerson");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(29);
  });

  it("opens on the dedication and the first chapter, and closes on the scent of the lady in black", () => {
    expect(texts[0]).toBe(FIRST);
    expect(texts[1].startsWith(OPENING)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the title page, the table, the footnotes, and the plans with their legends", () => {
    for (const gone of ["TABLE DES MATIÈRES", "LAFITTE", "ÉDITEURS", "AVENTURES EXTRAORDINAIRES", "logotype", "voir ci-dessous", "Endroit où Rouletabille plaça", "avec son unique fenêtre grillée et son unique", "FIN"]) {
      expect(all, gone).not.toContain(gone);
    }
    expect(passageWith("je soumets au lecteur")).toContain("je soumets au lecteur (page 73).");
  });

  it("takes the misprints the transcription corrects, and keeps the print's reading where a correction would change it", async () => {
    const { MISPRINTS, PRINTED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    for (const misprint of ["étange", "gouttellettes", "asquiesça", "toussotta", "prévevenus", "Sherlok", "entièrerement", "mécontement", "kilomêtres", "Rouletabillle", "connaisons", "nécesssité"]) {
      expect(MISPRINTS.map(([print]) => print), misprint).toContain(misprint);
      expect(all, misprint).not.toContain(misprint);
    }
    expect(passageWith("le reflet d’une glace")).toContain("le reflet d’une glace, pendue au mur");
    expect(PRINTED.map(([print, read]) => [print, read])).toEqual([
      ["page 73", "voir ci-dessous"],
      ["Henri Robert", "Henri-Robert"],
      ["reviser", "réviser"],
    ]);
    expect(passageWith("Des affaires qu’il faudra")).toContain("Des affaires qu’il faudra reviser");
  });

  it("follows the print where the transcription departs from it", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA.length).toBe(32);
    // Compared without spaces or guillemets, which grouping adds where it cuts a quotation.
    const bare = (text: string) => text.replace(/[\s\u00A0\u202F«»]/g, "");
    const chapter = (numeral: string) => {
      const s = book.sections.findIndex(([, label]) => label.startsWith(`Chapitre ${numeral}. `));
      return book.passages.filter(([section]) => section === s).map(([, , text]) => text).join(" ").replace(/[\u00A0\u202F]/g, " ");
    };
    for (const [numeral, transcription, print] of ERRATA) {
      expect(bare(chapter(numeral)), print).toContain(bare(print));
      // The transcription's reading, its spaces as the text sets them, is gone.
      if (!print.includes(transcription)) expect(chapter(numeral), transcription).not.toContain(transcription);
    }
    expect(passageWith("désespérer de publier jamais")).toContain("j’avais fini par désespérer de publier jamais l’histoire policière");
    expect(passageWith("souvent rouge comme une tomate")).toContain("Il était souvent rouge comme une tomate");
    expect(passageWith("Nous nous quittâmes sur le seuil")).toMatch(/^Extrait du carnet de Joseph Rouletabille \(suite\)\nNous nous quittâmes/);
    expect(all).toContain("comme le bon Dieu a été logique quand il a dit\u00A0: 2 + 2 = 4\u202F!…");
  });

  it("closes each quotation the print leaves open, and carries a quotation of several paragraphs on", async () => {
    const { QUOTES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(QUOTES.length).toBe(46);
    expect(passageWith("peur de la «\u202FBête du Bon Dieu")).toContain("Bien sûr qu’elle a peur de la «\u202FBête du Bon Dieu\u202F!\u202F»\u202F» Monsieur ne m’avait même pas entendu");
    expect(passageWith("Il faudra que je me renseigne.")).toContain("Il faudra que je me renseigne.\u202F»");
    expect(all).toContain("»\u202FMais voilà que nous avons découvert, par terre, «\u202Fmon revolver\u202F».");
    expect(texts.filter((text) => quotesUnpaired(text, "fr")).length).toBeLessThanOrEqual(UNPAIRED);
  });

  it("keeps the lines set apart on lines of their own, the burnt note as the print leaves it, and the scene breaks", () => {
    expect(passageWith("restaient lisibles")).toMatch(/ces seuls mots qui restaient lisibles\u00A0:\npresbytère rien perdu charme, ni le jar de son éclat\.\nEt au-dessous\u00A0:/);
    expect(passageWith("La narration du greffier.")).toMatch(/Le greffier y relate souvent ses impressions personnelles\.\nLa narration du greffier\.\nDepuis une heure, raconte le greffier/);
    expect(passageWith("30 octobre, minuit.")).toMatch(/de mon front\u202F!\nJoseph Rouletabille\.\n30 octobre, minuit\.$/);
    expect(texts.filter((text) => text.includes("\n")).length).toBe(8);
    // Sixteen scene breaks, rows of asterisms or of dots, each before a passage that opens after it.
    expect(all).not.toMatch(/⁂|\. \. \./);
  });

  it("keeps the label of the interrogation's first question with the question", () => {
    expect(passageWith("sécheresse juridique")).toMatch(/sécheresse juridique\u00A0: Demande\. —\u00A0Sans trop vous fatiguer/);
    // No passage ends on a form of address or a speaker's label.
    expect(texts.filter((text) => /(?:^|[\s(])(?:M|MM|Mme|Mlle|Me|Mgr|St|Ste|D|R|Demande)\.$/.test(text))).toEqual([]);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), no angle bracket (the transcription types a "<" on page 402), and nothing of the marks the
    // module or grouping uses.
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u007F-\u009F'<>]|^\s|\s$| \n|\n |\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Rouletabille", "Stangerson", "Larsan", "Glandier", "Mlle", "cœur", "1º", "XIVe siècle"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but two", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { sectionsOf, PAGES, LABELS } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (![ROOT, ...PAGES.map(([, revid]) => revid)].every((revid) => existsSync(cached(revid)))) return context.skip();
    const sections = sectionsOf({ root: { html: html(ROOT) }, chapters: PAGES.map(([, revid]) => ({ html: html(revid) })) });
    expect(sections.map(({ label }) => label)).toEqual(LABELS.map((label) => label.replace(/« /g, "«\u202F").replace(/ »/g, "\u202F»")));
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const words = paragraphs.flatMap((p) => (typeof p === "symbol" ? [] : [p.text]));
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(words.join(" ")));
    }
  });
});
