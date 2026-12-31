// Code de procédure pénale (scripts/works/fr/code-de-procedure-penale.mjs): checks the built book file directly
// (public/books/code-de-procedure-penale.json), so it runs before the work is in the catalog, and compares it with the
// module's own reading of the vendored LEGI archive (scripts/sources/code-de-procedure-penale/legi-
// LEGITEXT000006071154.tar.gz) and with the archive as the DILA wrote it. Rebuild with
//   node scripts/build-books.mjs --only=code-de-procedure-penale --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, as the cut parted them (a line
// break where a line starts, a space inside a line), so the checks on the text compare letters and figures alone.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "code-de-procedure-penale";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const labels = book.sections.map(([, label]) => label);
/** Passages as cut, before any review. */
const AS_CUT = 5893;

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

describe("Code de procédure pénale (code-de-procedure-penale)", () => {
  it("is the partie législative, in a book per division and a section per titre", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual([
      "Article préliminaire",
      "Titre préliminaire\u00A0: Dispositions générales",
      "Livre Ier\u00A0: De la conduite de la politique pénale, de l'exercice de l'action publique et de l'instruction",
      "Livre II\u00A0: Des juridictions de jugement",
      "Livre III\u00A0: Des voies de recours extraordinaires",
      "Livre IV\u00A0: De quelques procédures particulières",
      "Livre V\u00A0: Des procédures d'exécution",
      "Livre VI\u00A0: Dispositions relatives à l'outre-mer",
    ]);
    expect(labels).toHaveLength(76);
    expect(labels.slice(0, 3)).toEqual(["Article préliminaire", "Sous-titre Ier\u00A0: De l'action publique et de l'action civile", "Sous-titre II\u00A0: De la justice restaurative"]);
    // A titre LEGI heads in capitals, in sentence case.
    expect(labels).toContain("Titre XXXII\u00A0: De la procédure applicable aux infractions relatives à la prolifération d'armes de destruction massive et de leurs vecteurs");
    expect(labels.at(-1)).toBe("Titre IV\u00A0: Dispositions particulières applicables aux collectivités de Saint-Barthélemy et de Saint-Martin");
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, the DILA's credit, and the limits its long sentences call for", () => {
    expect(mod.default).toMatchObject({
      id: ID,
      title: "Code de procédure pénale",
      englishTitle: "Code of Criminal Procedure",
      language: "fr",
      author: "France",
      category: "history-documents",
      yearLabel: "1958",
      joiner: "\n",
    });
    expect(mod.default.description).toBe(
      "De l'action publique et de l'enquête à l'instruction, au jugement des crimes, des délits et des contraventions et à l'exécution des peines, la procédure pénale française dans la partie législative de son code en vigueur.",
    );
    expect(mod.default.credit.text).toBe("DILA, base LEGI, fichier Freemium_legi_global_20261108-140000.tar.gz du 8 novembre 2026 (Licence Ouverte 2.0)");
    expect(mod.default.caution).toBeUndefined();
    expect(mod.CODE.parts).toEqual(["Partie législative"]);
    expect([mod.CUT_LIMIT, mod.START_LIMIT]).toEqual([0.02, 0.025]);
  });

  it("opens on the article préliminaire and closes on the overseas provisions, every article in force once", () => {
    expect(texts[0]).toMatch(/^Article préliminaire\nI\. –\u00A0La procédure pénale doit être équitable et contradictoire/);
    expect(texts.at(-1)).toBe("Un décret détermine en tant que de besoin les conditions d'application du présent article et le régime de détention applicable dans ce local.");
    expect(read.articles).toHaveLength(2502);
    const cited = all.split("\n").filter((line) => /^Article (?:préliminaire|LO\d|\d)/.test(line));
    expect(cited).toHaveLength(2502);
    expect(new Set(cited).size).toBe(2502);
  });

  it("leaves out the DILA's notes, and the sentence of art. 706-113 abrogated since 31 January 2025", () => {
    expect(all).not.toMatch(/\[|\]|Dispositions déclarées non conformes|Rédaction conforme|\(\d\)/);
    expect(all).not.toMatch(/["“”]/);
    expect(all).not.toMatch(/oeuvre|manoeuvre|soeur|moeurs/);
    expect(all).toContain("mise en œuvre");
    expect(all).not.toMatch(/^[IVX]+\.-/m);
    expect(all).toContain("Article 706-113\nIl en est de même si la personne fait l'objet d'une alternative aux poursuites");
    expect(all).not.toContain("en avise le curateur ou le tuteur ainsi que le juge des tutelles");
    expect(all).toContain("à poursuivre les opérations prévues aux articles 706-95, 230-32 à 230-35, 706-80,");
    expect(all).toContain("ou si l'appelant demande expressément que l'affaire soit examinée par une formation collégiale");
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
