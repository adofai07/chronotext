// Code de procédure civile: France's code of civil procedure in force, the "nouveau code de procédure civile" that
// the décret n° 75-1123 of 5 December 1975 instituted (in force since 1 January 1976, gathering the decrees of 1971 to
// 1973 that had reformed civil procedure), named Code de procédure civile since 2007, with every amendment since: its
// six livres, from the guiding principles of the trial and the rules common to every court to the rules of each
// court, of particular matters (persons, property, matrimonial property and successions, obligations), arbitration
// and the amicable resolution of disputes, the overseas provisions, and the annex of the rules particular to the
// Bas-Rhin, the Haut-Rhin and the Moselle.
//
// Source: the DILA's LEGI base, read from its full stock, Freemium_legi_global_20261108-140000.tar.gz of 8 November
// 2026 (https://echanges.dila.gouv.fr/OPENDATA/LEGI/; SHA-256 STOCK.sha256 in code-penal.mjs). The code
// (LEGITEXT000006070716) was taken out of it once, unchanged, with scripts/works/fr/_legi.mjs, each section and
// article version in force on the stock's own day (8 November 2026), and vendored as
// scripts/sources/code-de-procedure-civile/legi-LEGITEXT000006070716.tar.gz (537 sections, 2,085 articles; SHA-256 in
// CODE below, checked on every build with the archive's manifest). The text is the code as it stood on that day. The
// Licence Ouverte 2.0 lets anyone redistribute the files, crediting the DILA with the file's URL, name and date
// (`credit`).
//
// Edition and scope: the whole code. It is made by decree, so it has no partie législative and no partie
// réglementaire; its articles are numbered from 1 to 1582, and those of its annex from 1 again, cited as French law
// cites them ("Annexe, article 1": LEGI numbers them "ANNEXE, art. 1").
//
// What is kept and left out, the typography and the passages: as the Code pénal's (code-penal.mjs, whose reader of
// the LEGI codes this module uses): every article in force under its headings, labelled "Article 1240-1", each alinéa
// and item a line, the DILA's notes (NOTA) left out. The code's text holds no note of the DILA's in square brackets.
// The guillemets that LEGI types as straight quotation marks or as “ ” become « », its "oe" œ, its items "I.-" "I. – ".
//
// Books and sections: one book per livre and one for the annex, as LEGI heads them ("Livre Ier : Dispositions communes
// à toutes les juridictions" …, "Annexes"), with the name a heading sets in capitals in sentence case ("Livre V : La
// résolution amiable des différends"); one section per titre ("Titre VII : L'administration judiciaire de la preuve")
// and one for the annex ("Annexe du code de procédure civile relative à son application dans les départements du
// Bas-Rhin, du Haut-Rhin et de la Moselle"). The headings below (chapitres, sections, sous-sections, paragraphes) are
// lines of the text, each set once.
//
// Passages: groupStatute through codeUnits (code-penal.mjs), which cuts between articles where it can, then before an
// alinéa, then between items; a line longer than a card at its sentences, a sentence at its clauses (; and :), and
// one with neither at a comma, which the code's shorter sentences seldom need (fewer than the corpus's 0.5% of
// passages end inside a sentence); a passage that would repeat another word for word is cut again with a neighbour
// (uniqueUnits), and a quotation a cut parts is closed and reopened.

import { fileURLToPath } from "node:url";
import { ABBREVIATION_END, LEGI_CREDIT, PASSAGE_END, codeBook } from "./code-penal.mjs";

export { PASSAGE_END, ABBREVIATION_END };

const ID = "code-de-procedure-civile";

/** The code in LEGI and its vendored archive, and the labels of the annex's articles (see the header). */
export const CODE = {
  work: ID,
  text: "LEGITEXT000006070716",
  archive: fileURLToPath(new URL("../../sources/code-de-procedure-civile/legi-LEGITEXT000006070716.tar.gz", import.meta.url)),
  sha256: "5a212308ae6216c8d8cc0b4d0111a334b0eec384f7fac363e6050462d597ac37",
  parts: null,
  labels: (num) => {
    const m = /^ANNEXE, art\. (\d+(?:-\d+)*)$/.exec(num);
    return m ? `Annexe, article ${m[1]}` : null;
  },
  errata: {},
};

/** The layout: a book per livre, a section per titre; the headings LEGI sets in capitals in sentence case. */
export const LAYOUT = {
  firstBook: "Livre Ier : Dispositions communes à toutes les juridictions",
  bookLevel: 0,
  sectionDepth: 1,
  cased: {
    "LES CONVENTIONS RELATIVES À LA MISE EN ÉTAT": "Les conventions relatives à la mise en état",
    "LA RÉSOLUTION AMIABLE DES DIFFÉRENDS": "La résolution amiable des différends",
    "DISPOSITIONS GÉNÉRALES": "Dispositions générales",
    "LA CONCILIATION ET LA MÉDIATION": "La conciliation et la médiation",
    "LA PROCÉDURE PARTICIPATIVE AUX FINS DE RÉSOLUTION AMIABLE": "La procédure participative aux fins de résolution amiable",
    "L'ACCORD DES PARTIES": "L'accord des parties",
  },
};

export default {
  id: ID,
  title: "Code de procédure civile",
  englishTitle: "Code of Civil Procedure",
  language: "fr",
  author: "France",
  category: "history-documents",
  yearLabel: "1975",
  description:
    "Des principes directeurs du procès à l'instance devant chaque juridiction, aux voies de recours, à l'arbitrage et à la résolution amiable des différends, la procédure civile française telle qu'elle est en vigueur.",
  credit: LEGI_CREDIT,
  joiner: "\n",
  books: [codeBook(CODE, LAYOUT)],
};
