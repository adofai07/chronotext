// La Mare au diable, George Sand (scripts/works/fr/la-mare-au-diable.mjs): checks the built book file directly
// (public/books/la-mare-au-diable.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-mare-au-diable --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them; the
// checks hold before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "la-mare-au-diable";
const TITLE = "La Mare au diable";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string; kind: string; before: string; speaker?: string };
type Source = { source: string; text: string; pages: { page: number; label: string | null; start: number; end: number }[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string; load: () => Source }[] };
  ERRATA: [string, string][];
  JOINS: string[];
  sectionsOf: (source: Source) => { label: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 903;
const LABELS = [
  "Notice",
  "I. L’auteur au lecteur",
  "II. Le labour",
  "III. Le père Maurice",
  "IV. Germain le fin laboureur",
  "V. La Guillette",
  "VI. Petit-Pierre",
  "VII. Dans la lande",
  "VIII. Sous les grands chênes",
  "IX. La prière du soir",
  "X. Malgré le froid",
  "XI. À la belle étoile",
  "XII. La lionne du village",
  "XIII. Le maître",
  "XIV. La vieille",
  "XV. Le retour à la ferme",
  "XVI. La mère Maurice",
  "XVII. La petite Marie",
  "Appendice, I. Les noces de campagne",
  "Appendice, II. Les livrées",
  "Appendice, III. Le mariage",
  "Appendice, IV. Le chou",
];
/** Each section's first words (the passage that opens the section starts with them), in their own case. */
const OPENINGS = [
  "Quand j’ai commencé, par la Mare au Diable,", "A la sueur de ton visaige\nTu gagnerois ta pauvre vie,", "Je venais de regarder longtemps",
  "Germain, lui dit un jour son beau-père,", "Oui, j’ai quelqu’un en vue,", "Le père Maurice trouva chez lui", "La Grise était jeune, belle et vigoureuse.",
  "Ah çà, dit Germain,", "Eh bien, prenons patience, Germain,", "Petit-Pierre s’était soulevé", "La petite Marie ne parut pas",
  "Pour le coup, j’y renonce\u202F!", "Cependant, quand il eut réparé", "Lorsqu’ils atteignirent le village,", "Germain se retrouva bientôt",
  "Au bout d’un quart d’heure", "Un jour la mère Maurice,", "Enfin, le dimanche matin,", "Ici finit l’histoire du mariage de Germain,",
  "Quand tout ce monde fut réuni", "Aussitôt le chanvreur tira la cheville", "On remonta à cheval",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("La Mare au diable (la-mare-au-diable)", () => {
  it("is one book, La Mare au diable", () => {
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
      englishTitle: "The Devil's Pool",
      language: "fr",
      author: "George Sand",
      category: "novels",
      yearLabel: "1846",
    });
    expect(work.description).toBe(
      "Le laboureur Germain, veuf et père de trois enfants, part demander la main d'une riche veuve et s'égare une nuit près de la Mare au Diable avec la petite Marie, la pauvre bergère qu'il finira par épouser, roman champêtre suivi des Noces de campagne.",
    );
    // A text read from a public-domain scan asks for no credit; read by OCR and corrected, but not proofread as a whole,
    // so the reader is told a few words may be wrong.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBe("ocr");
    expect(work.books.map((b) => b.title)).toEqual([TITLE]);
  });

  it("has the Notice, the seventeen chapters and the four of the appendix, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
    const first = (section: number) => book.passages.find(([s]) => s === section)![2];
    OPENINGS.forEach((opening, i) => expect(first(i).startsWith(opening), opening).toBe(true));
  });

  it("opens on the Notice, signed, and closes on the refrains of the wedding", () => {
    expect(texts[0].startsWith("Quand j’ai commencé, par la Mare au Diable, une série de tableaux champêtres,")).toBe(true);
    expect(passageWith("GEORGE SAND.")).toContain("beaucoup mieux dans la nature.\nGEORGE SAND.\nNohant, 12 avril 1851.");
    expect(texts.at(-1)!.endsWith("qui redisaient d’une voix un peu enrouée les refrains joyeux de la veille.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the furniture: headings, numerals, running heads, the plate's lines and the note", () => {
    for (const gone of ["NOTICE", "L’AUTEUR AU LECTEUR", "LE LABOUR", "APPENDICE", "LES LIVRÉES", "LA MARE AU DIABLE", "Rodaux", "Quantin", "Chapitre XIV", "affronteux1", "C’est le chemin qui détourne"]) {
      expect(all, gone).not.toContain(gone);
    }
    // No figure but the Notice's date and the age, the francs and the days the text names.
    expect([...new Set(all.match(/\p{N}+/gu))].sort()).toEqual(["12", "1851"]);
    // The paragraphs a page break cut are whole again.
    expect(all).toContain("Il faut bien qu’elle entre en condition et qu’elle gagne quelque chose.");
    expect(all).toContain("Le petit Pierre avait tant ri et tant sauté la veille,");
  });

  it("sets the verse and the lines the print sets apart on lines of their own", () => {
    expect(passageWith("Tu gagnerois")).toContain("A la sueur de ton visaige\nTu gagnerois ta pauvre vie,\nAprès long travail et usaige,\nVoicy la mort qui te convie.");
    expect(passageWith("quatrain français")).toContain("C’est alors que le quatrain français\nA la sueur de ton visaige, etc.\net le O fortunatos... agricolas de Virgile");
    expect(passageWith("J’ons de beaux cadeaux")).toContain("Ouvrez la porte, ouvrez,\nMarie, ma mignonne,\nJ’ons de beaux cadeaux à vous présenter.\nHélas\u202F! ma mie, laissez-nous entrer.");
    expect(passageWith("Mon père est en chagrin")).toContain("Mon père est en chagrin, ma mère on grand’ tristesse.\nEt moi je suis fille de trop grand’ merci");
  });

  it("sets the exchange of the Livrées under its speakers' names", () => {
    expect(passageWith("pour l’amour de Dieu, ouvrez-moi")).toContain("LE FOSSOYEUR. Hélas\u202F! mes bonnes gens, mes chers paroissiens, pour l’amour de Dieu, ouvrez-moi la porte.");
    expect(all).toContain("LE CHANVREUR. Qui êtes-vous donc, et pourquoi prenez-vous la licence");
    expect(all).toContain("LE CHANVREUR. —\u00A0J’étais bien fatigué, voyez\u202F! J’étais bien fatigué.");
    expect(passageWith("le dialogue suivant")).toContain("le dialogue suivant\u00A0:\nLE FOSSOYEUR. Hélas\u202F!");
    expect(texts.filter((text) => /LE (?:FOSSOYEUR|CHANVREUR)\.$/.test(text))).toEqual([]);
  });

  it("keeps the print's readings, its slips among them", async () => {
    const { ERRATA, JOINS } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA.length).toBeGreaterThan(200);
    expect(JOINS).toHaveLength(13);
    for (const printed of ["A Dieu ne plaise", "O heureux l’homme des champs", "ils effrayent le mauvais riche", "tous ces pécheurs superbes", "je vas prendre ta place", "privations là dedans", "aller à pied. par ce temps frais", "Il y a Sylvain qui n’est pas trop commode", "avec une rude gaieté"]) {
      expect(all, printed).toContain(printed);
    }
    // The circumflexes Surya read as an acute or a grave, put back.
    for (const word of ["Un seul être", "la mort prête", "un têteau de chêne", "les rênes de la Grise", "qui nous gêne", "s’en mêlent", "fraîchement liés", "une femme encore fraîche", "piqûres"]) expect(all, word).toContain(word);
    for (const misread of ["étre", "chène", "rènes", "quando", "lubourcur", "Basticen", "futigué", "camp-payne", "long-temps", "quoi-qu’", "QUAND", "Ar bout", "I ci finit"]) {
      expect(all, misread).not.toMatch(new RegExp(`(?<!\\p{L})${misread}(?!\\p{L})`, "u"));
    }
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F'"„*=]|^\s|\s$| \n|\n |\s,|_|--|\[|\]|[\u0400-\u04FF\u0370-\u03FF]/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired, and none on an abbreviation", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
    expect(texts.filter((text) => /(?:^|[\s\u00A0])(?:M|MM|Mme|Mmes|Mlle|Mlles)\.?$/u.test(text.trim()))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async () => {
    const mod = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const read = mod.sectionsOf(mod.default.books[0].load());
    expect(read.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, { label, paragraphs }] of read.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.map((paragraph) => paragraph.text).join(" ")));
    }
  });
});
