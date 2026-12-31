// Code de procédure pénale, partie législative: France's code of criminal procedure in force, the code that the loi
// n° 57-1426 of 31 December 1957 and the ordonnance n° 58-1296 of 23 December 1958 enacted (in force since 2 March
// 1959), with every amendment since: its article préliminaire, its titre préliminaire on the public and civil actions,
// and its six livres, from the conduct of criminal policy, the inquiry and the instruction to the courts that judge,
// the extraordinary appeals, the particular procedures (international mutual assistance, terrorism, organised crime),
// the execution of sentences and the overseas provisions.
//
// Source: the DILA's LEGI base, read from its full stock, Freemium_legi_global_20261108-140000.tar.gz of 8 November
// 2026 (https://echanges.dila.gouv.fr/OPENDATA/LEGI/; SHA-256 STOCK.sha256 in code-penal.mjs). The code
// (LEGITEXT000006071154) was taken out of it once, unchanged, with scripts/works/fr/_legi.mjs, its partie législative
// alone, each section and article version in force on the stock's own day (8 November 2026), and vendored as
// scripts/sources/code-de-procedure-penale/legi-LEGITEXT000006071154.tar.gz (447 sections, 2,502 articles; SHA-256 in
// CODE below, checked on every build with the archive's manifest). The text is the code as it stood on that day. The
// Licence Ouverte 2.0 lets anyone redistribute the files, crediting the DILA with the file's URL, name and date
// (`credit`).
//
// Edition and scope: the partie législative, the code as Parliament enacts it. Its parties réglementaires (the
// articles R, D and A: decrees and orders) are left out: they would nearly double the code with the courts'
// administrative detail.
//
// What is kept and left out, the typography and the passages: as the Code pénal's (code-penal.mjs, whose reader of
// the LEGI codes this module uses): every article in force under its headings, labelled "Article 706-73" (the first,
// "Article préliminaire", as the code names it), each alinéa and item a line; the DILA's notes (NOTA) left out, and
// what the DILA writes into the text itself (ERRATA in CODE, each of which must match once): its notes in square
// brackets on the decisions of the Conseil constitutionnel ("[Dispositions déclarées non conformes à la Constitution
// par la décision …]", in arts. 15-3-3, 21-3, 230-46, 510, 706-95-11; in art. 80-5 two notes on the references the
// decision n° 2019-778 DC reads otherwise; in art. 706-1-1 "[Rédaction conforme au dernier alinéa de l'article 1er de
// la décision …]"), and its calls of a note ("(1)", art. 809-1), with the space before them. In art. 706-113 the DILA
// keeps in square brackets, with a call of a note, the first sentence of the first alinéa, which the Conseil
// constitutionnel declared contrary to the Constitution (décision n° 2023-1076 QPC of 18 January 2024), its
// abrogation put off to 31 January 2025: on the code's day it is no longer law, and it is left out with its brackets.
// The guillemets that LEGI types as straight quotation marks become « », and its "oe" œ (code-penal.mjs).
//
// Books and sections: one book per division of the partie législative, as LEGI heads them: the article préliminaire,
// which stands before them all; the "Titre préliminaire : Dispositions générales"; and the six livres ("Livre Ier : De
// la conduite de la politique pénale, de l'exercice de l'action publique et de l'instruction" …). One section per
// titre of a livre ("Titre III : Des juridictions d'instruction"), or per sous-titre of the titre préliminaire; the
// headings below (chapitres, sections, sous-sections, paragraphes) are lines of the text, each set once.
//
// Passages: groupStatute through codeUnits (code-penal.mjs), which cuts between articles where it can, then before an
// alinéa, then between items; a line longer than a card at its sentences, a sentence at its clauses (; and :), and
// one with neither at a comma (CUT_LIMIT); a passage that would repeat another word for word is cut again with a
// neighbour (uniqueUnits), and a quotation a cut parts is closed and reopened.

import { fileURLToPath } from "node:url";
import { LEGI_CREDIT, PASSAGE_END, ABBREVIATION_END, codeBook } from "./code-penal.mjs";

export { PASSAGE_END, ABBREVIATION_END };

const ID = "code-de-procedure-penale";

/** A Conseil constitutionnel note of the DILA's, as its text sets it. */
const struck = (decision, stop = "") => ` [Dispositions déclarées non conformes à la Constitution par la décision du Conseil constitutionnel n° ${decision}${stop}]`;

/** The code in LEGI and its vendored archive, the labels of the numbers that are not figures, and the errata (see the header). */
export const CODE = {
  work: ID,
  text: "LEGITEXT000006071154",
  archive: fileURLToPath(new URL("../../sources/code-de-procedure-penale/legi-LEGITEXT000006071154.tar.gz", import.meta.url)),
  sha256: "d396df8238f690bc877a0e2313f27fb4f06771dbec67766f8d05b8b63d6bd73a",
  parts: ["Partie législative"],
  labels: (num) => (num === "préliminaire" ? "Article préliminaire" : null),
  errata: {
    // 15-3-3
    LEGIARTI000042035225: [[struck("2020-801 DC du 18 juin 2020"), ""]],
    // 21-3
    LEGIARTI000054478190: [[struck("2022-846 DC du 19 janvier 2023"), ""]],
    // 80-5: the two references the decision reads otherwise or strikes out stand in the list as notes.
    LEGIARTI000038269518: [
      [
        " [Par la décision du Conseil constitutionnel n° 2019-778 DC du 21 mars 2019, la référence “ 60-4 ” doit être remplacée par la référence “ 706-95 ”], [La référence “ 77-1-4 ” est déclarée non conforme à la Constitution par la décision du Conseil constitutionnel n° 2019-778 DC du 21 mars 2019.]",
        "",
      ],
    ],
    // 230-46
    LEGIARTI000051742640: [[struck("2022-846 DC du 19 janvier 2023"), ""]],
    // 510
    LEGIARTI000042779735: [[struck("2019-778 DC du 21 mars 2019", "."), ""]],
    // 706-1-1
    LEGIARTI000054725217: [[" [Rédaction conforme au dernier alinéa de l'article 1er de la décision du Conseil constitutionnel n° 2013-679 DC du 4 décembre 2013]", ""]],
    // 706-95-11
    LEGIARTI000038271281: [[struck("2019-778 DC du 21 mars 2019", "."), ""]],
    // 706-113: the sentence declared contrary to the Constitution, abrogated since 31 January 2025, and its call.
    LEGIARTI000051821783: [
      [
        "<p>[Sans préjudice de l'application des articles 706-112-1 à 706-112-3, lorsque la personne fait l'objet de poursuites, le procureur de la République ou le juge d'instruction en avise le curateur ou le tuteur ainsi que le juge des tutelles (1)]. Il en est",
        "<p>Il en est",
      ],
    ],
    // 809-1
    LEGIARTI000006578907: [["du code de la route (1) sont", "du code de la route sont"]],
  },
};

/** The layout: a book per division of the partie législative, a section per titre (or sous-titre). */
export const LAYOUT = {
  firstBook: "Article préliminaire",
  bookLevel: 1,
  sectionDepth: 1,
  cased: {
    "DE LA PROCÉDURE APPLICABLE AUX INFRACTIONS RELATIVES À LA PROLIFÉRATION D'ARMES DE DESTRUCTION MASSIVE ET DE LEURS VECTEURS":
      "De la procédure applicable aux infractions relatives à la prolifération d'armes de destruction massive et de leurs vecteurs",
  },
};

/**
 * The share of the passages that may end inside a sentence, for the corpus tests and `node scripts/check-book.mjs
 * code-de-procedure-penale --lang=fr --ends=<PASSAGE_END.source> --cut-limit=<CUT_LIMIT>`: a sentence longer than a
 * card with no semicolon or colon to cut at is cut at a comma, and so is a passage repeated word for word that no line
 * or sentence end parts from its neighbours : 111 of the 5,893 passages as cut (1.88%).
 */
export const CUT_LIMIT = 0.02;
/** The share of the passages that may open in lower case: those after such a cut, or after a clause cut at ; or : (138, 2.34%). */
export const START_LIMIT = 0.025;

export default {
  id: ID,
  title: "Code de procédure pénale",
  englishTitle: "Code of Criminal Procedure",
  language: "fr",
  author: "France",
  category: "history-documents",
  yearLabel: "1958",
  description:
    "De l'action publique et de l'enquête à l'instruction, au jugement des crimes, des délits et des contraventions et à l'exécution des peines, la procédure pénale française dans la partie législative de son code en vigueur.",
  credit: LEGI_CREDIT,
  joiner: "\n",
  books: [codeBook(CODE, LAYOUT)],
};
