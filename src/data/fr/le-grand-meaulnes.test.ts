// Le Grand Meaulnes, Alain-Fournier (scripts/works/fr/le-grand-meaulnes.mjs): checks the built book file directly
// (public/books/le-grand-meaulnes.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=le-grand-meaulnes --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "le-grand-meaulnes";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string } | symbol;
type Errata = [string, string, number][];
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (text: string) => [string, Paragraph[]][];
  restoreLigatures: (text: string, html: string, expected: number, id: string) => string;
  LABELS: string[];
  PARTS: { heading: string; chapters: [string, string][] }[];
  ERRATA: Errata;
  LAYOUT: Errata;
  UNREAD_SUITES: number;
};

/**
 * The Gutenberg file the module pins and its HTML, as the build caches them (the coverage checks are skipped without
 * them).
 */
const FILE = new URL("../../../.cache/gutenberg/5781.txt", import.meta.url);
const HTML = new URL("../../../.cache/web/fr/gutenberg/pg5781-images.html", import.meta.url);
const HAVE = existsSync(FILE) && existsSync(HTML);
/** Passages as cut, before any review. */
const AS_CUT = 1635;
const NUMBERS = ["premier", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII"];
/** The chapters' titles, as the sections cite them. */
const TITLES = [
  ["Le Pensionnaire", "Après quatre heures...", "«\u202FJe fréquentais la boutique d'un vannier\u202F»", "L'Évasion", "La Voiture qui revient", "On frappe au carreau", "Le Gilet de soie", "L'Aventure", "Une Halte", "La Bergerie", "Le Domaine mystérieux", "La Chambre de Wellington", "La Fête étrange", "La Fête étrange (suite)", "La Rencontre", "Frantz de Galais", "La Fête étrange (fin)"],
  ["Le grand Jeu", "Nous tombons dans une embuscade", "Le Bohémien à l'école", "Où il est question du Domaine mystérieux", "L'Homme aux espadrilles", "Une Dispute dans la coulisse", "Le Bohémien enlève son bandeau", "Les Gendarmes\u202F!", "A la recherche du sentier perdu", "La Lessive", "Je trahis...", "Les trois lettres de Meaulnes"],
  ["La Baignade", "Chez Florentin", "Une Apparition", "La grande Nouvelle", "La Partie de Plaisir", "La Partie de Plaisir (fin)", "Le Jour des Noces", "L'Appel de Frantz", "Les Gens heureux", "La «\u202FMaison de Frantz\u202F»", "Conversation sous la Pluie", "Le Fardeau", "Le Cahier de Devoirs mensuels", "Le Secret", "Le Secret (suite)", "Le Secret (fin)"],
];
const PART_LABELS = ["Première partie", "Deuxième partie", "Troisième partie"];
/** The sections: the dedication, the chapters of the three parts, the epilogue. */
const LABELS = ["Dédicace", ...TITLES.flatMap((titles, p) => titles.map((title, c) => `${PART_LABELS[p]}, chapitre ${NUMBERS[c]}. ${title}`)), "Épilogue"];
/** The one passage as cut that ends on no sentence: the dedication. */
const DEDICATION = "A ma sœur Isabelle";
/**
 * The one passage holding a guillemet de suite before an ellipsis, which the corpus reads as a closing mark (see the
 * module): no « is set before it, and grouping closes the speech it carries on where the passage cuts it.
 */
const WELLINGTON =
  "T'en mettrais aussi bien des rouges... Tu ne t'y connais pas plus que moi\u202F! Un silence. »\u202F... Wellington, c'était un Américain\u202F? Eh bien, c'est-il une couleur américaine, le vert\u202F? Toi, le comédien qui as voyagé, tu devrais savoir ça.\u202F»";
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** The transcription as the module reads it, its œ restored from the HTML. */
const transcription = async (module: Module) => {
  const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
  return module.restoreLigatures(stripGutenbergBoilerplate(readFileSync(FILE, "utf8")), readFileSync(HTML, "utf8"), 77, ID);
};

describe("Le Grand Meaulnes (le-grand-meaulnes)", () => {
  it("is one book, the novel with its dedication", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Le Grand Meaulnes"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Le Grand Meaulnes",
      englishTitle: "The Lost Estate (The Wanderer)",
      language: "fr",
      author: "Alain-Fournier",
      category: "novels",
      yearLabel: "1913",
    });
    expect(work.description).toMatch(/^Pensionnaire au cours de M\. Seurel à Sainte-Agathe, Augustin Meaulnes/);
    // A Gutenberg text asks for no credit. The transcription was never proofread against its printing (measured
    // against a later printing's scans, see the module), so it carries the caution.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBe("unproofread");
  });

  it("has the dedication, the forty-five chapters and the epilogue, in order", async () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    expect((await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).LABELS).toEqual(LABELS);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the dedication and closes on Meaulnes leaving with his daughter, without the publisher's matter or the table", () => {
    expect(texts[0]).toBe(DEDICATION);
    expect(texts[1].startsWith("Il arriva chez nous un dimanche de novembre 189... Je continue à dire «\u202Fchez nous\u202F»")).toBe(true);
    expect(texts.at(-1)!.endsWith("Et déjà je l'imaginais, la nuit, enveloppant sa fille dans un manteau, et partant avec elle pour de nouvelles aventures.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Tous droits de reproduction", "Exemplaire tiré", "Copyright", "TABLE DES MATIÈRES", "IMPRIMERIE CHAIX", "EN VENTE", "COLLINE INSPIRÉE", "Gutenberg", "FIN"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("puts the transcription's slips right", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(106);
    for (const read of ["des lieues de brouillard", "un bruit calme de", "Elle s'est retournée", "une chemise de nuit", "où s'ouvraient quatre portes", "Ils ne dirent rien ni", "des chevreaux.", "avec préciosité les autres", "Souvent je causai", "les plus pures douleurs d'amour", "et tout sera fini", "le hisser du dehors"]) {
      expect(all, read).toContain(read);
    }
    // What a later printing reads otherwise, where the others give the transcription's reading, stays.
    for (const kept of ["mon oncle Firmin", "mademoiselle de Galais", "Rien de bougea", "par où commencer"]) expect(all, kept).toContain(kept);
  });

  it("keeps the letters, the songs and the lines set apart, and the print's quotations, its slips mended", () => {
    expect(passageWith("Mon cher François")).toMatch(/^«\u202FMon cher François,\n»\u202FAujourd'hui, dès mon arrivée à Paris/);
    expect(passageWith("A. M.")).toMatch(/\nA\. M\.\u202F»\nEt ce fut un nouvel hiver/);
    expect(passageWith("Ci-gît le chevalier Galois")).toContain(":\nCi-gît le chevalier Galois\nFidèle à son Dieu, à son Roi, à sa Belle.");
    expect(passageWith("de tant de mal, de tant de bien")).toContain("poussière\nde tant de mal, de tant de bien,\nje puis raconter son étrange aventure.");
    expect(passageWith("Je prends le bras de Moinel").startsWith("»\u202FJe prends le bras de Moinel")).toBe(true);
    expect(all).toContain("—\u00A0«\u202FJe n'en sais rien\u202F», répondit Meaulnes");
    expect(all).toContain("Frantz et Valentine mariés.\u202F»");
    expect(texts.filter((text) => text === WELLINGTON)).toHaveLength(1);
  });

  it("starts a passage at each scene break, the rows of asterisks and of dots", () => {
    for (const opening of ["Nous étions pourtant depuis dix ans dans ce pays lorsque Meaulnes", "A une heure et demie de l'après-midi, sur la route de Vierzon", "Est-ce que je raconte mal cette histoire\u202F?", "Et pourtant, à la tombée de la nuit, nous voici encore"]) {
      expect(passageWith(opening).startsWith(opening), opening).toBe(true);
    }
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]{}\u2060-\u2064\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["Augustin Meaulnes", "Yvonne de Galais", "Frantz", "Sainte-Agathe", "les Sablonnières", "Valentine", "Mouchebœuf", "cœur", "moelles"]) {
      expect(all, kept).toContain(kept);
    }
    // The ligature the transcription writes "oe" is œ, from the ebook's HTML.
    expect(all).not.toMatch(/(?:coeur|soeur|oeil|boeuf|choeur|moeurs|oeuf)/);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but the dedication, with French spacing and its quotation marks paired", async () => {
    const { UNREAD_SUITES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    // The guillemet de suite before an ellipsis ("» ... Wellington") is read as one, by grouping and the corpus rules.
    expect(texts.filter((text) => /(?:^| )»\u202F[.…]/.test(text))).toEqual(Array(UNREAD_SUITES).fill(WELLINGTON));
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
    // No passage opens on an empty quotation (« »): a guillemet de suite takes no « before it.
    expect(all).not.toMatch(/«[\s\u202F]*»/);
    for (const text of texts) {
      if (text !== DEDICATION) expect(endsComplete(text.trim(), "fr"), text).toBe(true);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!HAVE)("keeps every letter of the novel, in order", async () => {
    const module = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const raw = await transcription(module);
    // Against the file itself, its slips put right: from the dedication to "FIN", less the headings.
    let body = [...module.ERRATA, ...module.LAYOUT].reduce((text, [printed, read]) => text.replace(printed, read), raw.replace(/\r\n?/g, "\n"));
    body = body.slice(body.indexOf("_A ma sœur Isabelle_"), body.indexOf("\nFIN\n"));
    const headings = new Set(["LE GRAND MEAULNES", "ÉPILOGUE", ...module.PARTS.flatMap(({ heading, chapters }) => [heading, ...chapters.map(([printed]) => printed)])]);
    body = body
      .split("\n")
      .filter((line) => !headings.has(line) && !/^CHAPITRE (?:PREMIER|[IVX]+)$/.test(line))
      .join("\n");
    expect(wordsOf(all)).toBe(wordsOf(body));
    const sections = module.sectionsOf(raw);
    expect(sections.map(([label]) => label)).toEqual(LABELS);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const text = paragraphs.map((paragraph) => (typeof paragraph === "symbol" ? "" : paragraph.text)).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(text));
    }
  });

  it.skipIf(!HAVE)("ends a passage at each scene break, which no review's merge crosses", async () => {
    // The module marks the passage after a break (`breakBefore`), so that neither review joins it to the one before.
    const module = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const sections = module.sectionsOf(await transcription(module));
    let breaks = 0;
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const ends = new Set<number>();
      let at = 0;
      for (const [section, , text] of book.passages) if (section === s) ends.add((at += wordsOf(text).length));
      let scene = 0;
      for (const [i, paragraph] of paragraphs.entries()) {
        if (typeof paragraph !== "symbol") scene += wordsOf(paragraph.text).length;
        else {
          expect(ends.has(scene), `${label}: a passage runs across the scene break before paragraph ${i + 1}`).toBe(true);
          breaks++;
        }
      }
    }
    expect(breaks).toBe(67);
  });
});
