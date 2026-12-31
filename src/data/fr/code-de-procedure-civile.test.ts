// Code de procédure civile (scripts/works/fr/code-de-procedure-civile.mjs): checks the built book file directly
// (public/books/code-de-procedure-civile.json), so it runs before the work is in the catalog, and compares it with the
// module's own reading of the vendored LEGI archive (scripts/sources/code-de-procedure-civile/legi-
// LEGITEXT000006070716.tar.gz) and with the archive as the DILA wrote it. Rebuild with
//   node scripts/build-books.mjs --only=code-de-procedure-civile --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, as the cut parted them (a line
// break where a line starts, a space inside a line), so the checks on the text compare letters and figures alone.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "code-de-procedure-civile";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const labels = book.sections.map(([, label]) => label);
/** Passages as cut, before any review. */
const AS_CUT = 2830;

type Article = { id: string; num: string; label: string; path: { id: string; title: string }[]; lines: string[] };
type Block = { id: string; headings: string[]; lines: string[] };
type Spec = { work: string; text: string; archive: string; sha256: string; parts: string[] | null; errata: Record<string, [string, string, number?][]> };
type Module = {
  default: Record<string, unknown> & { credit: { text: string; url: string } };
  CODE: Spec;
  LAYOUT: Record<string, unknown>;
  PASSAGE_END: RegExp;
  ABBREVIATION_END: RegExp;
  CUT_LIMIT?: number;
  START_LIMIT?: number;
};
/** The reader of the LEGI codes, in code-penal.mjs. */
type Shared = {
  readCode: (spec: Spec) => { articles: Article[]; ligatures: number; quoted: number };
  codeSections: (articles: Article[], layout: Record<string, unknown>) => { book: string; label: string; blocks: Block[] }[];
  tableLines: (rows: string[][]) => string[];
};
type Legi = { legiWork: (file: string, sha256: string, options: Record<string, unknown>) => { articles: Article[] } };
const script = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(`../../../scripts/${path}`, import.meta.url).href)) as T;
const mod = await script<Module>(`works/fr/${ID}.mjs`);
const { legiWork } = await script<Legi>("works/fr/_legi.mjs");
const { readCode, codeSections, tableLines } = await script<Shared>("works/fr/code-penal.mjs");
/** The shares of passages that may end inside a sentence and open in lower case. */
const CUT_LIMIT = mod.CUT_LIMIT ?? 0.005;
const START_LIMIT = mod.START_LIMIT ?? 0.003;
/** A text's letters and figures alone, œ read as the oe the DILA's older records type. */
const lettersOf = (text: string) => text.replace(/œ/g, "oe").replace(/Œ/g, "Oe").replace(/[^\p{L}\p{N}]/gu, "");
const read = readCode(mod.CODE);

describe("Code de procédure civile (code-de-procedure-civile)", () => {
  it("is the whole code, in a book per livre and one for the annex, a section per titre", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual([
      "Livre Ier\u00A0: Dispositions communes à toutes les juridictions",
      "Livre II\u00A0: Dispositions particulières à chaque juridiction",
      "Livre III\u00A0: Dispositions particulières à certaines matières",
      "Livre IV\u00A0: L'arbitrage",
      "Livre V\u00A0: La résolution amiable des différends",
      "Livre VI\u00A0: Dispositions relatives à l'outre-mer",
      "Annexes",
    ]);
    expect(labels).toHaveLength(46);
    expect(labels.slice(0, 3)).toEqual(["Titre Ier\u00A0: Dispositions liminaires", "Titre II\u00A0: L'action", "Titre III\u00A0: La compétence"]);
    // The titres LEGI heads in capitals, in sentence case.
    expect(labels).toContain("Titre VI\u00A0: Les conventions relatives à la mise en état");
    expect(labels).toContain("Titre II\u00A0: La conciliation et la médiation");
    expect(labels.at(-1)).toBe("Annexe du code de procédure civile relative à son application dans les départements du Bas-Rhin, du Haut-Rhin et de la Moselle");
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata and the DILA's credit, and holds to the corpus's limits", () => {
    expect(mod.default).toMatchObject({
      id: ID,
      title: "Code de procédure civile",
      englishTitle: "Code of Civil Procedure",
      language: "fr",
      author: "France",
      category: "history-documents",
      yearLabel: "1975",
      joiner: "\n",
    });
    expect(mod.default.description).toBe(
      "Des principes directeurs du procès à l'instance devant chaque juridiction, aux voies de recours, à l'arbitrage et à la résolution amiable des différends, la procédure civile française telle qu'elle est en vigueur.",
    );
    expect(mod.default.credit.text).toBe("DILA, base LEGI, fichier Freemium_legi_global_20261108-140000.tar.gz du 8 novembre 2026 (Licence Ouverte 2.0)");
    expect(mod.default.caution).toBeUndefined();
    expect(mod.CODE.parts).toBeNull();
    expect([mod.CUT_LIMIT, mod.START_LIMIT]).toEqual([undefined, undefined]);
  });

  it("opens on article 1 and closes on the annex's article 46, every article in force once", () => {
    expect(texts[0]).toMatch(/^Chapitre Ier\u00A0: Les principes directeurs du procès\.\nSection I\u00A0: L'instance\.\nArticle 1\nSeules les parties introduisent l'instance/);
    expect(texts.at(-1)).toBe("Annexe, article 46\nLe montant des émoluments et droits alloués aux huissiers de justice et aux avocats postulants est indiqué dans l'ordonnance portant injonction de payer.");
    expect(read.articles).toHaveLength(2085);
    const cited = all.split("\n").filter((line) => /^(?:Annexe, a|A)rticle \d/.test(line));
    expect(cited).toHaveLength(2085);
    expect(new Set(cited).size).toBe(2085);
  });

  it("sets the guillemets, œ and items as the Journal officiel does", () => {
    expect(all).not.toMatch(/\[|\]|\(\d\)/);
    expect(all).not.toMatch(/["“”]/);
    expect(all).not.toMatch(/oeuvre|manoeuvre|soeur|moeurs/);
    expect(all).not.toMatch(/^[IVX]+\.-/m);
    expect(all).toContain("porte la mention\u00A0: «\u202Fquestion prioritaire de constitutionnalité\u202F».");
  });

  it("ends every passage on a sentence, a clause or an item, never on an abbreviation, with French spacing and paired guillemets", () => {
    const cut = texts.filter((text) => !mod.PASSAGE_END.test(text.trim()));
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    const lower = texts.filter((text) => /^\p{Ll}/u.test(text) && !/^\p{Ll}\) /u.test(text));
    expect(lower.length / AS_CUT).toBeLessThanOrEqual(START_LIMIT);
    for (const text of texts) {
      expect(mod.ABBREVIATION_END.test(text.trim()), text).toBe(false);
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(spacingFault(text, "fr"), text).toBeNull();
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text.normalize("NFC")).toBe(text);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("keeps every heading, label and line of the code, in order", () => {
    const sections = codeSections(read.articles, mod.LAYOUT);
    expect(sections.map(({ label }) => label)).toEqual(labels);
    const source = sections.flatMap(({ blocks }) => blocks.flatMap((block) => [...block.headings, ...block.lines])).join("\n");
    expect(lettersOf(all)).toBe(lettersOf(source));
  });

  it("reads each article as the DILA wrote it, but for the notes ERRATA takes out", () => {
    const labelOf = Object.fromEntries(read.articles.map((article) => [article.num, article.label]));
    const raw = legiWork(mod.CODE.archive, mod.CODE.sha256, { text: mod.CODE.text, parts: mod.CODE.parts, labels: labelOf, table: tableLines });
    expect(raw.articles.map((article) => article.id)).toEqual(read.articles.map((article) => article.id));
    raw.articles.forEach((article, i) => {
      const clean = lettersOf(read.articles[i].lines.join(" "));
      // An erratum that takes a note out changes the letters; one that only spaces or sets a mark does not.
      const note = (mod.CODE.errata[article.id] ?? []).some(([from]) => /\[|\(1\)/.test(from));
      if (note) expect(lettersOf(article.lines.join(" ")), article.label).not.toBe(clean);
      else expect(lettersOf(article.lines.join(" ")), article.label).toBe(clean);
    });
  });
});
