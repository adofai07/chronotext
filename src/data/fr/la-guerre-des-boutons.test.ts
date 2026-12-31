// La Guerre des boutons, Louis Pergaud (scripts/works/fr/la-guerre-des-boutons.mjs): checks the built book file
// directly (public/books/la-guerre-des-boutons.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-guerre-des-boutons --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "la-guerre-des-boutons";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (text: string) => [string, Paragraph[]][];
  LABELS: string[];
  BOOKS: { heading: string[]; chapters: [string, string][] }[];
  ERRATA: [string, string, number][];
  LAYOUT: [string, string, number][];
};

/** The Gutenberg file the module pins, as the build caches it (the coverage checks are skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/56646.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1762;
const ROMAN = ["premier", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const TITLES = [
  ["La Déclaration de guerre", "Tension diplomatique", "Une grande journée", "Premiers revers", "Les Conséquences d'un désastre", "Plan de campagne", "Nouvelles batailles", "Justes représailles"],
  ["Le Trésor de guerre", "Faulte d'argent, c'est doleur non pareille", "La Comptabilité de Tintin", "Le Retour des victoires", "Au poteau d'exécution", "Cruelle énigme", "Les Malheurs d'un trésorier", "Autres combinaisons"],
  ["La Construction de la cabane", "Les Grands Jours de Longeverne", "Le Festin dans la forêt", "Récits des temps héroïques", "Querelles intestines", "L'Honneur et la culotte de Tintin", "Le Trésor pillé", "Le Traître châtié", "Tragiques rentrées", "Dernières paroles"],
];
/** The sections: the epigraph of the title page, the dedication, the preface, then the chapters of the three books. */
const LABELS = [
  "Épigraphe",
  "Dédicace",
  "Préface",
  ...TITLES.flatMap((titles, b) => titles.map((title, c) => `Livre ${["I", "II", "III"][b]}, chapitre ${ROMAN[c]}. ${title}`)),
];
/** The passages as cut that end on no sentence: the epigraph's reference and the dedication, lines of their own. */
const UNENDED = ["Cy n'entrez pas, hypocrites, bigotz,\nVieulx matagots, marmiteux borsouflez....\nFRANÇOIS RABELAIS", "A MON AMI\nEDMOND ROCHER"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("La Guerre des boutons (la-guerre-des-boutons)", () => {
  it("is one book, the novel with Pergaud's preface", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["La Guerre des boutons"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "La Guerre des boutons",
      englishTitle: "War of the Buttons",
      language: "fr",
      author: "Louis Pergaud",
      category: "novels",
      yearLabel: "1912",
    });
    expect(work.description).toMatch(/^Les garçons de Longeverne et ceux de Velrans/);
    // A Gutenberg text asks for no credit.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the epigraph, the dedication, the preface and the twenty-six chapters, in order", async () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    expect((await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).LABELS).toEqual(LABELS);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the epigraph and closes on La Crique's last words, without the publisher's matter, the table or the footnotes", () => {
    expect(texts[0]).toBe(UNENDED[0]);
    expect(texts[1]).toBe(UNENDED[1]);
    expect(texts[2].startsWith("Tel qui s'esjouit à lire Rabelais")).toBe(true);
    expect(texts.at(-1)!.endsWith("—\u00A0Dire que, quand nous serons grands, nous serons peut-être aussi bêtes qu'eux\u202F!")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Au lecteur", "DU MÊME AUTEUR", "MERCVRE", "Hollande Van Gelder", "TABLE", "ACHEVÉ D'IMPRIMER", "Ceci par anticipation", "Cotainer signifie", "Gutenberg", "FIN"]) {
      expect(all, left).not.toContain(left);
    }
    // The footnotes' calls are gone, and so are their glosses ("Quinze.").
    expect(all).toContain("ils étaient au moins tienze et");
    expect(all).not.toMatch(/\[\d+\]/);
  });

  it("keeps the chapters' epigraphs, the songs, Tintin's budget and accounts, and the farmer's note on lines of their own", () => {
    expect(passageWith("Quant à la guerre").startsWith("Quant à la guerre.... il est plaisant à considérer par combien vaines occasions elle est agitée et par combien légières occasions éteinte\u00A0: toute l'Asie se perdit et se consomma en guerre pour le maquerelage de Paris.\nMONTAIGNE (Livre second, ch. XII).")).toBe(true);
    expect(passageWith("Velri\n")).toMatch(/\nVelri\nPourri\nTraîne la Murie\nA vau les vies\.\nOuhe/);
    expect(passageWith("Au jardin de mon père")).toContain("Au jardin de mon père\nLes lauriers sont fleuris (bis)\nTous les oiseaux du monde\n");
    expect(passageWith("Au jardin de mon père")).toContain("Qu'il fait bon dormir\u202F!\n\nTous les oiseaux du monde\nViennent faire leur nid, (bis)");
    expect(passageWith("BUDGET DE L'ARMÉE")).toContain("BUDGET DE L'ARMÉE DE LONGEVERNE\nBoutons de chemises 1 sou\n");
    expect(passageWith("Une vieille jarretière")).toContain("REÇU DE GUERREUILLAS\u00A0:\nUne vieille jarretière de sa mère pour en faire une paire de rechange.\nTrois boutons de chemise.");
    expect(passageWith("Mocieu le maître")).toContain("«\u202FMocieu le maître,\n»\u202FJe vous envoi sé deux mots");
    expect(passageWith("?\nSi j'ai choisi ce titre").startsWith("?\nSi j'ai choisi ce titre emprunté")).toBe(true);
  });

  it("reads the print where the transcription departs from it, and keeps its corrections of the print's misprints", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(12);
    for (const read of ["ils sont si rapias", "calottins\u202F!", "Tâche de les caler", "la bossue d'Orlans", "Ouaie\u202F! ouais\u202F!", "au jour d'aujord'hui", "des propre-à-rien", "quands ils n'ont", "Qu'est-ce que je veux dire", "aient fait ça tout seul\u202F;", "sitôt qu'ils", "le bois qu'est-ce qu'ils voient"]) {
      expect(all, read).toContain(read);
    }
    for (const kept of ["leurs pères et grands-pères", "qui jabote", "l'odeur propitiatoire", "monter le coup", "Qu'est-ce que vous vous voulez", "Il n'eurent pas"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("starts a passage at each scene break, the star and the two rows of dots", () => {
    for (const opening of ["Le père de Lebrac tenait d'autant plus", "—\u00A0Vous n'avez pas vu mon frère\u202F?", "C'était un soir gris et sombre."]) {
      expect(passageWith(opening).startsWith(opening), opening).toBe(true);
    }
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      // Square brackets only for Pergaud's own "[Psalmo... nescio quo]", asterisks never.
      expect(text.replace("[Psalmo... nescio quo]", ""), text).not.toMatch(/[_*[\]{}\u2060-\u2064\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F★]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["Lebrac", "Camus", "La Crique", "Tintin", "l'Aztec des Gués", "Longeverne", "Velrans", "[Psalmo... nescio quo]", "cœur", "Væ victis"]) {
      expect(all, kept).toContain(kept);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but the epigraph and the dedication, with French spacing and its quotation marks paired", () => {
    for (const text of texts) {
      if (!UNENDED.includes(text)) expect(endsComplete(text.trim(), "fr"), text).toBe(true);
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the novel, in order", async () => {
    const { sectionsOf, BOOKS, ERRATA, LAYOUT } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const raw = stripGutenbergBoilerplate(readFileSync(FILE, "utf8"));
    // Against the file itself, with the print's readings and layout (the "bis" of a song's brace after its pair): from
    // the epigraph to "FIN", less the rest of the title page,
    // the preface's heading, the books' and chapters' headings, and the footnotes with their calls.
    let body = [...ERRATA, ...LAYOUT].reduce((text, [printed, read]) => text.replace(printed, read), raw.replace(/\r\n?/g, "\n"));
    body = body.slice(body.indexOf("Cy n'entrez pas"), body.indexOf("\nFIN\n"));
    body = body.slice(0, body.indexOf("\n  PARIS\n")) + body.slice(body.indexOf("\nA MON AMI\n"));
    body = body.replace(/\n\n {2}\[\d+\] [^\n]*(?:\n[^\n]+)*/g, "").replace(/\[\d+\]/g, "");
    const headings = new Set(["_PREFACE_", ...BOOKS.flatMap(({ heading, chapters }) => [...heading, ...chapters.map(([printed]) => printed)])]);
    body = body
      .split("\n")
      .filter((line) => !headings.has(line) && !/^CHAPITRE (?:PREMIER|[IVX]+)$/.test(line))
      .join("\n");
    expect(wordsOf(all)).toBe(wordsOf(body));
    const sections = sectionsOf(raw);
    expect(sections.map(([label]) => label)).toEqual(LABELS);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const text = paragraphs.map((paragraph) => (typeof paragraph === "symbol" ? "" : paragraph.text)).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(text));
    }
  });

  it.skipIf(!existsSync(FILE))("ends a passage at each scene break, which no review's merge crosses", async () => {
    // The module marks the passage after a break (`breakBefore`), so that neither review joins it to the one before.
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const sections = sectionsOf(stripGutenbergBoilerplate(readFileSync(FILE, "utf8")));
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
    expect(breaks).toBe(3);
  });
});
