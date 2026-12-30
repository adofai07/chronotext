// Salammbô, Gustave Flaubert (scripts/works/fr/salammbo.mjs): checks the built book file directly
// (public/books/salammbo.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=salammbo --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them; the
// checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "salammbo";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  sectionsOf: (text: string) => [string, Paragraph[]][];
  CHAPTERS: [string, string][];
};

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/48881.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 2584;
/** The novel's first passage and its last, as cut. */
const FIRST = "C'était à Mégara, faubourg de Carthage, dans les jardins d'Hamilcar.";
const LAST = "Ainsi mourut la fille d'Hamilcar pour avoir touché au manteau de Tanit.";
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"];
const TITLES = ["Le Festin", "A Sicca", "Salammbô", "Sous les murs de Carthage", "Tanit", "Hannon", "Hamilcar Barca", "La Bataille du Macar", "En campagne", "Le Serpent", "Sous la tente", "L'Aqueduc", "Moloch", "Le Défilé de la Hache", "Matho"];
/** The sections: the fifteen chapters, by number and title. */
const LABELS = TITLES.map((title, i) => `Chapitre ${ROMAN[i]}. ${title}`);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Salammbô (salammbo)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Salammbô"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Salammbô",
      englishTitle: "Salammbô",
      language: "fr",
      author: "Gustave Flaubert",
      category: "novels",
      yearLabel: "1862",
    });
    expect(work.description).toBe(
      "Après la première guerre punique, les mercenaires que Carthage ne paie pas se soulèvent, et le Libyen Matho, épris de Salammbô, fille d'Hamilcar, lui vole le voile sacré de Tanit.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the fifteen chapters, in order, under the titles the print sets over them", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on Hamilcar's gardens and closes on Salammbô's death, without the glossary, the appendix or the notes", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)).toBe(LAST);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["GLOSSAIRE", "APPENDICE", "Sainte-Beuve", "Frœhner", "QUANTIN", "Il nous a semblé utile", "Liste des modifications", "Au lecteur", "TABLE", "FIN."]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("starts a passage at each scene the print sets apart inside a chapter", () => {
    for (const opening of ["Trois heures après, il était encore enfoncé", "Dès le lendemain, une sorte de langueur envahit l'armée.", "Le lendemain, à la même heure, le dernier des hommes"]) {
      expect(passageWith(opening).startsWith(opening), opening).toBe(true);
    }
  });

  it("carries an exchange or a speech on with the guillemet de suite, and mends the print's slips in its quotation marks", () => {
    expect(passageWith("Les tiennes")).toMatch(/^»\u202FLes tiennes\u202F! car chez nous, dit le Gaulois, lorsqu'une femme fait boire un soldat, c'est qu'elle lui offre sa couche\.\u202F» Il n'avait pas fini/);
    expect(passageWith("pour vous égorger tous")).toContain("ils vont accourir pour vous égorger tous.\u202F»");
    expect(passageWith("éclatant de rire")).toContain("éclatant de rire\u00A0: «\u202F—\u00A0Ah\u202F! ah\u202F! mes braves");
    expect(all).toContain("fit dédaigneusement le suffète.\u202F»");
    expect(passageWith("Va-t-en")).toContain("«\u202F—\u00A0Va-t-en\u202F!\u202F» cria-t-il\u202F; le maître des esclaves s'enfuit.");
    expect(passageWith("Comme je restais devant lui")).toContain("—\u00A0Comme je restais devant lui, il m'a demandé ce que j'attendais\u202F; j'ai répondu\u00A0: «\u202F—\u00A0Qu'on me tue\u202F!\u202F» Alors il a repris\u00A0: «\u202F—\u00A0Non\u202F! va-t'en\u202F! ce sera pour demain, avec les autres.\u202F»");
    expect(all).not.toMatch(/«\u202F-[^-]/);
    // Schahabarim's account goes on in a second paragraph, which the print does not reopen.
    expect(passageWith("Puis la Matière se condensa.").startsWith("Puis la Matière se condensa.")).toBe(true);
    // The transcription's slip, as the print reads.
    expect(all).toContain("pour tâcher d'atteindre Eziongaber");
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]\u2060-\u2064\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["Mâtho", "Spendius", "Narr'Havas", "zaïmph", "Schahabarim", "Hamilcar", "cœur"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with French spacing and its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "fr"), text).toBe(true);
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the novel, in order", async () => {
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const raw = stripGutenbergBoilerplate(readFileSync(FILE, "utf8"));
    // Against the file itself: from chapter I to the "FIN." that closes the novel, less the headings, with the one
    // slip of the transcription that changes a letter put right.
    const start = raw.indexOf("I\n\nLE FESTIN");
    const body = raw.slice(start, raw.indexOf("\nFIN.\n", start)).replace("pour tacher d'atteindre", "pour tâcher d'atteindre");
    const headings = new RegExp(`^(?:[IVX]+|${["LE FESTIN", "A SICCA", "SALAMMBÔ", "SOUS LES MURS DE CARTHAGE\\.", "TANIT", "HANNON", "HAMILCAR BARCA", "LA BATAILLE DU MACAR", "EN CAMPAGNE", "LE SERPENT", "SOUS LA TENTE", "L'AQUEDUC", "MOLOCH", "LE DÉFILÉ DE LA HACHE", "MATHO"].join("|")})$`, "gm");
    expect(wordsOf(all)).toBe(wordsOf(body.replace(headings, "")));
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
    expect(breaks).toBe(13);
  });
});
