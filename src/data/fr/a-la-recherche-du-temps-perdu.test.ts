// À la recherche du temps perdu, Marcel Proust (scripts/works/fr/a-la-recherche-du-temps-perdu.mjs): checks the built
// book file directly (public/books/a-la-recherche-du-temps-perdu.json), so it runs before the work is in the catalog.
// Rebuild with
//   node scripts/build-books.mjs --only=a-la-recherche-du-temps-perdu --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space (or the line break
// before a line set apart), up to 683 characters; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "a-la-recherche-du-temps-perdu";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  BOOKS: { title: string; root: [string, number]; pages: [string, number, unknown][] }[];
  DECISIONS: [string, string, string, boolean, number][];
  ERRATA: [string, string, string, string][];
  START_LIMIT: number;
  CUT_LIMIT: number;
  pageList: () => [number, string][];
  sectionsOf: (pages: { html: string }[]) => { book: string; label: string; paragraphs: Paragraph[] }[];
};
const MODULE = `../../../scripts/works/fr/${ID}.mjs`;

/** Passages as cut, before any review. */
const AS_CUT = 23933;
/** The seven parts, each a book. */
const BOOKS = [
  "Du côté de chez Swann",
  "À l'ombre des jeunes filles en fleurs",
  "Le Côté de Guermantes",
  "Sodome et Gomorrhe",
  "La Prisonnière",
  "Albertine disparue",
  "Le Temps retrouvé",
];
/** Each section as [book, label], in reading order. */
const SECTIONS: [number, string][] = [
  [0, "Dédicace"],
  [0, "Première partie. Combray, I"],
  [0, "Première partie. Combray, II"],
  [0, "Deuxième partie. Un amour de Swann"],
  [0, "Troisième partie. Noms de pays\u00A0: le nom"],
  [1, "Première partie"],
  [1, "Deuxième partie"],
  [1, "Troisième partie"],
  [2, "Dédicace"],
  [2, "Première partie"],
  [2, "Deuxième partie"],
  [2, "Deuxième partie, chapitre premier"],
  [2, "Deuxième partie, chapitre deuxième"],
  [2, "Troisième partie"],
  [3, "Première partie"],
  [3, "Deuxième partie, chapitre premier"],
  [3, "Deuxième partie, chapitre premier. Les intermittences du cœur"],
  [3, "Deuxième partie, chapitre deuxième"],
  [3, "Deuxième partie, chapitre troisième"],
  [3, "Deuxième partie, chapitre quatrième"],
  [4, "Chapitre premier. Vie en commun avec Albertine"],
  [4, "Chapitre deuxième. Les Verdurin se brouillent avec M. de Charlus"],
  [4, "Chapitre troisième. Disparition d'Albertine"],
  [5, "Chapitre premier. Le chagrin et l'oubli"],
  [5, "Chapitre II. Mademoiselle de Forcheville"],
  [5, "Chapitre III. Séjour à Venise"],
  [5, "Chapitre IV. Nouvel aspect de Robert de Saint-Loup"],
  [6, "Chapitre premier. Tansonville"],
  [6, "Chapitre II. M. de Charlus pendant la guerre\u202F; ses opinions, ses plaisirs"],
  [6, "Chapitre III. Matinée chez la princesse de Guermantes"],
];
/** The first passage of the novel and the end of the last (a merge only adds the passage after the first, or before the last). */
const FIRST = "Longtemps, je me suis couché de bonne heure. Parfois, à peine ma bougie éteinte, mes yeux se fermaient si vite";
const LAST = "puisqu’ils touchent simultanément, comme des géants, plongés dans les années, à des époques vécues par eux, si distantes — entre lesquelles tant de jours sont venus se placer — dans le Temps.";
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
/** A text with its no-break spaces as spaces. */
const plain = (text: string) => text.replace(/[\u00A0\u202F]/g, " ");

describe("À la recherche du temps perdu (a-la-recherche-du-temps-perdu)", () => {
  it("is seven books, the seven parts of the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(BOOKS);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(MODULE)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "À la recherche du temps perdu",
      englishTitle: "In Search of Lost Time",
      language: "fr",
      author: "Marcel Proust",
      category: "novels",
      yearLabel: "1913–1927",
    });
    expect(work.description).toMatch(/^Du coucher de Combray à la matinée chez la princesse de Guermantes, .*la vocation d'écrire\.$/);
    // Wikisource asks for no credit, the text measured against its scans needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(BOOKS);
  });

  it("has each part's chapters as the print heads them, in order, and two dedications", () => {
    expect(book.sections).toEqual(SECTIONS);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(SECTIONS.length - 1);
    expect(texts[0]).toBe("À MONSIEUR GASTON CALMETTE\nComme un témoignage de profonde\net affectueuse reconnaissance.\nMarcel Proust");
    expect(passageWith("À LÉON DAUDET")).toMatch(/^À LÉON DAUDET\nÀ L’AUTEUR\nDU VOYAGE DE SHAKESPEARE\n[\s\S]*\nDE RECONNAISSANCE ET D’ADMIRATION\nM\. P\.$/);
  });

  it("opens on Combray and closes on the last words of Le Temps retrouvé", () => {
    expect(texts[1].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // Each part opens as the print does.
    const opening = (label: string, b: number) => texts[book.passages.findIndex(([s]) => s === SECTIONS.findIndex(([x, l]) => x === b && l === label))];
    expect(opening("Première partie", 1)).toMatch(/^Ma mère, quand il fut question d’avoir pour la première fois M\. de Norpois à dîner/);
    expect(opening("Première partie", 2)).toMatch(/^Le pépiement matinal des oiseaux semblait insipide à Françoise\./);
    expect(opening("Première partie", 3)).toBe("«\u202FLa femme aura Gomorrhe\net l’homme aura Sodome.\u202F»\nAlfred de Vigny.");
    expect(opening("Chapitre premier. Vie en commun avec Albertine", 4)).toMatch(/^Dès le matin, la tête encore tournée contre le mur/);
    expect(opening("Chapitre premier. Le chagrin et l'oubli", 5)).toMatch(/^Mademoiselle Albertine est partie\u202F! Comme la souffrance va plus loin en psychologie/);
    expect(opening("Chapitre premier. Tansonville", 6)).toMatch(/^Toute la journée, dans cette demeure de Tansonville un peu trop campagne/);
  });

  it("leaves out the title pages, tables, the publisher's note, the footnotes and the chapter summaries", () => {
    for (const gone of [
      "TABLE DES MATIÈRES",
      "ne fait pas partie de l’ouvrage original",
      "GALLIMARD",
      "Le texte dactylographié",
      "PREMIÈRE APPARITION DES HOMMES-FEMMES",
      "LES INTERMITTENCES DU CŒUR",
      "MALADIE DE MA GRAND’MÈRE",
      "VISITE D’ALBERTINE. PERSPECTIVE",
      "M. de Charlus dans le monde. — Un médecin",
      "Brusque revirement vers Albertine",
      "Dans l’édition originale",
      "Anecdote racontée avec une variante",
      "[sic]",
      "[1]",
    ]) {
      expect(plain(all), gone).not.toContain(plain(gone));
    }
  });

  it("decides each correction the transcription marks: misprints mended, the print's readings kept", async () => {
    const { DECISIONS } = await load<Module>(MODULE);
    expect(DECISIONS).toHaveLength(115);
    expect(DECISIONS.filter(([, , , take]) => !take)).toHaveLength(13);
    // Refused: the print's spellings and readings stay.
    expect(texts.filter((text) => /\bnymphea/.test(text))).toHaveLength(3);
    expect(all).toContain("un vrai pandemonium");
    expect(all).toContain("cette lettre si incomplète");
    expect(all).toContain("ressassés en nous-même");
    expect(all).toContain("d’esprit de repartie");
    // Taken: misprints mended.
    expect(all).toContain("colonne Morris");
    expect(all).not.toContain("d’une d’une");
    expect(all).toContain("autant dire infranchissable");
  });

  it("follows the print where the transcription departs from it", async () => {
    const { ERRATA } = await load<Module>(MODULE);
    expect(ERRATA).toHaveLength(641);
    const letters = wordsOf(all);
    expect(ERRATA.filter(([, , read]) => !letters.includes(wordsOf(read)))).toEqual([]);
    // A few read on the page images.
    expect(all).toContain("Petites Madeleines qui semblent avoir été moulés");
    expect(all).toContain("M. Veldulin a tenu");
    expect(all).toContain("leurs annelures blanches");
    expect(all).toContain("insignifiante et transcendentale");
    expect(all).toContain("Gomorrhe était dispersée aux quatre coins");
    expect(all).toContain("qu’elle n’entreprît ultérieurement auprès d’elle");
    expect(all).toContain("dont l’alternative avait fait toute la vie");
    expect(all).not.toContain("en tous cas, bien content");
    expect(all).not.toContain("un ourang-outang");
  });

  it("ends a passage at each of the 23 asterisms between scenes", { timeout: 300_000 }, async (context) => {
    // The module marks the passage after a break (`breakBefore`), so that neither review joins it to the one before.
    expect(all).not.toContain("⁂");
    const { sectionsOf, pageList } = await load<Module>(MODULE);
    const pages = pageList();
    if (!pages.every(([revid]) => existsSync(cached(revid)))) return context.skip();
    const sections = sectionsOf(pages.map(([revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
    let breaks = 0;
    for (const [s, { paragraphs }] of sections.entries()) {
      // Where each passage of the section ends and each scene before a break ends, counted in letters from its start.
      const ends = new Set<number>();
      let at = 0;
      for (const [section, , text] of book.passages) if (section === s) ends.add((at += wordsOf(text).length));
      let letters = 0;
      for (const paragraph of paragraphs) {
        if (typeof paragraph === "symbol") {
          breaks += 1;
          expect(ends.has(letters), SECTIONS[s][1]).toBe(true);
        } else letters += wordsOf(paragraph.text).length;
      }
    }
    expect(breaks).toBe(23);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and no space before a comma; no box-drawing dash, horizontal bar or word joiner left.
    const bad = /[\u2015\u2060-\u2064\u2500\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |\s,|_|--|\[|\]/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("keeps Racine's couplets whole where the transcription sets a line outside its stanza", () => {
    expect(passageWith("Rien ne met à l’abri")).toContain(". . . .\n\nRien ne met à l’abri de cet ordre fatal,\nNi le rang, ni le sexe\u202F; et le crime est égal.");
    expect(passageWith("excellent ambassadeur")).toContain("Dans un lieu séparé de profanes témoins,\nIl (l’excellent ambassadeur) met à les former son étude et ses soins.");
  });

  it("ends every passage on a sentence but where a long period is cut, with its guillemets paired", async () => {
    const { CUT_LIMIT } = await load<Module>(MODULE);
    // Periods longer than a card are cut at a comma where no ; or : will do.
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length / AS_CUT).toBeLessThan(CUT_LIMIT);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("opens passages in lower case only where a long period is cut at its clauses", async () => {
    const { START_LIMIT } = await load<Module>(MODULE);
    const lower = texts.filter((text) => /^\p{Ll}/u.test(text));
    expect(lower.length / AS_CUT).toBeLessThan(START_LIMIT);
  });

  it("keeps every letter of the text, in order", { timeout: 300_000 }, async (context) => {
    const { sectionsOf, pageList } = await load<Module>(MODULE);
    const pages = pageList();
    if (!pages.every(([revid]) => existsSync(cached(revid)))) return context.skip();
    const sections = sectionsOf(pages.map(([revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
    expect(sections.map(({ book: b, label }) => [BOOKS.indexOf(b), label])).toEqual(SECTIONS);
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const text = paragraphs.filter((p): p is { text: string; kind: string; before: string } => typeof p !== "symbol").map(({ text: t }) => t);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(text.join(" ")));
    }
  });
});
