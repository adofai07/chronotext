// L'Île des esclaves, Marivaux (scripts/works/fr/l-ile-des-esclaves.mjs): checks the built book file directly
// (public/books/l-ile-des-esclaves.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=l-ile-des-esclaves --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene; the checks hold before and
// after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "l-ile-des-esclaves";
const TITLE = "L'Île des esclaves";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [number, number | null][];
  PAGE_370: string;
  SPEAKERS: string[];
};

/** Passages as cut, before any review: fewer than 250, a short work of eleven scenes. */
const AS_CUT = 186;
const LABELS = Array.from({ length: 11 }, (_, i) => `Scène ${i + 1}`);
/** The speakers, in capitals, as the print heads them. */
const SPEAKERS = ["IPHICRATE", "ARLEQUIN", "EUPHROSINE", "CLÉANTHIS", "TRIVELIN"];
const SPEAKER_LABEL = new RegExp(`(^|\\n)(?:${SPEAKERS.join("|")})\\. `, "g");
/** Letters and figures only, in lower case: what "every word in order" compares. */
const letters = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A pinned revision's wikitext as the build caches it, or null. */
const cached = (revid: number) => {
  const file = new URL(`../../../.cache/web/fr/ws/rev-${revid}.json`, import.meta.url);
  if (!existsSync(file)) return null;
  return JSON.parse(readFileSync(file, "utf8")).query.pages[0].revisions[0].slots.main.content as string;
};

/**
 * The words of the play's speeches as the scan pages' wikitext has them, read without the module's reader: the pages
 * joined without their headers, then without every centred line (the title lines, the list of characters, the scene
 * headings, the names of those on stage, the speakers' headings with their directions, the closing line), the
 * directions set apart, the rules and the directions in parentheses inside the speeches.
 */
function sourceLetters(pages: string[]) {
  const wiki = pages
    .map((page) => page.replace(/<noinclude>[\s\S]*?<\/noinclude>/g, "").trim())
    .join("\n")
    .split("\n")
    .filter((line) => !/^\{\{(?:c|g|d|taille|Séparateur|Interligne)\|/.test(line.trim()))
    .join("\n")
    .replace(/\(''[^']*''\)|''\([^)]*\)''/g, " ")
    .replace(/<\/?poem>|\{\{em\|\d+\}\}/g, " ");
  expect(wiki).not.toMatch(/\{\{|''/);
  return letters(wiki);
}

describe("L'Île des esclaves (l-ile-des-esclaves)", () => {
  it("is one book, L'Île des esclaves, a short work", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual([TITLE]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule); a short work keeps 100 as cut.
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
    expect(AS_CUT).toBeGreaterThanOrEqual(100);
    expect(AS_CUT).toBeLessThanOrEqual(250);
  });

  it("has French metadata, the unproofread caution, and the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: TITLE,
      englishTitle: "The Island of Slaves",
      language: "fr",
      author: "Marivaux",
      category: "plays-epics",
      format: "play",
      yearLabel: "1725",
      joiner: "\n",
      caution: "unproofread",
    });
    expect(work.description).toBe(
      "Jetés par un naufrage sur l'île où les esclaves révoltés font changer de condition maîtres et serviteurs, Iphicrate et Euphrosine doivent servir Arlequin et Cléanthis, la comédie en un acte où Marivaux renverse les rôles pour corriger l'orgueil des maîtres.",
    );
    // Wikisource asks for no credit.
    expect(work.credit).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual([TITLE]);
  });

  it("has the eleven scenes in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on Iphicrate calling Arlequin and closes on Trivelin's blessing", () => {
    expect(texts[0]).toMatch(/^IPHICRATE\. Arlequin\u202F!\nARLEQUIN\. Mon patron\u202F!\nIPHICRATE\. Que deviendrons-nous dans cette île\u202F\?/);
    expect(texts.at(-1)).toMatch(/^TRIVELIN\. Vous partirez dans deux jours, et vous reverrez Athènes\. .*et célèbrent le jour le plus profitable de votre vie\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(2);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(98);
  });

  it("names every speaker in capitals at the start of a line, the directions after the names left out", async () => {
    const { SPEAKERS: listed } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(listed).toEqual(SPEAKERS);
    book.passages.forEach(([, , text]) => {
      expect(text, text).toMatch(new RegExp(`^(?:${SPEAKERS.join("|")})\\. `));
      for (const line of text.split("\n")) {
        const speaker = /^(\p{Lu}[\p{Lu} ]*\p{Lu})\. /u.exec(line)?.[1];
        if (speaker) expect(SPEAKERS, line).toContain(speaker);
      }
    });
    // Arlequin's song keeps its four lines, under his name.
    expect(passageWith("L’embarquement est divin")).toContain("ARLEQUIN. Badin\u202F! comme vous tournez cela\u202F!\nL’embarquement est divin,\nQuand on vogue, vogue, vogue,\nL’embarquement est divin,\nQuand on vogue avec Catin.");
  });

  it("leaves out the title lines, the cast, the page heads, the stage directions and the closing line", () => {
    for (const left of [
      "COMÉDIE EN UN ACTE",
      "Représentée",
      "PERSONNAGES",
      "général athénien",
      "La scène est",
      "L’ILE DES ESCLAVES",
      "Il chante",
      "en badinant",
      "Haut.",
      "Il s’éloigne",
      "Aux insulaires",
      "Elle sort",
      "en soupirant",
      "SCÈNE",
      "FIN DE",
    ]) {
      expect(all, left).not.toContain(left);
    }
    expect(passageWith("j’ai mal fait de lui dire où nous sommes")).toContain("j’ai mal fait de lui dire où nous sommes. Arlequin, ta gaîté ne vient pas à propos");
    // Cléanthis's aside in parentheses is dialogue, and stays: "(car je regarde désormais notre île comme votre patrie)".
    expect(all.match(/\([^()]*\)/g)).toEqual(["(car je regarde désormais notre île comme votre patrie)"]);
    expect(all).not.toMatch(/[[\]{}_']|''/);
  });

  it("keeps page 427, keyed from the scan, where the transcription has none", async () => {
    const { PAGES, PAGE_370 } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(PAGES.map(([n]) => n)).toEqual(Array.from({ length: 13 }, (_, i) => 416 + i));
    expect(PAGES.filter(([, revid]) => revid === null)).toEqual([[427, null]]);
    expect(PAGE_370.startsWith("plus grands défauts, c’était la mauvaise humeur")).toBe(true);
    expect(passageWith("J’ai plus pâti des tiens que des miens")).toContain("J’ai plus pâti des tiens que des miens\u202F; mes plus grands défauts, c’était la mauvaise humeur");
    expect(passageWith("A de pauvres gens")).toContain("Et à qui les demandez-vous\u202F? A de pauvres gens que vous avez toujours offensés");
    // Cléanthis's speech, which the reviews join where it was cut: the join drops the name the cut repeated.
    expect(passageWith("Allons, m’amie, soyons bonnes gens")).toContain("vous aurez bonne grâce\u202F! Allez, vous devriez rougir de honte.\nARLEQUIN. Allons, m’amie, soyons bonnes gens");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n |\s,|  /;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every word of the play's speeches, in order", async () => {
    const { PAGES, PAGE_370 } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const pages = PAGES.map(([, revid]) => (revid === null ? PAGE_370 : cached(revid)));
    if (pages.some((page) => page === null)) return; // the cache has not been filled yet
    expect(letters(all.replace(SPEAKER_LABEL, "$1"))).toBe(sourceLetters(pages as string[]));
  });
});
