// La Constitution de 1958 et la Déclaration des droits de l'homme et du citoyen
// (scripts/works/fr/constitution-de-1958.mjs): checks the built book file directly
// (public/books/constitution-de-1958.json), so it runs before the work is in the catalog, and compares it with the
// module's own reading of the two vendored LEGI archives
// (scripts/sources/constitution-de-1958/legi-LEGITEXT000006071192.tar.gz and legi-LEGITEXT000006071194.tar.gz), with
// the archives as the DILA wrote them, and, where the build's cache holds them, with the Conseil constitutionnel's
// pages of the two texts. Rebuild with
//   node scripts/build-books.mjs --only=constitution-de-1958 --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, as the cut parted them (a line
// break where a line starts, a space inside a line), so the checks on the text compare letters and figures alone.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "constitution-de-1958";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const labels = book.sections.map(([, label]) => label);
/** Passages as cut, before any review. */
const AS_CUT = 243;

type Article = { id: string; num: string; label: string; path: { id: string; title: string }[]; lines: string[] };
type Block = { id: string; headings: string[]; lines: string[] };
type Section = { book: string; label: string; blocks: Block[] };
type Spec = { work: string; text: string; archive: string; sha256: string; parts: null; labels: (num: string) => string | null; errata: Record<string, [string, string, number?][]> };
type Constitution = { articles: Article[]; promulgation: string[]; signatures: string[] };
type Module = {
  default: Record<string, unknown> & { credit: { text: string; url: string } };
  DECLARATION: Spec;
  CONSTITUTION: Spec;
  DECLARATION_TITLE: string;
  CONSTITUTION_TITLE: string;
  START_LIMIT: number;
  ABBREVIATION_END: RegExp;
  promulgationLines: (visas: string[]) => string[];
  readDeclaration: () => { articles: Article[] };
  readConstitution: () => Constitution;
  declarationSections: (read: { articles: Article[] }) => Section[];
  constitutionSections: (read: Constitution) => Section[];
};
type Legi = {
  legiWork: (file: string, sha256: string, options: Record<string, unknown>) => { title: string; articles: Article[]; visas: string[]; signataires: string[] };
};
type Cc = { ccText: (html: string) => { blocks: ({ type: "heading"; text: string } | { type: "paragraph"; lines: string[] })[] } };
const script = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(`../../../scripts/${path}`, import.meta.url).href)) as T;
const mod = await script<Module>(`works/fr/${ID}.mjs`);
const { legiWork } = await script<Legi>("works/fr/_legi.mjs");
const { ccText } = await script<Cc>("works/fr/_cc-constitutions.mjs");
/** A text's letters and figures alone, œ read as the oe the DILA's older records type. */
const lettersOf = (text: string) => text.replace(/œ/g, "oe").replace(/Œ/g, "Oe").replace(/[^\p{L}\p{N}]/gu, "");
const declaration = mod.readDeclaration();
const constitution = mod.readConstitution();
const sections = [...mod.declarationSections(declaration), ...mod.constitutionSections(constitution)];
/** The article labels as the books set them, a line each. */
const articleLines = all.split("\n").filter((line) => /^Article (?:premier|1er|\d+(?:-\d+)?)$/.test(line));
/** The Conseil constitutionnel's pages of the two texts, where the build's cache holds them. */
const ccPage = (slug: string) => new URL(`../../../.cache/web/fr/cc/${slug}.html`, import.meta.url);
const CC_DECLARATION = ccPage("declaration-des-droits-de-l-homme-et-du-citoyen-de-1789");
const CC_CONSTITUTION = ccPage("texte-integral-de-la-constitution-du-4-octobre-1958-en-vigueur");
const ccLetters = (file: URL) =>
  ccText(readFileSync(file, "utf8"))
    .blocks.filter((block) => block.type === "paragraph")
    .flatMap((block) => (block.type === "paragraph" ? block.lines : []))
    .join(" ");

describe("La Constitution de 1958 et la Déclaration des droits de l'homme et du citoyen (constitution-de-1958)", () => {
  it("is the Déclaration in two sections, then the Constitution in a section for its préambule and one per titre", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Déclaration du 26 août 1789 des droits de l'homme et du citoyen", "Constitution du 4 octobre 1958"]);
    expect(book.sections.filter(([b]) => b === 0).map(([, label]) => label)).toEqual(["Préambule", "Articles 1er à 17"]);
    expect(labels).toHaveLength(20);
    expect(labels.slice(2, 4)).toEqual(["Préambule et article premier", "Titre premier\u00A0: De la souveraineté"]);
    expect(labels).toContain("Titre XI bis\u00A0: Le Défenseur des droits");
    expect(labels.at(-1)).toBe("Titre XVI\u00A0: De la révision");
    expect(sections.map(({ label }) => label)).toEqual(labels);
    // The books in order: every section of the Déclaration before any of the Constitution.
    const books = book.sections.map(([b]) => b);
    expect(books.every((b, i) => i === 0 || b >= books[i - 1])).toBe(true);
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, the DILA's credit, and the limit its one long sentence calls for", () => {
    expect(mod.default).toMatchObject({
      id: ID,
      title: "La Constitution de 1958 et la Déclaration des droits de l'homme et du citoyen",
      englishTitle: "The Constitution of 1958 and the Declaration of the Rights of Man and of the Citizen",
      language: "fr",
      author: "France",
      category: "history-documents",
      yearLabel: "1789 / 1958",
      joiner: "\n",
    });
    expect(mod.default.description).toBe(
      "La Déclaration des droits de l'homme et du citoyen de 1789, puis la Constitution de la Ve République telle qu'elle est en vigueur, de la formule qui la promulgue aux signatures de 1958.",
    );
    expect(mod.default.credit).toEqual({
      text: "DILA, base LEGI, fichier Freemium_legi_global_20261108-140000.tar.gz du 8 novembre 2026 (Licence Ouverte 2.0)",
      url: "https://echanges.dila.gouv.fr/OPENDATA/LEGI/Freemium_legi_global_20261108-140000.tar.gz",
    });
    expect(mod.default.caution).toBeUndefined();
    expect(mod.START_LIMIT).toBe(0.005);
  });

  it("opens on the Déclaration's préambule and closes on the signatures, every article in force once", () => {
    expect(texts[0]).toMatch(/^Les représentants du peuple français, constitués en Assemblée nationale, considérant que/);
    expect(texts.at(-1)).toMatch(/^Le Président de la République\u00A0: RENE COTY\nLe Président du Conseil des ministres, CHARLES DE GAULLE\n/);
    expect(texts.at(-1)).toMatch(/\nLe Ministre des Finances et des Affaires économiques, ANTOINE PINAY\.$/);
    expect(constitution.signatures).toHaveLength(12);
    // The Déclaration's 17 articles, and the Constitution's 108 in force with its article premier.
    expect(declaration.articles.map((a) => a.label)).toEqual(["Préambule", "Article 1er", ...Array.from({ length: 16 }, (_, i) => `Article ${i + 2}`)]);
    expect(constitution.articles).toHaveLength(109);
    expect(constitution.articles.slice(0, 3).map((a) => a.label)).toEqual(["Préambule", "Article premier", "Article 2"]);
    expect(constitution.articles.at(-1)!.label).toBe("Article 89");
    expect(articleLines).toHaveLength(17 + 108);
    expect(articleLines.slice(0, 17)).toEqual(["Article 1er", ...Array.from({ length: 16 }, (_, i) => `Article ${i + 2}`)]);
    expect(new Set(articleLines.slice(17)).size).toBe(108);
    // The articles of the Communauté and the transitional ones, repealed since 1958, are not in it.
    expect(articleLines).not.toContain("Article 78");
    expect(articleLines).not.toContain("Article 90");
  });

  it("sets the promulgation as three lines, and the préambule of 1958 under its heading", () => {
    expect(constitution.promulgation).toEqual([
      "Le Gouvernement de la République, conformément à la loi constitutionnelle du 3 juin 1958, a proposé,",
      "Le Peuple français a adopté,",
      "Le Président de la République promulgue la loi constitutionnelle dont la teneur suit\u00A0:",
    ]);
    const visas = legiWork(mod.CONSTITUTION.archive, mod.CONSTITUTION.sha256, {
      text: mod.CONSTITUTION.text,
      labels: Object.fromEntries(constitution.articles.map((a) => [a.num, a.label])),
    }).visas;
    expect(visas).toHaveLength(1);
    expect(lettersOf(constitution.promulgation.join(" "))).toBe(lettersOf(visas[0]));
    expect(() => mod.promulgationLines(["Le Peuple français a adopté."])).toThrow(/1 lines, not 3/);
    expect(all).toContain("dont la teneur suit\u00A0:\nPréambule\nLe Peuple français proclame solennellement");
    // The Déclaration's préambule has no heading: its print has none.
    expect(texts[0].split("\n")[0]).not.toBe("Préambule");
  });

  it("leaves out the DILA's note call, and sets the guillemets, œ, the items' dashes and the slips right", () => {
    expect(all).not.toMatch(/\(1\)|\[|\]|["“”]/);
    expect(all).toContain("sont menacés d'une manière grave et immédiate");
    expect(all).toContain("L'hymne national est la «\u202FMarseillaise\u202F».");
    expect(all).toContain("La devise de la République est «\u202FLiberté, Egalité, Fraternité\u202F».");
    expect(all).not.toMatch(/oeuvre/);
    expect(all).toContain("la mise en œuvre du principe énoncé");
    expect(all).toContain("l'application de l'article 49. A cette même fin");
    expect(all).toContain("au principe de subsidiarité. L'avis est adressé");
    // Art. 34, 74 and 77: every item of a list opens with its dash and a space.
    expect(all).not.toMatch(/^-\S/m);
    expect(all.match(/^- /gm)).toHaveLength(26);
    expect(all).toContain("La loi fixe les règles concernant\u00A0:\n- les droits civiques et les garanties fondamentales");
    // Art. 34's alinéa of 8 March 2024.
    expect(all).toContain("la liberté garantie à la femme d'avoir recours à une interruption volontaire de grossesse.");
  });

  it("ends every passage on a sentence or a clause, never on an abbreviation, with French spacing and paired guillemets", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "fr"), text).toBe(true);
      expect(mod.ABBREVIATION_END.test(text.trim()), text).toBe(false);
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(spacingFault(text, "fr"), text).toBeNull();
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text.normalize("NFC")).toBe(text);
    }
    // Only the clause after the semicolon at which the Déclaration's préambule is cut opens in lower case.
    const lower = texts.filter((text) => /^\p{Ll}/u.test(text));
    expect(lower.map((text) => text.slice(0, 22))).toEqual(["afin que les actes du "]);
    expect(lower.length / AS_CUT).toBeLessThanOrEqual(mod.START_LIMIT);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("keeps every heading, label and line of the two texts, in order", () => {
    const source = sections.flatMap(({ blocks }) => blocks.flatMap((block) => [...block.headings, ...block.lines])).join("\n");
    expect(lettersOf(all)).toBe(lettersOf(source));
  });

  it("reads each article as the DILA wrote it, but for the note call ERRATA takes out", () => {
    for (const [spec, read] of [
      [mod.DECLARATION, declaration],
      [mod.CONSTITUTION, constitution],
    ] as const) {
      const labelOf = Object.fromEntries(read.articles.map((article) => [article.num, article.label]));
      const raw = legiWork(spec.archive, spec.sha256, { text: spec.text, labels: labelOf });
      expect(raw.articles.map((article) => article.id)).toEqual(read.articles.map((article) => article.id));
      raw.articles.forEach((article, i) => {
        const clean = lettersOf(read.articles[i].lines.join(" "));
        // Art. 16's note call "(1)" is a figure; the other errata only set a space.
        if (article.id === "LEGIARTI000019241008") expect(lettersOf(article.lines.join(" ")).replace("menacés1", "menacés"), article.label).toBe(clean);
        else expect(lettersOf(article.lines.join(" ")), article.label).toBe(clean);
      });
    }
    expect(Object.keys(mod.DECLARATION.errata)).toEqual([]);
  });

  it.skipIf(!existsSync(CC_DECLARATION))("reads the Déclaration as the Conseil constitutionnel's page does, but for a capital", () => {
    const words = (text: string) => text.replace(/[\u00A0\u202F]/g, " ").split(/\s+/).filter(Boolean);
    const ours = words(declaration.articles.flatMap((a) => a.lines).join(" "));
    const theirs = words(ccLetters(CC_DECLARATION));
    expect(ours).toHaveLength(theirs.length);
    const differ = ours.map((word, i) => [word, theirs[i]]).filter(([a, b]) => a !== b);
    expect(differ).toEqual([["constitution.", "Constitution."]]);
  });

  it.skipIf(!existsSync(CC_CONSTITUTION))("reads the Constitution's letters as the Conseil constitutionnel's page does, but where the module says", () => {
    // Letters and figures alone, case and accents folded (the page's capitals and accents, its apostrophes, commas and
    // dashes are no letters): the page's own note under art. 88-5, and the six readings in which the module's header
    // says the page departs from LEGI by a word, are the only places where the two part.
    const fold = (text: string) => lettersOf(text).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    const note = fold("[cet article n'est pas applicable aux adhésions faisant suite à une conférence intergouvernementale dont la convocation a été décidée par le Conseil européen avant le 1er juillet 2004]");
    let ours = fold(constitution.articles.flatMap((a) => a.lines).join(" "));
    let theirs = fold(ccLetters(CC_CONSTITUTION));
    const readings = [
      // [LEGI, the page]: art. 7, 15, 16, 46, 54 and 69.
      ["demeureenfonctionsjusqua", "demeureenfonctionjusqua"],
      ["presidelesconseilsetcomites", "presidelesconseilsetlescomites"],
      ["sontmenacesdune", "sontmenaceesdune"],
      ["quapresdeclarationparleconseil", "quapresladeclarationparleconseil"],
      ["quapreslarevisiondelaconstitution", "quapresrevisiondelaconstitution"],
      ["lespropositionsdeloiquiluisontsoumis", "lespropositionsdeloisquiluisontsoumis"],
    ];
    expect(theirs.split(note)).toHaveLength(2);
    theirs = theirs.replace(note, "");
    for (const [legi, page] of readings) {
      expect(ours.split(legi), legi).toHaveLength(2);
      expect(theirs.split(page), page).toHaveLength(2);
      ours = ours.replace(legi, "<>");
      theirs = theirs.replace(page, "<>");
    }
    expect(ours).toBe(theirs);
  });
});
