// Le Dernier Jour d'un condamné, Victor Hugo (scripts/works/fr/le-dernier-jour-d-un-condamne.mjs): checks the built book
// file directly (public/books/le-dernier-jour-d-un-condamne.json), so it runs before the work is in the catalog. Rebuild
// with
//   node scripts/build-books.mjs --only=le-dernier-jour-d-un-condamne --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space (or the line break
// before a line set apart), up to 683 characters; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/le-dernier-jour-d-un-condamne.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, string, number][];
  sectionsOf: (pages: { html: string }[]) => [string, { text: string; before: string }[]][];
};

/** Passages as cut, before any review. */
const AS_CUT = 877;
const ROMAN = (n: number) =>
  [
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ].reduce<[string, number]>(([out, left], [value, roman]) => {
    while (left >= (value as number)) [out, left] = [out + roman, left - (value as number)];
    return [out, left];
  }, ["", n])[0];
const LABELS = ["Préface", "Une comédie à propos d’une tragédie", ...Array.from({ length: 49 }, (_, i) => `Chapitre ${ROMAN(i + 1)}`), "Note"];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Il n’y avait en tête des premières éditions de cet ouvrage, publié d’abord sans nom d’auteur, que les quelques lignes qu’on va lire\u00A0:";
const LAST = "La seule chose que ce fac-similé ne reproduise pas, c’est l’aspect du papier de la copie, qui est jaune, sordide et rompu à ses plis.";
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

describe("Le Dernier Jour d'un condamné (le-dernier-jour-d-un-condamne)", () => {
  it("is one book, Le Dernier Jour d'un condamné", () => {
    expect(book.id).toBe("le-dernier-jour-d-un-condamne");
    expect(book.books).toEqual(["Le Dernier Jour d'un condamné"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/fr/le-dernier-jour-d-un-condamne.mjs")).default;
    expect(work).toMatchObject({
      id: "le-dernier-jour-d-un-condamne",
      title: "Le Dernier Jour d'un condamné",
      englishTitle: "The Last Day of a Condemned Man",
      language: "fr",
      author: "Victor Hugo",
      category: "novels",
      yearLabel: "1829",
    });
    expect(work.description).toBe(
      "De Bicêtre à la place de Grève, les dernières semaines puis les dernières heures d'un condamné à mort, écrites de sa main jusqu'à l'heure de l'exécution.",
    );
    // Wikisource asks for no credit, the validated text needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Le Dernier Jour d'un condamné"]);
  });

  it("has the preface, the comedy, the forty-nine chapters and the note, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
    // Chapter XLVII is the novel's own "Note de l'éditeur", whole.
    const xlvii = book.passages.filter(([section]) => book.sections[section][1] === "Chapitre XLVII").map(([, , text]) => text);
    expect(xlvii).toEqual([
      "Note de l’éditeur. —\u00A0On n’a pu encore retrouver les feuillets qui se rattachaient à celui-ci. Peut-être, comme ceux qui suivent semblent l’indiquer, le condamné n’a-t-il pas eu le temps de les écrire. Il était tard quand cette pensée lui est venue.",
    ]);
  });

  it("opens on the foreword of the first editions and closes on Hugo's note on the slang song", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(passageWith("15 mars 1832.")).toMatch(/\n15 mars 1832\.$/);
    expect(passageWith("QUATRE HEURES.")).toMatch(/il me semble qu’on monte l’escalier…\nQUATRE HEURES\.$/);
  });

  it("leaves out the footnotes, the comedy's list of characters and heading, and the edition's own matter", () => {
    for (const gone of [
      "Otahiti",
      "PERSONNAGES",
      "DES FEMMES.",
      "À PROPOS D’UNE TRAGÉDIE",
      "Nous avons cru devoir réimprimer",
      "Le bourreau.",
      "Les gendarmes.",
      "Préface de 1829",
      "Avant-propos",
      "Le manuscrit original",
      "Mardi 14 octobre 1828",
      "NOTES",
    ]) {
      expect(all, gone).not.toContain(gone);
    }
    // The slang of chapter XXIII keeps its words, without their glosses.
    expect(all).toContain("Mon père a épousé la veuve, moi je me retire à l’abbaye de Mont’-à-Regret.");
  });

  it("sets the comedy's speakers in capitals over their speeches, and keeps the verse and the opening lines apart", () => {
    expect(passageWith("UN SALON.")).toMatch(
      /^UN SALON\.\nUN POËTE ÉLÉGIAQUE, lisant\.\n(?:\. ){24}\.\n(?:\. ){24}\.\nLe lendemain, des pas traversaient la forêt,\nUn chien le long du fleuve en aboyant errait\u202F;\n/,
    );
    expect(passageWith("Madame est servie.")).toMatch(/\nUN LAQUAIS, entrant\.\nMadame est servie\.$/);
    // Every line of the comedy that names a speaker is followed by a speech in the same passage.
    const comedy = book.passages.filter(([section]) => section === 1).map(([, , text]) => text);
    const speaker = /^(?:MADAME DE BLINVAL|LE CHEVALIER|ERGASTE|UN POËTE ÉLÉGIAQUE|LE POËTE ÉLÉGIAQUE|LE POËTE|UN PHILOSOPHE|LE PHILOSOPHE|UN GROS MONSIEUR|LE GROS MONSIEUR|UN MONSIEUR MAIGRE|LE MONSIEUR MAIGRE|TOUT L’AUDITOIRE|QUELQU’UN|LE QUELQU’UN|LES DAMES|UNE FEMME|LA JEUNE FEMME|UN LAQUAIS)(?:, [^\n]+)?\.$/;
    for (const text of comedy) expect(speaker.test(text.split("\n").at(-1)!), text.slice(-60)).toBe(false);
    expect(comedy.flatMap((text) => text.split("\n")).filter((line) => speaker.test(line))).toHaveLength(102);
    expect(all).not.toMatch(/(?:^|\n)(?:le|la|un|une|les|madame|tout|quelqu’un|ergaste)\b[^\n]*\.\n/u);
    expect(passageWith("C’est dans la rue du Mail")).toMatch(/voici les paroles\u00A0:\nC’est dans la rue du Mail\nOù j’ai été coltigé,\nMaluré,\n/);
    expect(passageWith("Bicêtre.\n")).toMatch(/^Bicêtre\.\nCondamné à mort\u202F! Voilà cinq semaines/);
    expect(passageWith("De la Conciergerie.\n")).toMatch(/^De la Conciergerie\.\nMe voici transféré/);
    expect(passageWith("D’une chambre de l’hôtel de ville.\n")).toMatch(/^D’une chambre de l’hôtel de ville\.\n/);
  });

  it("keeps the 1910 text's spelling, accents and ligatures", () => {
    for (const kept of ["un philosophe, un poëte, que sais-je", "ma tête pesante et embrasée", "Ne va pas faire le sinvre", "hæreticorum", "le cœur rempli d’alarmes"]) {
      expect(all, kept).toContain(kept);
    }
    expect(count(all, /çà/g)).toBeGreaterThanOrEqual(10);
    expect(all).not.toMatch(/\b(?:coeur|oeil|oeuvre|soeur|voeu)/);
    expect(all).not.toContain('"');
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n |_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, as French ends one, but where a long one is cut, with its guillemets paired", () => {
    // One sentence of the preface longer than a card is cut at a comma where no ; or : will do.
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut).toHaveLength(1);
    expect(cut[0].endsWith("les dernières souffrances du misérable agonisant,")).toBe(true);
    expect(texts.filter((text) => quotesUnpaired(text, "fr") || count(text, /“/g) !== count(text, /”/g))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { sectionsOf, PAGES } = await load<Module>("../../../scripts/works/fr/le-dernier-jour-d-un-condamne.mjs");
    if (!PAGES.every(([, , revid]) => existsSync(cached(revid)))) return context.skip();
    const pages = PAGES.map(([, , revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string }));
    const sections = sectionsOf(pages);
    expect(sections.map(([label]) => label)).toEqual(LABELS);
    for (const [s, [label, pieces]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(pieces.map(({ text }) => text).join(" ")));
    }
  });
});
