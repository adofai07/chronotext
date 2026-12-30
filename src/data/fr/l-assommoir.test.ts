// L'Assommoir, Émile Zola (scripts/works/fr/l-assommoir.mjs): checks the built book file directly
// (public/books/l-assommoir.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=l-assommoir --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break before a song and the prose after it); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "l-assommoir";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number][];
  PREFACE_FILE: URL;
  MISPRINTS: [string, string, number][];
  PRINTED: [string, string, number][];
  sectionsOf: (pages: { html: string }[], gutenberg: string) => { label: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 4007;
/** The passages as cut that end inside a sentence: none. */
const CUT = 0;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII"];
const LABELS = ["Préface", ...ROMAN.map((c) => `Chapitre ${c}`)];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Les Rougon-Macquart doivent se composer d’une vingtaine de romans. Depuis 1869, le plan général est arrêté";
const LAST = "—\u00A0Tu sais… écoute bien… c’est moi, Bibi-la-Gaieté, dit le consolateur des dames… Va, t’es heureuse. Fais dodo, ma belle\u202F!";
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

describe("L'Assommoir (l-assommoir)", () => {
  it("is one book, L'Assommoir", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["L'Assommoir"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "L'Assommoir",
      englishTitle: "The Drinking Den",
      language: "fr",
      author: "Émile Zola",
      category: "novels",
      yearLabel: "1877",
    });
    expect(work.description).toBe(
      "Abandonnée par Lantier dans un garni du boulevard de la Chapelle, la blanchisseuse Gervaise épouse le zingueur Coupeau, ouvre sa boutique rue de la Goutte-d'Or, puis sombre avec lui dans l'alcool de l'Assommoir du père Colombe et meurt de misère.",
    );
    // Neither Wikisource nor Gutenberg asks for a credit, the text is proofread, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["L'Assommoir"]);
  });

  it("has Zola's preface and the thirteen chapters, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the preface and closes on Bazouge's farewell, without the title pages or the table", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(passageWith("Gervaise avait attendu Lantier jusqu’à")).toMatch(/^Gervaise avait attendu Lantier jusqu’à deux heures du matin\./);
    for (const left of ["L'ASSOMMOIR", "L’ASSOMMOIR", "HISTOIRE NATURELLE", "PRÉFACE", "TABLE DES MATIÈRES", "ne fait pas partie", "Gutenberg", "FIN."]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("gives the preface as the print reads it, its signature and date on lines of their own", () => {
    expect(passageWith("ÉMILE ZOLA.")).toMatch(/des sottises entassées\.\nÉMILE ZOLA\.\nParis, 1er janvier 1877\.$/);
    expect(passageWith("comme dénoûment")).toContain("puis comme dénoûment, la honte et la mort.");
    expect(passageWith("très travaillé")).toContain("dans un moule très travaillé la langue du peuple. Ah\u202F! la forme");
    expect(passageWith("Mon œuvre me défendra")).toContain("C’est une œuvre de vérité");
    expect(passageWith("dont on amuse la foule")).toContain("mes amis s’égayent de la légende stupéfiante dont on amuse la foule\u202F!");
    expect(passageWith("Je ne démens aucun conte")).toContain("Je ne démens aucun conte, je travaille, je m’en remets");
    const preface = book.passages.filter(([section]) => section === 0).map(([, , text]) => text).join(" ");
    expect(preface).not.toMatch(/oe|['_]/);
  });

  it("sets the songs on lines of their own", () => {
    expect(passageWith("La baronne avait du monde")).toMatch(
      /d’une voix ralentie et voluptueuse\u00A0:\nLa baronne avait du monde,\nMais c’étaient ses quatre sœurs,\nDont trois brunes, l’autre blonde,\nQu’avaient huit-z-yeux ravisseurs\.$/,
    );
    expect(passageWith("Tous les matins, quand je m’lève")).toContain(
      "\nTous les matins, quand je m’lève,\nJ’ai l’cœur sens sus d’sous\u202F;\nJ’l’envoi’ chercher contr’ la Grève\nUn poisson d’ quatr’ sous.\n",
    );
    expect(passageWith("Il a mal à la patte")).toMatch(/\nNotre âne, notre âne,\nIl a mal à la patte\.\nMadame lui a fait faire\nUn joli patatoire,\nEt des souliers lilas, la, la,\nEt des souliers lilas\u202F!$/);
    expect(passageWith("Un tonnerre de bravos")).toMatch(/^C’est moi, Blavin, que je séduis les belles…\nUn tonnerre de bravos accueillit le premier couplet\./);
    expect(texts.filter((text) => text.includes("Trou la la, trou la la,\nTrou la, trou la, trou la la\u202F!"))).toHaveLength(3);
  });

  it("takes the misprints the transcription corrects, and keeps the print's spelling where a correction would change it", async () => {
    const { MISPRINTS, PRINTED } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    for (const [print] of MISPRINTS.filter(([print]) => print.length > 3)) expect(all, print).not.toMatch(new RegExp(`(?<!\\p{L})${print}(?!\\p{L})`, "u"));
    expect(passageWith("Je ne sais rien, là, quand je vous le dis")).toBeTruthy();
    expect(PRINTED).toEqual([["ribotte", "ribote", 1]]);
    expect(passageWith("rue Coquenard, en tombant")).toContain("un jour de ribotte, de la gouttière du no 25\u202F;");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and nothing of the marks the module or grouping uses.
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    for (const kept of ["Gervaise", "Coupeau", "Goutte-d’Or", "cœur", "zingueur", "Bibi-la-Gaieté"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { sectionsOf, PAGES, PREFACE_FILE } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (!PAGES.every(([, revid]) => existsSync(cached(revid))) || !existsSync(PREFACE_FILE)) return context.skip();
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const sections = sectionsOf(
      PAGES.map(([, revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })),
      stripGutenbergBoilerplate(readFileSync(PREFACE_FILE, "utf8")),
    );
    expect(sections.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map(({ text }) => text).join(" ")));
    }
  });
});
