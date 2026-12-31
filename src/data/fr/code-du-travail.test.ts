// Code du travail (scripts/works/fr/code-du-travail.mjs): checks the built book file directly (public/books/code-du-
// travail.json), so it runs before the work is in the catalog, and compares it with the module's own reading of the
// vendored LEGI archive (scripts/sources/code-du-travail/legi-LEGITEXT000006072050.tar.gz) and with the archive as the
// DILA wrote it. Rebuild with
//   node scripts/build-books.mjs --only=code-du-travail --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, as the cut parted them (a line
// break where a line starts, a space inside a line), so the checks on the text compare letters and figures alone.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "code-du-travail";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const labels = book.sections.map(([, label]) => label);
/** Passages as cut, before any review. */
const AS_CUT = 7596;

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

describe("Code du travail (code-du-travail)", () => {
  it("is the partie législative, in a book per division and a section per titre with its livre", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual([
      "Chapitre préliminaire\u00A0: Dialogue social",
      "Première partie\u00A0: Les relations individuelles de travail",
      "Deuxième partie\u00A0: Les relations collectives de travail",
      "Troisième partie\u00A0: Durée du travail, salaire, intéressement, participation et épargne salariale",
      "Quatrième partie\u00A0: Santé et sécurité au travail",
      "Cinquième partie\u00A0: L'emploi",
      "Sixième partie\u00A0: La formation professionnelle tout au long de la vie",
      "Septième partie\u00A0: Dispositions particulières à certaines professions et activités",
      "Huitième partie\u00A0: Contrôle de l'application de la législation du travail",
    ]);
    expect(labels).toHaveLength(168);
    expect(labels.slice(0, 2)).toEqual(["Chapitre préliminaire\u00A0: Dialogue social", "Livre Ier, titre Ier\u00A0: Champ d'application et calcul des seuils d'effectifs"]);
    expect(labels).toContain("Livre II, titre III\u00A0: Rupture du contrat de travail à durée indéterminée");
    expect(labels.at(-1)).toBe("Livre III, titre III\u00A0: Mesures de coordination avec les autres collectivités ultramarines");
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, the DILA's credit, and the limits its long sentences call for", () => {
    expect(mod.default).toMatchObject({
      id: ID,
      title: "Code du travail",
      englishTitle: "Labour Code",
      language: "fr",
      author: "France",
      category: "history-documents",
      yearLabel: "2007",
      joiner: "\n",
    });
    expect(mod.default.description).toBe(
      "Du contrat de travail et de sa rupture aux syndicats, à la négociation collective, à la durée du travail, au salaire, à la santé au travail et à la formation professionnelle, le droit du travail français dans la partie législative de son code en vigueur.",
    );
    expect(mod.default.credit.text).toBe("DILA, base LEGI, fichier Freemium_legi_global_20261108-140000.tar.gz du 8 novembre 2026 (Licence Ouverte 2.0)");
    expect(mod.default.caution).toBeUndefined();
    expect(mod.CODE.parts).toEqual(["Partie législative"]);
    expect([mod.CUT_LIMIT, mod.START_LIMIT]).toEqual([0.013, 0.016]);
  });

  it("opens on article L1 and closes on article L8331-1, every article in force once", () => {
    expect(texts[0]).toMatch(/^Article L1\nTout projet de réforme envisagé par le Gouvernement/);
    expect(texts.at(-1)).toMatch(/^Chapitre unique\.\nArticle L8331-1\nLorsque les salariés et les entreprises interviennent/);
    expect(texts.at(-1)).toMatch(/dans les Terres australes et antarctiques françaises\.$/);
    expect(read.articles).toHaveLength(4399);
    const cited = all.split("\n").filter((line) => /^Article [LD]\d/.test(line));
    expect(cited).toHaveLength(4399);
    expect(new Set(cited).size).toBe(4399);
  });

  it("leaves out the DILA's notes and the items the Conseil constitutionnel struck out, and reads art. L1235-3's tables row by row", () => {
    expect(all).not.toMatch(/\[|\]|Dispositions déclarées non conformes|\(\d\)/);
    expect(all).not.toMatch(/["“”]/);
    expect(all).not.toMatch(/oeuvre|manoeuvre|soeur|moeurs/);
    expect(all).toContain("mise en œuvre");
    expect(all).not.toMatch(/^[IVX]+\.-/m);
    expect(all).toContain("\nIV. –\u00A0Sous réserve des secrets protégés par la loi,");
    expect(all).toContain("notamment\u00A0:\n2° La composition et les modalités d'organisation et de fonctionnement du Comité national pour l'emploi");
    expect(all).toContain("\n2 – 3 – 3,5\n3 – 3 – 4\n");
    expect(all).toContain("\n30 et au-delà – 3 – 20\n");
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
