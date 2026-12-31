// Code du travail, partie législative: France's labour code in force, the code that the ordonnance n° 2007-329 of
// 12 March 2007 recodified (ratified by the loi n° 2008-67 of 21 January 2008, in force since 1 May 2008), with every
// amendment since: its chapitre préliminaire on social dialogue and its eight parties, from individual and collective
// labour relations, working time, wages and profit-sharing, health and safety at work, employment and vocational
// training to the provisions particular to certain trades and the enforcement of labour law.
//
// Source: the DILA's LEGI base, read from its full stock, Freemium_legi_global_20261108-140000.tar.gz of 8 November
// 2026 (https://echanges.dila.gouv.fr/OPENDATA/LEGI/; SHA-256 STOCK.sha256 in code-penal.mjs). The code
// (LEGITEXT000006072050) was taken out of it once, unchanged, with scripts/works/fr/_legi.mjs, its partie législative
// alone, each section and article version in force on the stock's own day (8 November 2026), and vendored as
// scripts/sources/code-du-travail/legi-LEGITEXT000006072050.tar.gz (2,170 sections, 4,399 articles; SHA-256 in CODE
// below, checked on every build with the archive's manifest). The text is the code as it stood on that day. The
// Licence Ouverte 2.0 lets anyone redistribute the files, crediting the DILA with the file's URL, name and date
// (`credit`).
//
// Edition and scope: the partie législative, the code as Parliament enacts it (articles L). Its partie réglementaire
// (the articles R and D, decrees) is left out: it would nearly treble the work. So is the "Partie législative
// ancienne", the old code's provisions still in force that LEGI keeps apart, which is no part of the code of 2007.
//
// What is kept and left out, the typography and the passages: as the Code pénal's (code-penal.mjs, whose reader of
// the LEGI codes this module uses): every article in force under its headings, labelled "Article L1234-9", each
// alinéa and item a line; the DILA's notes (NOTA) left out, and what the DILA writes into the text itself (ERRATA in
// CODE, each of which must match once): its notes in square brackets on the decisions of the Conseil constitutionnel
// ("[Dispositions déclarées non conformes à la Constitution par la décision …]": two items of art. L5311-8's list
// and one of L5311-11's, which the Conseil struck out whole, and words struck out of arts. L5312-1 and L7342-9), and
// its calls of a note ("(1)", arts. L5132-11 and L5134-30-1), with the space before them. Art. L7122-16's fourth item
// opens "IV ‒ " where its others open "I.-", and is set as they are ("IV. – "). Art. L1235-3 sets its scales of
// indemnities in two tables, read row by row, each row a line, its cells joined by a spaced en dash ("2 – 3 – 3,5":
// the years of service, the least and the most months of salary). The guillemets that LEGI types as straight
// quotation marks or as “ ” become « », its "oe" œ.
//
// Books and sections: one book per division of the partie législative, as LEGI heads them: the "Chapitre
// préliminaire : Dialogue social", which stands before them, and the eight parties ("Première partie : Les relations
// individuelles de travail" …); one section per titre, cited with its livre as French cites the code ("Livre II, titre
// III : Rupture du contrat de travail à durée indéterminée"), or per livre where a livre has no titres. The headings
// below (chapitres, sections, sous-sections, paragraphes) are lines of the text, each set once.
//
// Passages: groupStatute through codeUnits (code-penal.mjs), which cuts between articles where it can, then before an
// alinéa, then between items; a line longer than a card at its sentences, a sentence at its clauses (; and :), and
// one with neither at a comma (CUT_LIMIT); a passage that would repeat another word for word is cut again with a
// neighbour (uniqueUnits), and a quotation a cut parts is closed and reopened.

import { fileURLToPath } from "node:url";
import { ABBREVIATION_END, LEGI_CREDIT, PASSAGE_END, codeBook } from "./code-penal.mjs";

export { PASSAGE_END, ABBREVIATION_END };

const ID = "code-du-travail";

/** A Conseil constitutionnel note of the DILA's, as its text sets it. */
const struck = (decision, stop = "") => `[Dispositions déclarées non conformes à la Constitution par la décision du Conseil constitutionnel n° ${decision}${stop}]`;
const DC_2023 = "2023-858 DC du 14 décembre 2023";

/** The code in LEGI and its vendored archive, and the errata (see the header). */
export const CODE = {
  work: ID,
  text: "LEGITEXT000006072050",
  archive: fileURLToPath(new URL("../../sources/code-du-travail/legi-LEGITEXT000006072050.tar.gz", import.meta.url)),
  sha256: "7ea4ef1da90a0dbd71224ae531faf4d93b360e9102ecf2b7e6cc29d6190466bd",
  parts: ["Partie législative"],
  errata: {
    // L5132-11
    LEGIARTI000018764871: [["l'article L. 2212-1 (1) dès", "l'article L. 2212-1 dès"]],
    // L5134-30-1
    LEGIARTI000028417835: [["du travail. (1)</p>", "du travail.</p>"]],
    // L5311-8: its 4° and 7°, struck out whole.
    LEGIARTI000048585390: [
      [`<br/>${struck(DC_2023, ".")} <br/>\n`, ""],
      [`<br/>${struck(DC_2023, ".")}</p>`, "</p>"],
    ],
    // L5311-11: its 1°, struck out whole.
    LEGIARTI000048585448: [[`<br/>${struck(DC_2023, ".")} <br/>\n`, ""]],
    // L5312-1
    LEGIARTI000053606086: [[` ${struck(DC_2023)}`, ""]],
    // L7122-16
    LEGIARTI000038723946: [["IV ‒ Sous réserve", "IV.-Sous réserve"]],
    // L7342-9
    LEGIARTI000039678037: [[` ${struck("2019-794 DC du 20 décembre 2019")}`, ""]],
  },
};

/** The layout: a book per division of the partie législative, a section per titre (with its livre). */
export const LAYOUT = { firstBook: "Chapitre préliminaire : Dialogue social", bookLevel: 1, sectionDepth: 2 };

/**
 * The share of the passages that may end inside a sentence, for the corpus tests and `node scripts/check-book.mjs
 * code-du-travail --lang=fr --ends=<PASSAGE_END.source> --cut-limit=<CUT_LIMIT>`: a sentence longer than a card with
 * no semicolon or colon to cut at is cut at a comma, and so is a passage repeated word for word that no line or
 * sentence end parts from its neighbours : 90 of the 7,596 passages as cut (1.18%).
 */
export const CUT_LIMIT = 0.013;
/** The share of the passages that may open in lower case: those after such a cut, or after a clause cut at ; or : (110, 1.45%). */
export const START_LIMIT = 0.016;

export default {
  id: ID,
  title: "Code du travail",
  englishTitle: "Labour Code",
  language: "fr",
  author: "France",
  category: "history-documents",
  yearLabel: "2007",
  description:
    "Du contrat de travail et de sa rupture aux syndicats, à la négociation collective, à la durée du travail, au salaire, à la santé au travail et à la formation professionnelle, le droit du travail français dans la partie législative de son code en vigueur.",
  credit: LEGI_CREDIT,
  joiner: "\n",
  books: [codeBook(CODE, LAYOUT)],
};
