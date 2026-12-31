// Décisions du Conseil constitutionnel (scripts/works/fr/decisions-du-conseil-constitutionnel.mjs): checks the built book
// file directly (public/books/decisions-du-conseil-constitutionnel.json), so it runs before the work is in the catalog,
// and compares it with the decisions the module reads from the vendored CONSTIT archive
// (scripts/sources/decisions-du-conseil-constitutionnel/constit.tar.gz), and, where they are cached, with the Conseil's
// own pages of the decisions (.cache/web/fr/cc/decisions/; that test is skipped without them). Rebuild with
//   node scripts/build-books.mjs --only=decisions-du-conseil-constitutionnel --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a decision, with the line break or the
// space the cut took out, so the checks on a decision's text compare its letters and figures alone.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "decisions-du-conseil-constitutionnel";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const labels = book.sections.map(([, label]) => label);
/** The text of a section: its passages joined with line breaks. */
const sectionText = (index: number) =>
  book.passages
    .filter(([section]) => section === index)
    .map(([, , text]) => text)
    .join("\n");
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;

type Decision = { id: string; date: string; number: string; nature: string; urlCc: string; lines: string[] };
type Module = {
  default: Record<string, unknown> & { credit: { text: string; url: string }; books: { title: string }[] };
  ARCHIVE: { file: string; sha256: string };
  DECISIONS: { id: string; cited: string; date: string }[];
  DUPLICATES: Record<string, string>;
  ERRATA: Record<string, [string, string][]>;
  REOPENED: number;
  CUT_LIMIT: number;
  START_LIMIT: number;
  ABBREVIATION_END: RegExp;
  loadConstit: () => Decision[];
};
const loadModule = () => load<Module>(`../../../scripts/works/fr/${ID}.mjs`);

/** Passages as cut, before any review. */
const AS_CUT = 1951;
/** The decisions, as the Conseil cites them, in the order of their dates. */
const LABELS = [
  "Décision n°\u00A062-20 DC du 6 novembre 1962",
  "Décision n°\u00A071-44 DC du 16 juillet 1971",
  "Décision n°\u00A074-54 DC du 15 janvier 1975",
  "Décision n°\u00A081-132 DC du 16 janvier 1982",
  "Décision n°\u00A084-181 DC du 11 octobre 1984",
  "Décision n°\u00A085-197 DC du 23 août 1985",
  "Décision n°\u00A092-308 DC du 9 avril 1992",
  "Décision n°\u00A093-325 DC du 13 août 1993",
  "Décision n°\u00A094-343/344 DC du 27 juillet 1994",
  "Décision n°\u00A099-412 DC du 15 juin 1999",
  "Décision n°\u00A099-419 DC du 9 novembre 1999",
  "Décision n°\u00A02004-505 DC du 19 novembre 2004",
  "Décision n°\u00A02010-1 QPC du 28 mai 2010",
  "Décision n°\u00A02010-14/22 QPC du 30 juillet 2010",
  "Décision n°\u00A02013-669 DC du 17 mai 2013",
  "Décision n°\u00A02018-717/718 QPC du 6 juillet 2018",
  "Décision n°\u00A02023-849 DC du 14 avril 2023",
  "Décision n°\u00A02023-863 DC du 25 janvier 2024",
];

describe("Décisions du Conseil constitutionnel (decisions-du-conseil-constitutionnel)", () => {
  it("is one book, a section for each of the eighteen decisions in the order of their dates", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Décisions du Conseil constitutionnel"]);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("gives its metadata in French, and credits the DILA's CONSTIT file as the Licence Ouverte asks", async () => {
    const work = (await loadModule()).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Décisions du Conseil constitutionnel",
      englishTitle: "Decisions of the French Constitutional Council",
      language: "fr",
      author: "Conseil constitutionnel",
      category: "history-documents",
      yearLabel: "1962–2024",
    });
    expect(work.description).toMatch(/^Dix-huit décisions qui ont fait la jurisprudence du Conseil constitutionnel, du référendum de 1962 à la loi sur l'immigration de 2024, /);
    expect(work.credit).toEqual({
      text: "DILA, base CONSTIT, fichier Freemium_constit_global_20261108-140000.tar.gz du 8 novembre 2026 (Licence Ouverte 2.0)",
      url: "https://echanges.dila.gouv.fr/OPENDATA/CONSTIT/Freemium_constit_global_20261108-140000.tar.gz",
    });
    expect(work.credit.text).not.toMatch(/^Source/);
    // An official born-digital text, measured against the Conseil's own: no caution.
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(book.books);
  });

  it("opens on the Conseil's refusal to judge the law of the 1962 referendum and closes on the day the 2024 decision was made public", () => {
    expect(texts[0].startsWith("Le Conseil constitutionnel,\nSaisi par le Président du Sénat, sur la base de l'article 61 2e alinéa, de la Constitution,")).toBe(true);
    expect(sectionText(0).endsWith("Article 2\u00A0:\nLa présente décision sera publiée au Journal officiel de la République française.")).toBe(true);
    expect(texts.at(-1)!.endsWith("MM. Jacques MÉZARD, François PILLET, Michel PINAULT et François SÉNERS.\nRendu public le 25 janvier 2024.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // Each decision opens on its own opening.
    expect(sectionText(1).startsWith("Le Conseil constitutionnel,\nSaisi le 1er juillet 1971 par le Président du Sénat")).toBe(true);
    expect(sectionText(15).startsWith("LE CONSEIL CONSTITUTIONNEL A ÉTÉ SAISI le 11 mai 2018 par la Cour de cassation")).toBe(true);
  });

  it("keeps the decisions' landmark sentences, their headings with what follows, and their dispositifs", () => {
    expect(passageWith("il y a lieu de ranger le principe de la liberté d'association")).toContain("2. Considérant qu'au nombre des principes fondamentaux reconnus par les lois de la République et solennellement réaffirmés par le préambule de la Constitution il y a lieu de ranger le principe de la liberté d'association\u202F;");
    expect(passageWith("une loi contraire à un traité ne serait pas, pour autant, contraire à la Constitution")).toContain("5. Considérant qu'une loi contraire à un traité ne serait pas, pour autant, contraire à la Constitution\u202F;");
    expect(passageWith("La devise de la République est")).toContain("«\u202FLa devise de la République est «\u202FLiberté, Égalité, Fraternité\u202F»\u202F»");
    // A heading never ends a passage: it opens the passage of what follows it, on a line of its own, where the reviews
    // join it to what comes before.
    expect(passageWith("La Charte européenne des langues régionales ou minoritaires comporte des clauses contraires")).toMatch(/(?:^|\n)DÉCIDE\u00A0:\nArticle premier\u00A0:\nLa Charte européenne/);
    for (const text of texts) {
      const last = text.split("\n").at(-1)!;
      expect(last, text).not.toMatch(/^(?:Décide|DÉCIDE|LE CONSEIL CONSTITUTIONNEL DÉCIDE|Article (?:premier|\d+(?:er)?))\u00A0:$|^- SUR .*\u00A0:$|^(?:Le|LE) (?:Conseil constitutionnel|CONSEIL CONSTITUTIONNEL),$/);
    }
  });

  it("leaves out the referrals, the government's observations and the record's references", () => {
    // The Président du Sénat's letter referring the 1971 law, and the note the referral of 74-54 DC carries.
    expect(all).not.toContain("J'ai l'honneur de vous faire connaître");
    expect(all).not.toContain("Note relative au texte voté par le Parlement");
    expect(all).not.toMatch(/Journal officiel du \d+ \p{L}+ \d{4}, page|JORF n°|ECLI\u00A0?:|Recueil, p\./u);
  });

  it("sets the record's typography as the corpus sets it, and puts its slips right from the Conseil's text", () => {
    expect(all).not.toMatch(/["\u2011\uE000-\uF8FF\u2060]/);
    expect(all).not.toContain("D É C I D E");
    expect(all).not.toContain(";—");
    // The Conseil's text where the base departs from it.
    expect(sectionText(11)).toContain("dans la mesure jugée strictement nécessaire par le tribunal");
    expect(sectionText(11)).toMatch(/principe de laïcité\u202F;[ \n]que, dans ces conditions/);
    expect(sectionText(4)).toContain("\u202F;\nQuant à l'ensemble de l'article 13\n56. Considérant");
    // A considérant's number stays with it, after a heading too.
    expect(passageWith("Quant à l'ensemble de l'article 13")).toMatch(/Quant à l'ensemble de l'article 13\n56\. Considérant qu'il ressort/);
    expect(sectionText(9)).toContain("LE CONSEIL CONSTITUTIONNEL,\nVu la Constitution du 4 octobre 1958\u202F;");
    expect(sectionText(16)).toMatch(/par une loi organique\.(?:\u202F»)?\n»\u202FSi l’Assemblée nationale ne s’est pas prononcée/);
    expect(sectionText(16)).toContain("des annexes\u00A0:\n»\u202F1° Présentant des éléments d’information");
    for (const slip of ["nécessairepar", ";que", "Le CONSEIL", "organique. «"]) expect(all, slip).not.toContain(slip);
    // The Conseil's own slips stay.
    expect(sectionText(13)).toContain("la loi du 1er févier 1994");
    // The 2010-14/22 decision's apostrophes are all curly.
    expect(sectionText(13)).not.toContain("'");
    // A nested quotation opens a second pair; a quotation of several paragraphs carries on with the guillemet de suite.
    expect(passageWith("le mot «\u202Fpersonne\u202F» désigne")).toContain("«\u202FDans la présente loi\u00A0: 1° le mot «\u202Fpersonne\u202F» désigne");
    expect(passageWith("»\u202FLes personnes convoquées par lui sont tenues de comparaître.")).toMatch(/^»\u202FLes personnes convoquées/m);
  });

  it("keeps the text clean: no markup, NFC, a card's length, every passage unique", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    expect(new Set(texts.map((text) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " "))).size).toBe(texts.length);
  });

  it("ends its passages on a sentence or a clause, never on an abbreviation, with French spacing and its guillemets paired", async () => {
    const { CUT_LIMIT, START_LIMIT, ABBREVIATION_END } = await loadModule();
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    // What is cut is cut at a comma, but for the three decisions that end on a signature or a list of the members who sat.
    expect(cut.filter((text) => !/,(?:\u202F»)?$/.test(text))).toHaveLength(3);
    const lower = texts.filter((text) => /^\p{Ll}/u.test(text) && !/^\p{Ll}\) /u.test(text));
    expect(lower.length / AS_CUT).toBeLessThan(START_LIMIT);
    for (const text of texts) {
      expect(text, text).not.toMatch(ABBREVIATION_END);
      // Nor on the number a considérant or a paragraph opens with.
      expect(text, text).not.toMatch(/(?:^|\n)\d{1,3}\.$/);
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it("keeps every word of each decision, in order, as the vendored records give it", async () => {
    const module = await loadModule();
    const decisions = module.loadConstit();
    expect(decisions.map((d) => d.id)).toEqual(module.DECISIONS.map((d) => d.id));
    expect(Object.keys(module.DUPLICATES)).toHaveLength(2);
    expect(module.REOPENED).toBe(79);
    for (const [s, decision] of decisions.entries()) {
      // "D É C I D E" is "DÉCIDE" letter for letter, and the errata's words are the Conseil's.
      expect(wordsOf(sectionText(s)), labels[s]).toBe(wordsOf(decision.lines.join("\n")));
    }
    // The archive holds the CONSTIT stock's files unchanged, as its manifest says.
    const { loadVendored } = await load<{ loadVendored: (file: string, sha256: string) => { manifest: { stock: string; stockSha256: string; ids: string[] } } }>("../../../scripts/works/fr/_dila.mjs");
    const { CONSTIT_STOCK } = await load<{ CONSTIT_STOCK: { file: string; sha256: string } }>("../../../scripts/works/fr/_dila-juri.mjs");
    const { manifest } = loadVendored(module.ARCHIVE.file, module.ARCHIVE.sha256);
    expect(manifest.stock).toBe(CONSTIT_STOCK.file);
    expect(manifest.stockSha256).toBe(CONSTIT_STOCK.sha256);
    expect(manifest.ids).toHaveLength(20);
  });

  const PAGES = new URL("../../../.cache/web/fr/cc/decisions/", import.meta.url);
  /** The named entities the Conseil's pages use. */
  const ENTITIES: Record<string, string> = { nbsp: " ", laquo: "«", raquo: "»", rsquo: "’", lsquo: "‘", hellip: "…", ndash: "–", mdash: "—", deg: "°", amp: "&", quot: '"', oelig: "œ", eacute: "é", egrave: "è", agrave: "à" };
  it.skipIf(!existsSync(new URL("2023863DC.htm", PAGES)))("agrees word for word with the Conseil's own pages, but where the module says", async () => {
    const decisions = (await loadModule()).loadConstit();
    for (const [s, decision] of decisions.entries()) {
      const html = readFileSync(new URL(decision.urlCc.split("/").at(-1)!, PAGES), "utf8");
      const field = /field--name-field-contenu-original[^>]*>([\s\S]*?)<\/div>/.exec(html)![1];
      const page = field.replace(/<[^>]+>/g, " ").replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, name: string) => {
        if (name.startsWith("#")) return String.fromCodePoint(name[1] === "x" || name[1] === "X" ? parseInt(name.slice(2), 16) : Number(name.slice(1)));
        expect(Object.keys(ENTITIES), entity).toContain(name);
        return ENTITIES[name];
      });
      // The page ends on the Journal officiel's reference, the Recueil's page and the ECLI, which are not the decision's.
      const pageWords = wordsOf(page.replace(/\s(?:Journal officiel du \d{1,2}(?:er)? \p{L}+ ?\d{4}, page|JORF (?:n°\s?\d+ )?du \d)[\s\S]*$/u, ""));
      let ours = wordsOf(sectionText(s));
      // The base numbers the considérants of 99-412 DC, which the page does not.
      if (decision.number === "99-412") ours = ours.replace(/(\d{1,2})(Considérant)/g, "$2");
      expect(ours.toLowerCase(), labels[s]).toBe(pageWords.toLowerCase());
    }
  });
});
