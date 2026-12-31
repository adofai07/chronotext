// Code pénal (scripts/works/fr/code-penal.mjs): checks the built book file directly (public/books/code-penal.json), so
// it runs before the work is in the catalog, and compares it with the module's own reading of the vendored LEGI archive
// (scripts/sources/code-penal/legi-LEGITEXT000006070719.tar.gz) and with the archive as the DILA wrote it. Rebuild with
//   node scripts/build-books.mjs --only=code-penal --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, as the cut parted them (a line
// break where a line starts, a space inside a line), so the checks on the text compare letters and figures alone.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "code-penal";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const labels = book.sections.map(([, label]) => label);
/** Passages as cut, before any review. */
const AS_CUT = 2365;

type Article = { id: string; num: string; label: string; path: { id: string; title: string }[]; lines: string[] };
type Block = { id: string; headings: string[]; lines: string[] };
type Spec = { work: string; text: string; archive: string; sha256: string; parts: string[] | null; errata: Record<string, [string, string, number?][]> };
type Module = {
  default: Record<string, unknown> & { credit: { text: string; url: string } };
  CODE: Spec;
  LAYOUT: Record<string, unknown>;
  CUT_LIMIT: number;
  START_LIMIT: number;
  PASSAGE_END: RegExp;
  ABBREVIATION_END: RegExp;
  readCode: (spec: Spec) => { articles: Article[]; ligatures: number; quoted: number };
  codeSections: (articles: Article[], layout: Record<string, unknown>) => { book: string; label: string; blocks: Block[] }[];
  tableLines: (rows: string[][]) => string[];
};
type Legi = { legiWork: (file: string, sha256: string, options: Record<string, unknown>) => { articles: Article[] } };
const script = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(`../../../scripts/${path}`, import.meta.url).href)) as T;
const mod = await script<Module>(`works/fr/${ID}.mjs`);
const { legiWork } = await script<Legi>("works/fr/_legi.mjs");
/** A text's letters and figures alone, œ read as the oe the DILA's older records type. */
const lettersOf = (text: string) => text.replace(/œ/g, "oe").replace(/Œ/g, "Oe").replace(/[^\p{L}\p{N}]/gu, "");
const read = mod.readCode(mod.CODE);

describe("Code pénal (code-penal)", () => {
  it("is the two parts, in a section per titre cited with its livre", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Partie législative", "Partie réglementaire - Décrets en Conseil d'Etat"]);
    expect(labels).toHaveLength(31);
    expect(labels[0]).toBe("Livre Ier, titre Ier\u00A0: De la loi pénale");
    expect(labels).toContain("Livre IV bis, chapitre Ier\u00A0: Des différents crimes et délits de guerre");
    expect(labels.at(-1)).toBe("Livre VII, titre II\u00A0: Dispositions particulières au Département de Mayotte");
    // The parts in order: every section of the partie législative before any of the partie réglementaire.
    const parts = book.sections.map(([b]) => b);
    expect(parts.every((b, i) => i === 0 || b >= parts[i - 1])).toBe(true);
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, the DILA's credit, and the limits its long sentences call for", () => {
    expect(mod.default).toMatchObject({
      id: ID,
      title: "Code pénal",
      englishTitle: "Penal Code",
      language: "fr",
      author: "France",
      category: "history-documents",
      yearLabel: "1992",
      joiner: "\n",
    });
    expect(mod.default.description).toBe(
      "De la loi pénale et de la responsabilité aux crimes contre l'humanité, aux atteintes aux personnes, aux biens et à la nation, puis aux contraventions de la partie réglementaire, le droit pénal français tel qu'il est en vigueur.",
    );
    expect(mod.default.credit).toEqual({
      text: "DILA, base LEGI, fichier Freemium_legi_global_20261108-140000.tar.gz du 8 novembre 2026 (Licence Ouverte 2.0)",
      url: "https://echanges.dila.gouv.fr/OPENDATA/LEGI/Freemium_legi_global_20261108-140000.tar.gz",
    });
    expect(mod.default.caution).toBeUndefined();
    expect(mod.CUT_LIMIT).toBe(0.028);
    expect(mod.START_LIMIT).toBe(0.042);
  });

  it("opens on article 111-1 and closes on article R722-7, every article in force once", () => {
    expect(texts[0]).toBe("Chapitre Ier\u00A0: Des principes généraux\nArticle 111-1\nLes infractions pénales sont classées, suivant leur gravité, en crimes, délits et contraventions.");
    expect(texts.at(-1)).toMatch(/^Article R722-7\nLe deuxième alinéa de l'article R\. 131-36 est rédigé comme suit\u00A0:\n«\u202FLorsque le personnel/);
    expect(texts.at(-1)).toMatch(/aux délégués du personnel titulaires\.\u202F»$/);
    expect(read.articles).toHaveLength(1301);
    const cited = all.split("\n").filter((line) => /^Article (?:R|D)?\d/.test(line));
    expect(cited).toHaveLength(1301);
    expect(new Set(cited).size).toBe(1301);
  });

  it("leaves out the DILA's notes in square brackets, and sets the guillemets, œ and items as the Journal officiel does", () => {
    expect(all).not.toMatch(/\[|\]|Dispositions déclarées non conformes|\(\d\)/);
    expect(all).not.toMatch(/["“”]/);
    expect(all).not.toMatch(/oeuvre|manoeuvre|soeur|moeurs/);
    expect(all).toContain("mise en œuvre");
    expect(all).toContain("moelle");
    expect(all).not.toMatch(/^[IVX]+\.-/m);
    expect(all).toMatch(/^I\. –\u00A0/m);
    // Art. 131-21's last alinéa ends where the Conseil struck its words out; R711-3's items open with their dash.
    expect(all).toContain("portant sur tout ou partie du bien confisqué.");
    expect(all).toContain("- «\u202Ftribunal judiciaire\u202F» par «\u202Ftribunal de première instance\u202F»\u202F;");
    // A quotation of several alinéas carries on with the guillemet de suite (art. 723-4).
    expect(all).toMatch(/\n»\u202FLes dispositions de l'alinéa précédent ne sont pas applicables\u00A0:\n»\u202F1° Lorsque l'étude/);
  });

  it("ends every passage on a sentence, a clause or an item, never on an abbreviation, with French spacing and paired guillemets", () => {
    const cut = texts.filter((text) => !mod.PASSAGE_END.test(text.trim()));
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(mod.CUT_LIMIT);
    const lower = texts.filter((text) => /^\p{Ll}/u.test(text) && !/^\p{Ll}\) /u.test(text));
    expect(lower.length / AS_CUT).toBeLessThanOrEqual(mod.START_LIMIT);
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
    const sections = mod.codeSections(read.articles, mod.LAYOUT);
    expect(sections.map(({ label }) => label)).toEqual(labels);
    const source = sections.flatMap(({ blocks }) => blocks.flatMap((block) => [...block.headings, ...block.lines])).join("\n");
    expect(lettersOf(all)).toBe(lettersOf(source));
  });

  it("reads each article as the DILA wrote it, but for the notes ERRATA takes out", () => {
    const labelOf = Object.fromEntries(read.articles.map((article) => [article.num, article.label]));
    const raw = legiWork(mod.CODE.archive, mod.CODE.sha256, { text: mod.CODE.text, parts: mod.CODE.parts, labels: labelOf, table: mod.tableLines });
    expect(raw.articles.map((article) => article.id)).toEqual(read.articles.map((article) => article.id));
    raw.articles.forEach((article, i) => {
      const clean = lettersOf(read.articles[i].lines.join(" "));
      // An erratum that takes a note out changes the letters; one that only spaces a mark does not.
      const note = (mod.CODE.errata[article.id] ?? []).some(([from]) => /\[|\(1\)/.test(from));
      if (note) expect(lettersOf(article.lines.join(" ")), article.label).not.toBe(clean);
      else expect(lettersOf(article.lines.join(" ")), article.label).toBe(clean);
    });
  });
});
