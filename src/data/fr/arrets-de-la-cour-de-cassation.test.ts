// Arrêts de la Cour de cassation (scripts/works/fr/arrets-de-la-cour-de-cassation.mjs): checks the built book file
// directly (public/books/arrets-de-la-cour-de-cassation.json), so it runs before the work is in the catalog, and
// compares it with the judgments the module reads from the vendored CASS archive
// (scripts/sources/arrets-de-la-cour-de-cassation/cass.tar.gz). Rebuild with
//   node scripts/build-books.mjs --only=arrets-de-la-cour-de-cassation --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a judgment, with the line break or the
// space the cut took out, so the checks on a judgment's text compare its letters and figures alone.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "arrets-de-la-cour-de-cassation";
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

type Decision = { id: string; label: string; lines: string[] };
type Module = {
  default: Record<string, unknown> & { credit: { text: string; url: string }; books: { title: string }[] };
  ARCHIVE: { file: string; sha256: string };
  STOCK_SHA256: string;
  DECISIONS: { id: string; label: string; head?: string[]; drop?: string[]; annex?: string }[];
  ERRATA: Record<string, [string, string][]>;
  CUT_LIMIT: number;
  START_LIMIT: number;
  loadCass: () => Decision[];
};
const loadModule = () => load<Module>(`../../../scripts/works/fr/${ID}.mjs`);

/** Passages as cut, before any review: a short work. */
const AS_CUT = 102;
/** The judgments, cited by formation, date and pourvoi, in the order of their dates. */
const LABELS = [
  "Chambres réunies, 13 février 1930",
  "Chambres réunies, 2 décembre 1941",
  "Assemblée plénière, 29 mars 1991, n°\u00A089-15.231",
  "Chambre commerciale, 22 octobre 1996, n°\u00A093-18.632",
  "Assemblée plénière, 25 février 2000, n°\u00A097-17.378 et 97-20.152",
  "Assemblée plénière, 17 novembre 2000, n°\u00A099-13.701",
  "Assemblée plénière, 15 avril 2011, n°\u00A010-17.049",
  "Assemblée plénière, 28 juin 2019, n°\u00A019-17.330 et 19-17.342",
];

describe("Arrêts de la Cour de cassation (arrets-de-la-cour-de-cassation)", () => {
  it("is one book, a section for each of the eight judgments in the order of their dates, a short work", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Arrêts de la Cour de cassation"]);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    // A short work: at least 100 passages as cut, which the reviews may join down to 40% of.
    expect(AS_CUT).toBeGreaterThanOrEqual(100);
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("gives its metadata in French, and credits the DILA's CASS file as the Licence Ouverte asks", async () => {
    const work = (await loadModule()).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Arrêts de la Cour de cassation",
      englishTitle: "Judgments of the French Court of Cassation",
      language: "fr",
      author: "Cour de cassation",
      category: "history-documents",
      yearLabel: "1930–2019",
    });
    expect(work.description).toMatch(/^Huit arrêts qui ont fait la jurisprudence de la Cour de cassation, /);
    expect(work.credit).toEqual({
      text: "DILA, base CASS, fichier Freemium_cass_global_20261108-140000.tar.gz du 8 novembre 2026 (Licence Ouverte 2.0)",
      url: "https://echanges.dila.gouv.fr/OPENDATA/CASS/Freemium_cass_global_20261108-140000.tar.gz",
    });
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(book.books);
  });

  it("opens where the Court speaks in 1930 and closes on the 2019 judgment's last line", () => {
    expect(texts[0].startsWith("LA COUR,\nStatuant toutes chambres réunies\u202F;\nOuï, aux audiences publiques des 12 et 13 février 1930,")).toBe(true);
    expect(sectionText(0).endsWith("Par ces motifs,\nCASSE,")).toBe(true);
    expect(texts.at(-1)!).toMatch(/\n/);
    expect(texts.at(-1)!.endsWith(
      "\nAinsi fait et jugé par la Cour de cassation, siégeant en assemblée plénière, et prononcé le vingt-huit juin deux mille dix-neuf par mise à disposition de l'arrêt au greffe de la Cour, les parties en ayant été préalablement avisées.",
    )).toBe(true);
    // A short work's first and last passages lie within 2% of its ends.
    expect(book.passages[0][1]).toBeLessThanOrEqual(2);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(98);
    expect(sectionText(6).startsWith("LA COUR DE CASSATION, siégeant en ASSEMBLÉE PLÉNIÈRE, a rendu l'arrêt suivant\u00A0:\nStatuant sur le pourvoi formé par Mme X...,")).toBe(true);
    expect(sectionText(7).startsWith("RÉPUBLIQUE FRANÇAISE\nAU NOM DU PEUPLE FRANÇAIS\nLA COUR DE CASSATION, siégeant en ASSEMBLÉE PLÉNIÈRE, a rendu l'arrêt suivant\u00A0:\nI - Statuant sur le pourvoi n° 19-17.330 formé par\u00A0:")).toBe(true);
  });

  it("keeps the judgments' attendus de principe", () => {
    expect(passageWith("ne peut être détruite que par la preuve d'un cas fortuit ou de force majeure")).toMatch(/\nVu l'article 1384, alinéa 1er, du Code civil\u202F;\nAttendu que la présomption de responsabilité établie par cet article/);
    expect(passageWith("n'en avait plus la garde")).toContain("privé de l'usage, de la direction et du contrôle de sa voiture, n'en avait plus la garde");
    expect(passageWith("devait être réputée non écrite")).toContain("la clause limitative de responsabilité du contrat, qui contredisait la portée de l'engagement pris, devait être réputée non écrite");
    expect(passageWith("n'engage pas sa responsabilité à l'égard des tiers le préposé").endsWith(
      "\nAttendu que n'engage pas sa responsabilité à l'égard des tiers le préposé qui agit sans excéder les limites de la mission qui lui a été impartie par son commettant\u202F;",
    )).toBe(true);
    expect(passageWith("sans attendre d'être attaqués devant elle")).toContain("Attendu que les Etats adhérents à cette Convention sont tenus de respecter les décisions de la Cour européenne des droits de l'homme");
  });

  it("leaves out the record's headings, the moyens annexés and the judgments the module leaves out", () => {
    for (const left of ["CASSATION, sur le pourvoi", "ARRET", "P+B+R+I", "Pourvoi n° P 10-17.049", "COUR DE CASSATION LM", "Cassation sans renvoi", "M. LOUVEL, premier président", "R É P U B L I Q U E"]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).not.toMatch(/MOYENS? ANNEXES?|Moyens? produits? par|PREMIER MOYEN DE CASSATION|AUX MOTIFS QUE|ALORS, D'UNE PART/);
    // The judgments of 24 May 1975 (in capitals) and 21 July 1982 (its quotations left open), and the procureur général's
    // three appeals of 2011.
    expect(all).not.toMatch(/JACQUES VABRE|SOCIETE WEIGEL|évèvement|événement constituant un cas de force majeure|procureur général près la cour d'appel de Rennes, parquet général/);
  });

  it("sets the record's typography as the corpus sets it and puts its slips right", () => {
    expect(all).not.toMatch(/["\u2011\uE000-\uF8FF\u2060]/);
    expect(all).not.toContain(";—");
    expect(passageWith("Aux Galeries Belfortaises")).toContain("la Société «\u202FAux Galeries Belfortaises\u202F» a renversé");
    expect(sectionText(6)).toContain("Mme X... a soutenu qu'elle n'avait pas bénéficié");
    expect(sectionText(6)).toContain("alors que Mme X... n'avait eu accès à un avocat");
    expect(all).not.toMatch(/X\.{4}/);
    // The base's pseudonyms stay as it gives them.
    expect(sectionText(7)).toContain("1°/ à M. Z... V...,\n2°/ à Mme K... S..., épouse V..., tous deux domiciliés [...],");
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

  it("ends its passages on a sentence or a clause, never on an abbreviation or a name's dots, with French spacing and its guillemets paired", async () => {
    const { CUT_LIMIT, START_LIMIT } = await loadModule();
    const { ABBREVIATION_END } = await load<{ ABBREVIATION_END: RegExp }>("../../../scripts/works/fr/decisions-du-conseil-constitutionnel.mjs");
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    // What is not cut at a comma is a record's own end: "REJETTE le pourvoi" (29 March 1991); "CASSE," (1930) ends on one.
    expect(cut.filter((text) => !/,$/.test(text)).map((text) => text.split("\n").at(-1))).toEqual(["REJETTE le pourvoi"]);
    const lower = texts.filter((text) => /^\p{Ll}/u.test(text) && !/^\p{Ll}\) /u.test(text));
    expect(lower.length / AS_CUT).toBeLessThan(START_LIMIT);
    for (const text of texts) {
      expect(text, text).not.toMatch(ABBREVIATION_END);
      expect(text, text).not.toMatch(/\p{Lu}\.\.\.$/u);
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it("keeps every word of each judgment, in order, from where the Court speaks to its end", async () => {
    const module = await loadModule();
    const decisions = module.loadCass();
    expect(decisions.map((d) => d.id)).toEqual(module.DECISIONS.map((d) => d.id));
    expect(decisions.map((d) => d.label)).toEqual(LABELS);
    for (const [s, decision] of decisions.entries()) {
      // "R É P U B L I Q U E F R A N Ç A I S E" is "RÉPUBLIQUE FRANÇAISE" letter for letter.
      expect(wordsOf(sectionText(s)), labels[s]).toBe(wordsOf(decision.lines.join("\n")));
    }
    // The archive holds the CASS stock's files unchanged, as its manifest says.
    const { loadVendored } = await load<{ loadVendored: (file: string, sha256: string) => { manifest: { stock: string; stockSha256: string; ids: string[] } } }>("../../../scripts/works/fr/_dila.mjs");
    const { manifest } = loadVendored(module.ARCHIVE.file, module.ARCHIVE.sha256);
    expect(manifest.stock).toBe("Freemium_cass_global_20261108-140000.tar.gz");
    expect(manifest.stockSha256).toBe(module.STOCK_SHA256);
    expect(manifest.ids).toEqual(module.DECISIONS.map((d) => d.id));
  });
});
