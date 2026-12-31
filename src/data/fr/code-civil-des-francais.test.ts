// Code civil des Français, 1804 (scripts/works/fr/code-civil-des-francais.mjs): checks the built book file directly
// (public/books/code-civil-des-francais.json), so it runs before the work is in the catalog, and compares it with the
// module's own reading of the Wikisource pages cached under .cache/web/fr/ws (that check is skipped when they are not
// cached). Rebuild with
//   node scripts/build-books.mjs --only=code-civil-des-francais --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, as the cut parted them (a line
// break where a line starts, a space inside a line), so the checks on the text compare letters and figures alone.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "code-civil-des-francais";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const labels = book.sections.map(([, label]) => label);
/** Passages as cut, before any review. */
const AS_CUT = 2325;
/**
 * The passages as cut that end inside a sentence: five, a lead-in to a list or a sentence longer than a card cut at a
 * comma (the corpus's 0.5% allows eleven).
 */
const CUT = 5;

type Item = { kind: string; level?: number; lines?: string[]; label?: string; text?: string };
type Section = { book: string; label: string; blocks: { headings: string[]; lines: string[] }[] };
type Module = {
  default: Record<string, unknown>;
  PAGES: [string, number][];
  ERRATA: [string, string, number?][];
  MISPRINTS: [string, string][];
  PASSAGE_END: RegExp;
  ABBREVIATION_END: RegExp;
  readCode: (pages: { html: string }[]) => { pages: { subpage: string; items: Item[] }[]; read: string[]; notes: string[] };
  codeSections: (pages: { subpage: string; items: Item[] }[]) => Section[];
};
const mod = (await import(/* @vite-ignore */ new URL(`../../../scripts/works/fr/${ID}.mjs`, import.meta.url).href)) as Module;
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
/** A text's letters and figures alone. */
const lettersOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
const ROMAN = ["Ier", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];

describe("Code civil des Français (code-civil-des-francais)", () => {
  it("is the titre préliminaire, the three livres and the loi of 30 ventôse an XII, a section per titre", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual([
      "Titre préliminaire",
      "Livre premier. Des personnes",
      "Livre II. Des biens, et des différentes modifications de la propriété",
      "Livre III. Des différentes manières dont on acquiert la propriété",
      "Loi sur la réunion des lois civiles en un seul corps",
    ]);
    expect(labels).toHaveLength(38);
    expect(labels[0]).toBe("Titre préliminaire. De la publication, des effets et de l’application des lois en général");
    expect(labels[1]).toBe("Titre Ier. De la jouissance et de la privation des droits civils");
    expect(labels).toContain("Titre XVII. Du nantissement");
    expect(labels).toContain("Dispositions générales");
    expect(labels.at(-1)).toBe("Loi. Sur la réunion des lois civiles en un seul corps, sous le titre de Code civil des Français");
    // The titres of each livre, numbered as the print numbers them.
    const titres = (b: number) => book.sections.filter(([s, label]) => s === b && label.startsWith("Titre")).map(([, label]) => label.split(".")[0]);
    expect(titres(1)).toEqual(ROMAN.slice(0, 11).map((n) => `Titre ${n}`));
    expect(titres(2)).toEqual(ROMAN.slice(0, 4).map((n) => `Titre ${n}`));
    expect(titres(3)).toEqual(["Titre premier", ...ROMAN.slice(1, 20).map((n) => `Titre ${n}`)]);
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with no credit and no caution", () => {
    expect(mod.default).toMatchObject({
      id: ID,
      title: "Code civil des Français",
      englishTitle: "Civil Code of the French (Napoleonic Code)",
      language: "fr",
      author: "France",
      category: "history-documents",
      yearLabel: "1804",
      joiner: "\n",
    });
    expect(mod.default.description).toBe(
      "Du titre préliminaire sur les lois aux personnes, au mariage et au divorce, à la propriété, aux successions, aux contrats et aux hypothèques, le code civil de 1804 dans son édition originale et seule officielle.",
    );
    expect(mod.default.credit).toBeUndefined();
    expect(mod.default.caution).toBeUndefined();
  });

  it("opens on article 1er and closes on the loi's signatures, every article once and in order", () => {
    expect(texts[0]).toBe(
      "Article 1er\nLes lois sont exécutoires dans tout le territoire français, en vertu de la promulgation qui en est faite par le Premier Consul.\nElles seront exécutées dans chaque partie de la République, du moment où la promulgation en pourra être connue.",
    );
    expect(texts.at(-1)!.endsWith("Signé Bonaparte, Premier Consul. Contre-signé, le Secrétaire d’état, Hugues B. Maret. Et scellé du sceau de l’État.\nVu, le Grand-Juge, Ministre de la justice, signé Regnier.\nCertifié\u00A0:\nLe Grand-Juge, Ministre de la justice\u202F;\nRegnier.")).toBe(true);
    const numbers = all
      .split("\n")
      .filter((line) => /^Article (?:1er|\d+)$/.test(line))
      .map((line) => (line === "Article 1er" ? 1 : Number(line.slice(8))));
    // The code's 2,281 articles, then the loi's seven.
    expect(numbers).toEqual([...Array.from({ length: 2281 }, (_, i) => i + 1), 1, 2, 3, 4, 5, 6, 7]);
  });

  it("keeps the print's spelling and its bracket, without the margin's dates, and sets the items' raised o", () => {
    for (const kept of ["absens", "enfans", "testamens", "réglemens", "priviléges", "[environ vingt lieues anciennes]", "le Premier Consul"]) expect(all, kept).toContain(kept);
    expect(all).not.toMatch(/Décrété le|Promulgué le/);
    expect(all).toMatch(/\n1\.º Que les offres soient faites au créancier|\n1\.º Qu’elles soient faites au créancier/);
    expect(all).toContain("\n3º. Qu’elles soient de la totalité de la somme exigible,");
    expect(all).toContain("à la suite de l’article qui se trouve maintenant au n.º 151.");
    // The headings below the titre: the number and the name each on a line, as the print sets them.
    expect(all).toContain("Chapitre premier.\nDe la jouissance des droits civils.\nArticle 7\n");
    expect(all).toContain("§. II.\nDes priviléges sur certains meubles.\nArticle 2102\n");
  });

  it("puts right the transcription's departures from the scan, and takes its corrections of the print's misprints", () => {
    for (const [from, to] of mod.ERRATA) {
      expect(all.replace(/[\u00A0\u202F]/g, " "), from).not.toContain(from);
      expect(lettersOf(all), to).toContain(lettersOf(to));
    }
    expect(all).toContain("Article 1258\nPour que les offres réelles soient valables, il faut,");
    expect(all).toContain("régime dotal, les époux déclarent qu’ils se marient sans communauté");
    expect(all).toContain("séparément leurs dettes personnelles");
    expect(mod.MISPRINTS).toHaveLength(4);
  });

  it("ends every passage on a sentence, a clause or an item, never on an abbreviation, with French spacing", () => {
    const cut = texts.filter((text) => !mod.PASSAGE_END.test(text.trim()));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    for (const text of texts) {
      expect(mod.ABBREVIATION_END.test(text.trim()), text).toBe(false);
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(spacingFault(text, "fr"), text).toBeNull();
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text.normalize("NFC")).toBe(text);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("keeps every heading, label and line of the transcription, in order", async (context) => {
    if (!mod.PAGES.every(([, revid]) => existsSync(cached(revid)))) return context.skip();
    const pages = mod.PAGES.map(([, revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string }));
    const code = mod.readCode(pages);
    // The marginal notes are left out: the 36 laws', the third livre's general provisions', the loi's, and those of the
    // articles inserted later (arts. 152 to 157, art. 530).
    expect(code.notes).toHaveLength(40);
    expect(code.notes.filter((note) => !note.startsWith("Décrété le"))).toEqual([
      "Articles 152, 153, 154, 155, 156 et 157, décrétés le 21 Ventôse an XII. Promulgués le I. er Germinal suivant.",
      "Article décrété le 30 Ventôse an XII. Promulgué le 10 Germinal suivant.",
    ]);
    const sections = mod.codeSections(code.pages);
    expect(sections.map(({ label }) => label)).toEqual(labels);
    for (const [s, { label, blocks }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(lettersOf(passages.join("\n")), label).toBe(lettersOf(blocks.flatMap((block) => [...block.headings, ...block.lines]).join("\n")));
    }
    // And the module's reading departs from the transcription only where ERRATA says: the paragraphs it reads, less the
    // headings and the articles' numbers, ERRATA applied, against the lines of the sections.
    const transcribed = lettersOf(
      mod.ERRATA.reduce((text, [from, to]) => text.split(from).join(to), code.read.filter((p) => !/^h[2-6] |^(?:(?:Article|Art\.) I\.er|\d+\.?)$/.test(p)).join("\n")),
    );
    const reading = lettersOf(sections.flatMap(({ blocks }) => blocks.flatMap((block) => block.lines)).join(" "));
    expect(reading).toBe(transcribed);
  });
});
