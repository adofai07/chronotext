// La Constitution de 1958 et la Déclaration des droits de l'homme et du citoyen: two books, the Déclaration des droits
// de l'homme et du citoyen of 26 August 1789, which the Constitution's préambule names first among the principles the
// French people proclaims its attachment to, then the Constitution of 4 October 1958 as it is in force, from the
// formula that promulgated it to the signatures under it.
//
// Source: the DILA's LEGI base (the consolidated codes and laws Légifrance serves), read from its full stock,
// Freemium_legi_global_20261108-140000.tar.gz of 8 November 2026 (https://echanges.dila.gouv.fr/OPENDATA/LEGI/;
// 1,260,809,118 bytes, SHA-256 90c9dc4a0a362943eef055881f00a727ac5d5f08fb9b4ec472e9da6da572bda2, STOCK in
// code-penal.mjs). Both texts were taken out of it once, unchanged, with scripts/works/fr/_legi.mjs (their entries in
// LEGI_EXTRACTS), each article version in force on the stock's own day (LEGI_AS_OF, 8 November 2026), and vendored
// under scripts/sources/constitution-de-1958/: the Déclaration (LEGITEXT000006071192, kept under the JORFTEXT of its
// publication, JORFTEXT000000697056; its préambule and 17 articles) as legi-LEGITEXT000006071192.tar.gz, and the
// Constitution (LEGITEXT000006071194, under JORFTEXT000000571356; 17 sections, 109 articles) as
// legi-LEGITEXT000006071194.tar.gz, each pinned by SHA-256 below and checked on every build with its manifest. The
// Licence Ouverte 2.0 lets anyone redistribute the files, crediting the DILA with the file's URL, name and date
// (`credit`, LEGI_CREDIT in code-penal.mjs).
//
// Edition: the texts as the law now holds them, which is why LEGI and not a print is the source. The Constitution is
// the consolidated text in force, every revision from 1960 to the one of 8 March 2024 (art. 34's alinéa on the liberté
// of recourse to an interruption volontaire de grossesse) taken in, and the articles repealed since 1958 (those of the
// Communauté, the transitional ones) left out, as they are no longer in it. The Déclaration is LEGI's text, in modern
// spelling and capitals ("reconnaît", "talents", "constitution"), as the law cites it, not the print of 1789; the
// Conseil constitutionnel's page of it (_cc-constitutions.mjs) reads word for word the same but for "Constitution" in
// art. 16. The Constitution was read against the Conseil's page of the text in force (revision of 8 March 2024), word
// by word and mark by mark (letters and figures, punctuation, capitals and accents): beyond capitals and accents, they
// part in 45 places. 26 are the dash of an item of a list, which LEGI runs into its first word (below); three are
// LEGI's slips, set right (ERRATA): a space left out after a full stop in art. 51 ("de l'article 49.A cette même fin")
// and in art. 88-6 ("de subsidiarité.L'avis"), and the call "(1)" of a note of the DILA's in art. 16; two are only the
// page's curly apostrophes, and one its own bracketed note under art. 88-5. The other 13 are readings in which the two
// differ by a word or a mark and no print was at hand to settle them, and LEGI's stay: the page's "Saint Barthélemy"
// (art. 72-3), "propositions de lois" (art. 69), "les conseils et les comités" (art. 15), "en fonction" (art. 7),
// "qu'après la déclaration" (art. 46) and "qu'après révision" (art. 54), "compte rendu" (art. 33), "suivantes." for
// "suivantes :" (art. 46), and five commas. The capitals and accents stay LEGI's (Peuple, Etat, Assemblées, where the
// page writes peuple, État, assemblées). Art. 16 keeps "menacés", the spelling the Journal officiel printed and the law
// still reads, though the DILA's note says that "menacées" was meant.
//
// What each book keeps: the Déclaration's préambule ("Les représentants du peuple français…") and its 17 articles; the
// Constitution's promulgation (VISAS: "Le Gouvernement de la République, conformément à la loi constitutionnelle du 3
// juin 1958, a proposé," and so on, which LEGI runs into one line and the Journal officiel sets as three: each is a
// line here, every character kept), its préambule, the article premier set before the titres, every article in force
// under its sixteen titres and the titre XI bis, and the signatures of René Coty and of Charles de Gaulle's ministers
// as LEGI writes them (SIGNATAIRES: "Le Président de la République : RENE COTY" …). Each article is labelled as French
// law cites it and as the text names it: "Article 2", "Article 34-1"; the Constitution's first "Article premier", as
// the Constitution heads it ("ARTICLE PREMIER"), and the Déclaration's "Article 1er", as the Conseil heads it and the
// law cites it. Each alinéa and each item of a list is a line of its own. Left out: the DILA's notes (NOTA: when a
// revision comes into force, the misspelling of art. 16), which are not the text and which _legi.mjs never reads, and
// the note's call in art. 16; the line of the place and date of signature, which LEGI does not hold; and the other
// texts the préambule names (the préambule of 1946, the Charte de l'environnement of 2004), which are texts of their
// own.
//
// Typography, as the corpus normalises it (README, French conventions; readCode in code-penal.mjs): LEGI's straight
// quotation marks set apart by spaces (art. 2: " Marseillaise ") become « »; its "oe" becomes œ (every "oeu": "mise en
// œuvre"); the dash of each item of a list is set apart from its first word ("-les droits civiques" is "- les droits
// civiques", as the Conseil sets it: ERRATA, art. 34, 74 and 77); French spacing is set on every line. The capitals
// keep LEGI's accents (Etat, Egalité) and the signatures their capitals (RENE COTY).
//
// Books and sections: one book per text, titled as LEGI titles it ("Déclaration du 26 août 1789 des droits de l'homme
// et du citoyen", without its stop, and "Constitution du 4 octobre 1958"). The Déclaration in two sections, its
// "Préambule" and its "Articles 1er à 17"; the Constitution in one section for the promulgation, the préambule and the
// article premier ("Préambule et article premier") and then one per titre, as LEGI heads it ("Titre premier : De la
// souveraineté", "Titre XI bis : Le Défenseur des droits"), the signatures closing the last. The préambule of 1958 has
// its heading, "Préambule", as a line, as the Journal officiel heads it; the Déclaration's has none, as its print has
// none.
//
// Passages: each section is grouped by groupStatute bound to French, through codeUnits in code-penal.mjs: cut between
// articles where it can, then before an alinéa, then between the items of a list; an article's label stays with its
// text, a line that introduces a list (art. 34's "La loi fixe les règles concernant :") with the list, the promulgation
// with the préambule, and the signatures are a block of their own, so that the last passage holds them whole. A line
// longer than a card is cut at its sentences, and a sentence longer than CLAUSE_PIECE at its clauses (; or :), else at
// a comma: the Déclaration's préambule opens with one sentence of some 840 characters. A passage that would repeat
// another word for word is cut again with a neighbour (uniqueUnits), and a quotation a cut parts is closed and
// reopened. The two texts come to 243 passages, fewer than the 250 of a full text, in 20 sections: a short work
// (SHORT_WORKS in src/data/books.test.ts; `node scripts/check-book.mjs constitution-de-1958 --lang=fr --short`).

import { fileURLToPath } from "node:url";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { ABBREVIATION_END, LEGI_CREDIT, PASSAGE_END, codeUnits, readCode } from "./code-penal.mjs";
import { legiWork } from "./_legi.mjs";

export { PASSAGE_END, ABBREVIATION_END };

const ID = "constitution-de-1958";

const archive = (text) => fileURLToPath(new URL(`../../sources/${ID}/legi-${text}.tar.gz`, import.meta.url));

/** The Déclaration in LEGI and its vendored archive. Its préambule has no label line (see the header). */
export const DECLARATION = {
  work: ID,
  text: "LEGITEXT000006071192",
  archive: archive("LEGITEXT000006071192"),
  sha256: "c663f54191e1f01e730b14bc7911e7f95f8de85a2e4bef541cef7478d72ce3d0",
  parts: null,
  labels: (num) => ({ PREAMBULE: "Préambule", 1: "Article 1er" })[num] ?? null,
  errata: {},
};

/**
 * The Constitution in LEGI and its vendored archive, the labels of its préambule and its article premier, and the
 * slips and the DILA's note call set right in its raw HTML, by article (see the header), each matched as many times
 * as it says.
 */
export const CONSTITUTION = {
  work: ID,
  text: "LEGITEXT000006071194",
  archive: archive("LEGITEXT000006071194"),
  sha256: "77e31fca9b90c1741aeb08bd7d7e121d6bb5186899525a4791c71be210857f05",
  parts: null,
  labels: (num) => ({ PREAMBULE: "Préambule", 1: "Article premier" })[num] ?? null,
  errata: {
    // 16: the call of the DILA's note on "menacés" (its NOTA).
    LEGIARTI000019241008: [[" menacés (1) d'une", " menacés d'une"]],
    // 34, 74, 77: the dash of each item of a list run into its first word.
    LEGIARTI000049255019: [["<p>-", "<p>- ", 14]],
    LEGIARTI000006527587: [["<br/>-", "<br/>- ", 8]],
    LEGIARTI000006527602: [["<br/>-", "<br/>- ", 4]],
    // 51 and 88-6: no space after the full stop.
    LEGIARTI000006527532: [["l'article 49.A cette", "l'article 49. A cette"]],
    LEGIARTI000019240659: [["subsidiarité.L'avis", "subsidiarité. L'avis"]],
  },
};

/** The books' titles, as LEGI titles the texts (the Déclaration's without the stop of its TITREFULL). */
export const DECLARATION_TITLE = "Déclaration du 26 août 1789 des droits de l'homme et du citoyen";
export const CONSTITUTION_TITLE = "Constitution du 4 octobre 1958";

/** The sections that hold no titre of the Constitution, and the Déclaration's two. */
export const FIRST_SECTION = "Préambule et article premier";
export const DECLARATION_SECTIONS = ["Préambule", "Articles 1er à 17"];

/**
 * The promulgation as the Journal officiel sets it, a line for each of its three clauses, where LEGI runs them into
 * one: the line is parted before "Le Peuple français" and "Le Président de la République", every character kept but
 * the two spaces that become line breaks. Throws unless it gives three lines.
 */
export function promulgationLines(visas) {
  const lines = visas.flatMap((line) => line.split(/(?<=,) (?=Le (?:Peuple français|Président de la République) )/u));
  if (lines.length !== 3) throw new Error(`${ID}: the promulgation reads as ${lines.length} lines, not 3: ${JSON.stringify(visas)}`);
  return lines.map(frenchSpacing);
}

/** The Déclaration as read from its archive (readCode in code-penal.mjs): { articles }. */
export function readDeclaration() {
  const read = readCode(DECLARATION);
  const nums = read.articles.map((article) => article.num);
  const expected = ["PREAMBULE", ...Array.from({ length: 17 }, (_, i) => String(i + 1))];
  if (JSON.stringify(nums) !== JSON.stringify(expected)) throw new Error(`${ID}: the Déclaration's articles are ${nums.join(", ")}`);
  if (read.articles.some((article) => article.path.length)) throw new Error(`${ID}: the Déclaration has sections`);
  return read;
}

/**
 * The Constitution as read from its archive: { articles, promulgation, signatures }, `articles` readCode's (labels,
 * guillemets, œ, French spacing, the errata applied), `promulgation` the VISAS as three lines and `signatures` the
 * SIGNATAIRES, a line for each, French spacing set.
 */
export function readConstitution() {
  const read = readCode(CONSTITUTION);
  const labels = Object.fromEntries(read.articles.map((article) => [article.num, article.label]));
  const { visas, signataires } = legiWork(CONSTITUTION.archive, CONSTITUTION.sha256, { text: CONSTITUTION.text, labels, errata: CONSTITUTION.errata });
  if (!signataires.length) throw new Error(`${ID}: no signatures`);
  return { ...read, promulgation: promulgationLines(visas), signatures: signataires.map(frenchSpacing) };
}

/** A block for groupStatute: an article's label (unless `bare`) and its lines. */
const block = (article, { bare = false } = {}) => ({ id: article.id, headings: bare ? [] : [article.label], lines: article.lines });

/** The Déclaration's sections: its préambule (no label line) and its articles. */
export function declarationSections(read) {
  const [preamble, ...articles] = read.articles;
  return [
    { book: DECLARATION_TITLE, label: DECLARATION_SECTIONS[0], blocks: [block(preamble, { bare: true })] },
    { book: DECLARATION_TITLE, label: DECLARATION_SECTIONS[1], blocks: articles.map((article) => block(article)) },
  ];
}

/**
 * The Constitution's sections: the promulgation, the préambule and the article premier, which no titre holds; then one
 * per titre, labelled with its heading (stop taken off), the signatures a block of their own closing the last. Throws
 * on an article outside a titre after the first titre, and on a titre that comes twice.
 */
export function constitutionSections(read) {
  const sections = [{ book: CONSTITUTION_TITLE, label: FIRST_SECTION, blocks: [{ id: "VISAS", headings: [], lines: read.promulgation }] }];
  for (const article of read.articles) {
    if (article.path.length > 1) throw new Error(`${ID}: ${article.label} lies under more than a titre`);
    const label = article.path.length ? article.path[0].title.replace(/\.$/, "") : FIRST_SECTION;
    if (sections.at(-1).label !== label) {
      if (sections.some((section) => section.label === label)) throw new Error(`${ID}: the section "${label}" comes twice`);
      sections.push({ book: CONSTITUTION_TITLE, label, blocks: [] });
    }
    sections.at(-1).blocks.push(block(article));
  }
  sections.at(-1).blocks.push({ id: "SIGNATAIRES", headings: [], lines: read.signatures });
  return sections;
}

/**
 * The share of the passages that may open in lower case, for the corpus tests: the clause after the semicolon at which
 * the Déclaration's préambule, one sentence longer than a card, is cut ("afin que les actes du pouvoir législatif…"),
 * 1 of the 243 passages as cut (0.41%). No passage ends inside a sentence: each ends on a sentence or a clause (; or
 * :), the signatures on the full stop after the last of them, as the corpus's own rule for French reads it, so the
 * work needs no ends of its own.
 */
export const START_LIMIT = 0.005;

export default {
  id: ID,
  title: "La Constitution de 1958 et la Déclaration des droits de l'homme et du citoyen",
  englishTitle: "The Constitution of 1958 and the Declaration of the Rights of Man and of the Citizen",
  language: "fr",
  author: "France",
  category: "history-documents",
  yearLabel: "1789 / 1958",
  description:
    "La Déclaration des droits de l'homme et du citoyen de 1789, puis la Constitution de la Ve République telle qu'elle est en vigueur, de la formule qui la promulgue aux signatures de 1958.",
  credit: LEGI_CREDIT,
  joiner: "\n",
  books: [
    { title: DECLARATION_TITLE, load: () => readDeclaration(), units: (read, helpers) => codeUnits(declarationSections(read), helpers, `${ID} (1789)`) },
    { title: CONSTITUTION_TITLE, load: () => readConstitution(), units: (read, helpers) => codeUnits(constitutionSections(read), helpers, `${ID} (1958)`) },
  ],
};
