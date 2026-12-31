// Le Vicomte de Bragelonne, Alexandre Dumas (scripts/works/fr/le-vicomte-de-bragelonne.mjs): checks the built book file
// directly (public/books/le-vicomte-de-bragelonne.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=le-vicomte-de-bragelonne --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space (or the line break
// before a line set apart), up to 683 characters; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "le-vicomte-de-bragelonne";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ROOT: [string, number];
  PAGES: [string, number][];
  roman: (n: number) => string;
  sectionsOf: (pages: { html: string }[]) => { label: string; paragraphs: Paragraph[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 19197;
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "Vers le milieu du mois de mai de l’année 1660, à neuf heures du matin, lorsque le soleil déjà chaud séchait la rosée sur les ravenelles du château de Blois";
const LAST = "Des quatre vaillants hommes dont nous avons raconté l’histoire, il ne restait plus qu’un seul corps\u00A0: Dieu avait repris les âmes.";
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

describe("Le Vicomte de Bragelonne (le-vicomte-de-bragelonne)", () => {
  it("is one book, Le Vicomte de Bragelonne", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Le Vicomte de Bragelonne"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Le Vicomte de Bragelonne",
      englishTitle: "The Vicomte of Bragelonne (Ten Years Later; The Man in the Iron Mask)",
      language: "fr",
      author: "Alexandre Dumas",
      category: "novels",
      yearLabel: "1848–1850",
    });
    expect(work.description).toBe(
      "De la restauration de Charles II à la mort de d'Artagnan, les mousquetaires vieillis au service du jeune Louis XIV, entre Fouquet et Colbert, l'amour malheureux de Raoul pour Louise de La Vallière et le complot d'Aramis autour du prisonnier masqué de la Bastille.",
    );
    // Wikisource asks for no credit, the validated text needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Le Vicomte de Bragelonne"]);
  });

  it("has the 266 chapters, the Épilogue and the death of d'Artagnan, in order", async () => {
    const { roman } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const labels = book.sections.map(([b, label]) => {
      expect(b).toBe(0);
      return label;
    });
    expect(labels).toHaveLength(268);
    labels.slice(0, 266).forEach((label, i) => expect(label.startsWith(`Chapitre ${roman(i + 1)}. `), label).toBe(true));
    expect(labels.slice(0, 3)).toEqual(["Chapitre I. La lettre", "Chapitre II. Le messager", "Chapitre III. L’entrevue"]);
    expect(labels[19]).toBe("Chapitre XX. De la société qui se forme rue des Lombards, à l’enseigne du Pilon d’Or, pour exploiter l’idée de M. d’Artagnan");
    expect(labels.slice(-3)).toEqual(["Chapitre CCLXVI. Le dernier chant du poëme", "Épilogue", "La mort de M. d’Artagnan"]);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("opens at Blois in May 1660 and closes on d'Artagnan's death", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(all).toContain("\u00A0: —\u00A0Athos, Porthos, au revoir\u202F!");
    expect(all).toContain("—\u00A0Aramis, à jamais adieu\u202F!");
  });

  it("leaves out the title over the first chapter, the illustrations' legends, the footnote and the closing line", () => {
    for (const gone of ["SUITE DES TROIS MOUSQUETAIRES", "LE VICOMTE DE BRAGELONNE", "Préparatifs de la réception", "— Page", "Ad majorem Dei gloriam", "fin du vicomte", "TABLE DES CHAPITRES"]) {
      expect(all, gone).not.toContain(gone);
    }
  });

  it("keeps the signatures of the letters, the inscriptions and the verse on lines of their own", () => {
    expect(passageWith("Monsieur le cardinal,\n")).toMatch(/(^|\n)«\u202FMonsieur le cardinal,\n»\u202FGrâce à vos bons conseils/);
    expect(passageWith("Votre affectionné,")).toMatch(/(^|\n)»\u202FVotre affectionné,\n»\u202FLouis\.\u202F»\nLe roi relut la lettre/);
    expect(passageWith("de Baisemeaux.\u202F»")).toMatch(/(^|\n)»\u202FVotre dévoué,\n»\u202Fde Baisemeaux\.\u202F»\n—\u00A0Eh bien, à la bonne heure/);
    expect(passageWith("Le duc de Beaufort.")).toMatch(/(^|\n)»\u202FVotre bon ami,\n»\u202FLe duc de Beaufort\.\u202F»\n/);
    expect(passageWith("Requiescat in pace.")).toMatch(/voici cette inscription\u00A0:\nHic jacet venerabilis Petrus Guillelmus Scott, Canon\. Honorab\. Conventûs Novi Castelli\. Obiit quartâ et decimâ die Feb\. ann\. Dom\. MCCVIII\.\nRequiescat in pace\.\n/);
    expect(passageWith("Belle Iris")).toMatch(/\u00A0:\nBelle Iris, à mes vœux\nVous êtes trop rebelle…\n—\u00A0Silence\u202F!/);
    expect(passageWith("Ce ne sont que festons")).toMatch(/\nCe ne sont que festons, ce ne sont qu’astragales\.\n\.+\nEt je me sauve à peine au travers du jardin\.$/);
  });

  it("takes the transcription's corrections of the print's misprints, but where the print reads right", () => {
    expect(all).toContain("les palefreniers disparurent");
    expect(all).toContain("l’Angleterre à l’abdication de Richard");
    expect(all).toContain("plus d’attention qu’il ne le fit, il eût vu");
    expect(all).not.toMatch(/proccupations|convessation|Mensieur|sroupir/);
    expect(all).toContain("ces mots en légende\u00A0: AUX MÉDICIS.");
    expect(all).toContain("la France du XVIIe siècle");
    expect(passageWith("de Manicamp.\u202F»")).toMatch(/(^|\n)»\u202Fde Manicamp\.\u202F»\nCe travail pénible accompli/);
    expect(all).not.toContain("\u2015");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // One apostrophe (’), and no space before a comma or a full stop.
    const bad = /[\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |[ \u00A0\u202F][,.]|_|--|\[|\]|\*|↑/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, as French ends one, but where a long one is cut, with its guillemets paired", () => {
    // Sentences longer than a card are cut at a comma where no ; or : will do, under the corpus's limit of 0.5%.
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(Math.floor(AS_CUT * 0.005));
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { sectionsOf, ROOT, PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const revids = [ROOT, ...PAGES].map(([, revid]) => revid);
    if (!revids.every((revid) => existsSync(cached(revid)))) return context.skip();
    const sections = sectionsOf(revids.map((revid) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
    expect(sections.map(({ label }) => label)).toEqual(book.sections.map(([, label]) => label));
    for (const [s, { label, paragraphs }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const source = paragraphs.flatMap((p) => (typeof p === "symbol" ? [] : [p.text]));
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(source.join(" ")));
    }
  });
});
