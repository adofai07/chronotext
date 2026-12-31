// Notre-Dame de Paris, Victor Hugo (scripts/works/fr/notre-dame-de-paris.mjs): checks the built book file directly
// (public/books/notre-dame-de-paris.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=notre-dame-de-paris --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space (or the line
// break before a line set apart), up to 683 characters; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/notre-dame-de-paris.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (volumes: string[]) => [string, ({ text: string; before: string } | symbol)[]][];
};

/** The Gutenberg files as the build caches them (the coverage check is skipped without them). */
const SOURCES = [70891, 71445].map((id) => new URL(`../../../.cache/gutenberg/${id}.txt`, import.meta.url));
/** Passages as cut, before any review. */
const AS_CUT = 4417;
/** The chapters of each book. */
const CHAPTERS = [6, 7, 2, 6, 2, 5, 8, 6, 6, 7, 4];
const ORDINALS = ["premier", "deuxième", "troisième", "quatrième", "cinquième", "sixième", "septième", "huitième", "neuvième", "dixième", "onzième"];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
const LABELS = [
  "Préface",
  "Note ajoutée à l'édition définitive (1832)",
  ...CHAPTERS.flatMap((n, b) => ROMAN.slice(0, n).map((roman) => `Livre ${ORDINALS[b]}, chapitre ${roman}`)),
];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST =
  "Il y a quelques années qu'en visitant, ou, pour mieux dire, en furetant Notre-Dame, l'auteur de ce livre trouva, dans un recoin obscur de l'une des tours, ce mot gravé à la main sur le mur\u00A0:\nἈΝΆΓΚΗ.";
const LAST = "Quand on voulut le détacher du squelette qu'il embrassait, il tomba en poussière.";
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Notre-Dame de Paris (notre-dame-de-paris)", () => {
  it("is one book, Notre-Dame de Paris", () => {
    expect(book.id).toBe("notre-dame-de-paris");
    expect(book.books).toEqual(["Notre-Dame de Paris"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/fr/notre-dame-de-paris.mjs")).default;
    expect(work).toMatchObject({
      id: "notre-dame-de-paris",
      title: "Notre-Dame de Paris",
      englishTitle: "The Hunchback of Notre-Dame",
      language: "fr",
      author: "Victor Hugo",
      category: "novels",
      yearLabel: "1831",
    });
    expect(work.description).toBe(
      "Du jour des Rois de 1482 au gibet de Montfaucon, la Esmeralda entre Claude Frollo, Phœbus et Quasimodo, le sonneur bossu de Notre-Dame.",
    );
    // A Gutenberg text asks for no credit, the text needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Notre-Dame de Paris"]);
  });

  it("has the preface, the 1832 note and the fifty-nine chapters of the eleven books, in order", () => {
    expect(LABELS).toHaveLength(61);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
    // The three chapters first printed in 1832 are there.
    expect(passageWith("Toutes sortes de gens vont après les poëtes,")).toContain("\nComme après les hiboux vont criant les fauvettes.");
    expect(all).toContain("Ceci tuera cela. Le livre tuera l'édifice.");
    expect(book.sections[book.passages.find(([, , text]) => text.includes("Ceci tuera cela. Le livre tuera l'édifice."))![0]][1]).toBe("Livre cinquième, chapitre II");
  });

  it("opens on the word carved in the tower and closes on the two skeletons", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The word in Greek capitals throughout, as the print sets it.
    expect(count(all, /ἈΝΆΓΚΗ/g)).toBe(3);
    expect(all).not.toMatch(/'Α|ΑNA|ΓKH|ΚH/);
  });

  it("leaves out the transcriber's note, the title pages, the illustrations, the tables, the footnotes and the editors' notes", () => {
    for (const gone of [
      "Au lecteur",
      "Cette version numérisée",
      "ŒUVRES COMPLÈTES",
      "HETZEL-QUANTIN",
      "Illustration",
      "Finden",
      "Rouargue",
      "TABLE",
      "Imp. de l'Édition",
      // Hugo's footnotes: "gothique", the Histoire gallicane, the Tuileries (with its date and note), the comet.
      "dans le sens où on l'emploie généralement",
      "Histoire gallicane",
      "Nous avons vu avec une douleur mêlée d'indignation",
      "Note de la cinquième édition",
      "Facies non omnibus una",
      "Hugo II de Bisuncio",
      "contre laquelle le pape Calixte",
      "Comptes du domaine",
      // The editors' NOTES on the manuscript.
      "Sur la page du titre",
      "Les mots vingt-cinq juillet 1830 ont été biffés",
      "LE PHILOSOPHE MARIÉ",
    ]) {
      expect(all, gone).not.toContain(gone);
    }
    // The anchors go with the notes.
    expect(all).toContain("le Paris de Catherine de Médicis, aux Tuileries, le Paris de Henri II");
    expect(all).toContain("hauteur et structure\u202F».");
  });

  it("keeps the verse, the inscriptions and the dates on lines of their own", () => {
    expect(passageWith("Mon père est oiseau,")).toContain(
      "Elle se mit à chanter sur un vieil air\u00A0:\nMon père est oiseau,\nMa mère est oiselle,\nJe passe l'eau sans nacelle,\nJe passe l'eau sans bateau,\nMa mère est oiselle.\nMon père est oiseau.",
    );
    expect(passageWith("Une hart")).toMatch(/\nUne hart\nPour le pendard\u202F!\nUn fagot\nPour le magot\u202F!$/);
    expect(passageWith("Onc ne vis dans les bois")).toContain("ce vers mirifique\u00A0:\nOnc ne vis dans les bois bête plus triomphante\u202F!");
    // The prose after a line set apart starts a line again, in a passage or where a merge joins it to the one before.
    expect(all).toMatch(/plus triomphante\u202F!(?:\n| )la porte de l'estrade réservée/);
    expect(passageWith("TU, ORA.")).toContain("deux mots\u00A0:\nTU, ORA.");
    expect(all).toMatch(/\nTU, ORA\.(?:\n| )Ce qui fait que le peuple/);
    expect(passageWith("Février 1831.")).toMatch(/C'est sur ce mot qu'on a fait ce livre\.\nFévrier 1831\.$/);
    expect(passageWith("Paris, 20 octobre 1832.")).toMatch(/\nParis, 20 octobre 1832\.$/);
    // A line breaks only where the print sets a line apart: next to every break, one of the two lines is short, or is
    // one of the accounts read out to Louis XI, each a paragraph on a line of its own (no paragraph of prose is broken),
    // the first opening the quotation, the others carrying it on with the guillemet de suite.
    const account = (line: string) => /^(?:—\u00A0)?[«»]\u202F/.test(line);
    for (const text of texts) {
      const lines = text.split("\n");
      lines.slice(1).forEach((line, i) => expect(line.length < 60 || lines[i].length < 60 || account(line) || account(lines[i]), line).toBe(true));
    }
    expect(passageWith("A Adam Tenon")).toContain(
      "lire à haute voix\u00A0:\n—\u00A0«\u202F... A Adam Tenon, commis à la garde des sceaux de la prévôté de Paris, pour l'argent,",
    );
    expect(passageWith("PHŒBUS\n")).toContain("formaient ce mot\u00A0:\nPHŒBUS\n—\u00A0C'est la chèvre qui a écrit cela\u202F? demanda-t-elle");
  });

  it("parts the crowd's remarks at the amende honorable where the print's rows of dots do, and keeps no row", () => {
    expect(all).not.toMatch(/\. \. \./);
    expect(texts.some((text) => text.endsWith("—\u00A0J'irai après."))).toBe(true);
    expect(texts.some((text) => text.startsWith("—\u00A0Dites donc, la Boucanbry\u202F? est-il vrai qu'elle ait refusé un confesseur\u202F?"))).toBe(true);
    // The psalm the archdeacon sings, each verse after the first opening with « again as printed: the quotation runs on,
    // carried on with the guillemet de suite, as French sets it now.
    expect(passageWith("De ventre inferi clamavi")).toContain("«\u202FDe ventre inferi clamavi, et exaudisti vocem meam, »\u202FEt projecisti me in profundum in corde maris, et flumen circumdedit me.\u202F»");
    expect(texts.filter((text) => /\u202F» «\u202F/.test(text))).toEqual([]);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n |_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, as French ends one, but where a long one is cut, with its guillemets paired", () => {
    // Six sentences longer than a card are cut at a comma where no ; or : will do.
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    const ends = [
      "ses statues, ses piliers,",
      "de la société féodale,",
      "sur ses fines colonnettes,",
      "ce dortoir monumental,",
      "est la clef de voûte,",
      "ce souffle, cette voix,",
    ];
    expect(cut).toHaveLength(ends.length);
    cut.forEach((text, i) => expect(text.endsWith(ends[i]), text.slice(-40)).toBe(true));
    // The two verses of the psalm the priests chant that carry it on with a guillemet de suite before the dots of words
    // left out ("» ... Salvum me fac") read as paired: the corpus rules know a guillemet de suite before the dots too.
    // The reviews join the first to the verse before it: its guillemet de suite then follows the space that joins them.
    expect(texts.filter((text) => /(?:^| )»\u202F\.\.\. (?:Salvum|Infixus)/.test(text))).toHaveLength(2);
    expect(texts.filter((text) => quotesUnpaired(text, "fr") || count(text, /“/g) !== count(text, /”/g))).toEqual([]);
  });

  it.skipIf(!SOURCES.every((source) => existsSync(source)))("keeps every letter of the novel, in order", async () => {
    const { sectionsOf } = await load<Module>("../../../scripts/works/fr/notre-dame-de-paris.mjs");
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const sections = sectionsOf(SOURCES.map((source) => stripGutenbergBoilerplate(readFileSync(source, "utf8"))));
    expect(sections.map(([label]) => label)).toEqual(LABELS);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const text = paragraphs.flatMap((p) => (typeof p === "symbol" ? [] : [p.text])).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(text));
    }
  });

  it.skipIf(!SOURCES.every((source) => existsSync(source)))("ends a passage at each scene break, which no review's merge crosses", async () => {
    // The module marks the passage after a break (`breakBefore`), so that neither review joins it to the one before.
    const { sectionsOf } = await load<Module>("../../../scripts/works/fr/notre-dame-de-paris.mjs");
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const sections = sectionsOf(SOURCES.map((source) => stripGutenbergBoilerplate(readFileSync(source, "utf8"))));
    let breaks = 0;
    for (const [s, [label, paragraphs]] of sections.entries()) {
      // Where each passage of the section ends and each scene before a break ends, counted in letters from its start.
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
    expect(breaks).toBe(4);
  });
});
