// Jean-Christophe, Romain Rolland (scripts/works/fr/jean-christophe.mjs): checks the built book file directly
// (public/books/jean-christophe.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=jean-christophe --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "jean-christophe";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Book = { title: string; sections: { label: string; paragraphs: ({ text: string } | symbol)[] }[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  VOLUMES: { gutenberg: number; books: number[] }[];
  volumeBooks: (v: number, body: string) => Book[];
};

/** The Gutenberg files the module pins, as the build caches them (the coverage check is skipped without them). */
const FILES = [61868, 61876, 61970, 62021].map((id) => new URL(`../../../.cache/gutenberg/${id}.txt`, import.meta.url));
/** Passages as cut, before any review. */
const AS_CUT = 14160;
/** The passages as cut that end inside a sentence: the dedication, a letter's salutation, Rolland's longest periods cut at a comma. */
const CUT = 10;
/** The ten parts, one book each. */
const BOOKS = [
  "L'Aube", "Le Matin", "L'Adolescent", "La Révolte", "La Foire sur la Place", "Antoinette", "Dans la Maison", "Les Amies",
  "Le Buisson Ardent", "La Nouvelle Journée",
];
/** The sections: the parts as headed, the prefaces, the dedication and note before L'Aube, and a book's title where it has no part. */
const SECTIONS: [number, string][] = [
  [0, "Dédicace"], [0, "Note de l'édition définitive"], [0, "Première partie"], [0, "Deuxième partie"], [0, "Troisième partie"],
  [1, "Première partie. La Mort de Jean-Michel"], [1, "Deuxième partie. Otto"], [1, "Troisième partie. Minna"],
  [2, "Première partie. La Maison Euler"], [2, "Deuxième partie. Sabine"], [2, "Troisième partie. Ada"],
  [3, "Préface à la première édition"], [3, "Première partie. Sables mouvants"], [3, "Deuxième partie. L'Enlisement"], [3, "Troisième partie. La Délivrance"],
  [4, "Préface à la première édition. Dialogue de l'auteur avec son ombre"], [4, "Première partie"], [4, "Deuxième partie"],
  [5, "Antoinette"],
  [6, "Préface à la première édition"], [6, "Première partie"], [6, "Deuxième partie"],
  [7, "Les Amies"],
  [8, "Première partie"], [8, "Deuxième partie"],
  [9, "Préface au dernier volume"], [9, "La Nouvelle Journée"], [9, "Première partie"], [9, "Deuxième partie"], [9, "Troisième partie"], [9, "Quatrième partie"],
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Jean-Christophe (jean-christophe)", () => {
  it("is the ten parts, one book each, in the order of the definitive edition", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(BOOKS);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Jean-Christophe",
      englishTitle: "Jean-Christophe",
      language: "fr",
      author: "Romain Rolland",
      category: "novels",
      yearLabel: "1904–1912",
    });
    expect(work.description).toBe(
      "Du berceau rhénan où il naît au bord du fleuve jusqu'à sa mort à Paris, la vie du musicien Jean-Christophe Krafft, ses révoltes, ses amitiés et ses amours, en dix livres.",
    );
    expect(work.credit).toBeUndefined();
    // Not proofread against its printing, and measured on scans of the same text within the bar (see the module).
    expect(work.caution).toBe("unproofread");
  });

  it("cites the parts as headed, the prefaces by their headings, and a book with no parts by its title", () => {
    expect(book.sections).toEqual(SECTIONS);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(SECTIONS.length - 1);
  });

  it("opens on the dedication and closes on the Child's answer, without the title pages, tables or notes on publication", () => {
    expect(texts[0]).toBe("AUX AMES LIBRES, DE TOUTES LES NATIONS,\nQUI SOUFFRENT, QUI LUTTENT,\nET QUI VAINCRONT");
    expect(texts[1].startsWith("Nous adoptons pour cette édition définitive de JEAN-CHRISTOPHE une division différente")).toBe(true);
    expect(texts.at(-1)!.endsWith(" Et l'Enfant dit\u00A0: —\u00A0Je suis le jour qui va naître.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["NOUVELLE ÉDITION", "Tous droits réservés", "TABLE", "FIN DU DEUXIÈME VOLUME", "ont été publiés d'abord", "Copie textuelle", "Illustration", "Gutenberg", "*"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps Rolland's note, prefaces and epigraphs, signed and dated, the epigraphs with their references", () => {
    expect(passageWith("ROMAIN ROLLAND.")).toMatch(/malgré tout\u202F!\nROMAIN ROLLAND\.\nParis, 1er janvier 1921\.$/);
    expect(passageWith("Dianzi")).toBe(
      "Dianzi, nell'alba che precede al giorno,\nquando l'anima tua dentro dormia...\nPurg. IX\nCome, quando i vapori umidi e spessi\na diradar cominciansi, la spera\ndel sol debilemente entra per essi...\nPurg. XVII\nLe grondement du fleuve monte derrière la maison.",
    );
    expect(passageWith("Purg. XXX")).toMatch(/^E la faccia del sol nascere ombrata\nPurg\. XXX\nIl avait fallu céder\./);
    expect(passageWith("Novembre 1906.")).toMatch(/LE JOUR\u202F»\.\nR\. R\.\nNovembre 1906\.$/);
    expect(passageWith("Octobre 1912.")).toMatch(/pour renaître\u202F!\nR\. R\.\nOctobre 1912\.$/);
    expect(passageWith("Les Jeannin étaient une de ces vieilles familles")).toMatch(/^À MA MÈRE\nLes Jeannin étaient/);
    // The inscription on St Christopher closes L'Adolescent, as Rolland's note and tome IV give it.
    expect(passageWith("Je sais bien où j'irai.")).toMatch(/Je sais bien où j'irai\.\nChristofori faciem die quacumque tueris,\nIlla nempe die non morte mala morieris\.$/);
    expect(all).not.toContain("Christofori fadem");
  });

  it("sets the Dialogue's speakers over their speeches, and leaves out the song set as music with its speaker", () => {
    expect(texts.filter((text) => text.startsWith("MOI\n") || text.includes("\nMOI\n")).length).toBeGreaterThan(5);
    expect(passageWith("Décidément, c'est une gageure")).toMatch(/^MOI\nDécidément, c'est une gageure, Christophe\u202F\?/);
    expect(passageWith("Ne rêve point, donne-moi la main")).toContain("l'hirondelle du printemps.\nCHRISTOPHE\nNe rêve point, donne-moi la main, viens.");
  });

  it("sets verse and letters' closing lines on lines of their own", () => {
    // The hymn, which the reviews join to the sentence before it and to Christophe's rendering after it.
    expect(passageWith("Hoff, o du arme Seele")).toContain(
      "de Paul Gerhardt.\nHoff, o du arme Seele,\nHoff und sei unverzagt\u202F!\n. . . . . . . . . .\nErwarte nur der Zeit,\nSo wirst du schon erblicken\nDie Sonn der schönsten Freud.\n«\u202FEspère, pauvre âme,\n",
    );
    expect(passageWith("Jean-Christophe Krafft.")).toMatch(/De Sa Hautement Digne, Très Sublime Altesse,\nle parfaitement soumis,\nfidèlement, très obéissant serviteur,\nJean-Christophe Krafft\.\u202F»$/);
    expect(passageWith("Otto Diener.")).toMatch(/votre très dévoué serviteur et ami\nOtto Diener\./);
    // Pierre de l'Estoile's sentence, set in a shape of its own, runs on as prose.
    expect(passageWith("Pierre de l'Estoile")).toMatch(/Pierre de l'Estoile\u00A0:\nIl est aussi peu en la puissance de toute la faculté terrienne d'engarder la liberté françoise de parler, comme d'enfouir le soleil en terre, ou l'enfermer dedans un trou\.$/);
  });

  it("leaves out Rolland's footnotes with their calls, and puts the transcription's slips right", () => {
    expect(all).not.toMatch(/\[\d+\]|Footnote|Sobriquet, sous lequel/);
    expect(passageWith("Siegfried Meyer")).toContain("Siegfried Meyer, et qu'il n'ait pas");
    for (const [right, wrong] of [["des mots sans suite", "des*mots"], ["que j'éprouve", "que J'éprouve"], ["je les regarde travailler", "je tes regarde"], ["l'ère de tourmentes", "l’ère"]]) {
      expect(all, right).toContain(right);
      expect(all, wrong).not.toContain(wrong);
    }
    // The slips of the reading the transcription was made from that were found on the scans, or that it shows itself.
    for (const [right, wrong] of [
      ["À quelque temps de là, un événement musical surexcita les pensées", "surexcitas"],
      ["parce que l'Europe meurt", "quel'Europe"],
      ["pour le plaisir de faire du bruit", "pour Le plaisir"],
      ["la moindre chose, à ce moment, pour", "chose, a ce moment"],
      ["quand ils avaient à jouer à quatre mains", "avaient h jouer"],
      ["D, a, Da. F, a, Fa. R, a, Ra...", "Da, F, a, Fa, R"],
      ["au maître allemand", "maitre"],
    ]) {
      expect(all, right).toContain(right);
      expect(all, wrong).not.toContain(wrong);
    }
    expect(all).not.toMatch(/maitr|\S {2,}\S/);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]#\u2060-\u2064\u001F\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["Christophe", "Olivier", "Grazia", "œuvre", "cœur", "Hændel"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but a few cut at a comma, with French spacing and its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    for (const text of cut) expect(text, text).toMatch(/(?:,|,\u202F»|ET QUI VAINCRONT)$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!FILES.every(existsSync))("keeps every letter of the novel, in order", async () => {
    const { volumeBooks, VOLUMES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const books = VOLUMES.flatMap((_, v) => volumeBooks(v, stripGutenbergBoilerplate(readFileSync(FILES[v], "utf8"))));
    expect(books.map(({ title }) => title)).toEqual(BOOKS);
    const sections = books.flatMap(({ sections: list }, b) => list.map((section) => [b, section] as const));
    expect(sections.map(([b, { label }]) => [b, label])).toEqual(SECTIONS);
    for (const [s, [, { label, paragraphs }]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const source = paragraphs.filter((p): p is { text: string } => typeof p !== "symbol").map(({ text }) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(source.join(" ")));
    }
  });
});
