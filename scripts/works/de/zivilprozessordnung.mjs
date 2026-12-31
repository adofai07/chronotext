// Zivilprozessordnung: Germany's code of civil procedure, enacted as the Civilprozeßordnung of 30 January 1877 (RGBl.
// 1877 S. 83, in force since 1 October 1879), newly promulgated by the Bekanntmachung of 5 December 2005 (BGBl. I S.
// 3202; 2006 S. 431; 2007 S. 1781), in its current consolidated text: from the courts and the parties through the
// proceedings at first instance, appeals, the reopening of proceedings and the summary procedures to enforcement,
// arbitration, judicial cooperation in the European Union and the trials of online proceedings.
//
// Licence: statutes are amtliche Werke, free of copyright (§ 5 Abs. 1 UrhG), and government edicts, which the US does
// not protect either. gesetze-im-internet.de publishes no licence; the work's `credit` names it.
//
// Source: gesetze-im-internet.de's XML (https://www.gesetze-im-internet.de/zpo/xml.zip, BJNR005330950.xml, DTD
// gii-norm 1.01), read with scripts/works/de/_gii.mjs and pinned by its build (BUILD: builddate 20261223215504 and the
// SHA-256 of the XML), kept as .cache/gii/zpo-20261223215504.zip. Its Stand: "Neugefasst durch Bek. v. 5.12.2005 I
// 3202; 2006 I 431; 2007 I 1781; zuletzt geändert durch Art. 3 G v. 20.5.2026 I Nr. 152", with juris's note that an
// indirect change of 2019 could not be carried out (it concerns § 814, below). It is the only consolidation there is,
// which GII calls "nicht amtlich": the current text, as the statutes are taken, born digital, so no scan stands behind
// it to measure.
//
// What is kept: every unit in force, in the order of the law, under the headings of its Bücher, Abschnitte, Titel and
// Untertitel, each unit headed by its label and title ("§ 253 Klageschrift"), each Absatz, list item and line a line
// of its own, and a line break where GII sets one inside an Absatz (the oaths of §§ 481 and 484 on lines of their
// own). Left out, as juris's furniture rather than the law (lawUnits in _gii.mjs, giiLaw in strafprozessordnung.mjs,
// codeLaw in buergerliches-gesetzbuch.mjs): the Inhaltsübersicht, the "Anhang EV" notes on the Unification Treaty,
// footnotes and the text GII marks <noindex>, the Stand lines, the 40 units that read only "(weggefallen)" (the ranges
// juris lists as "(XXXX) §§ 615 bis 687" among them), the 12 Absätze and items inside units still in force that read
// only "(weggefallen)", the heading of the Buch 9, "(weggefallen)", with no unit under it (DROPPED), and the two note
// calls "*)" juris sets, after the title of § 325a (which calls no note) and after the sentence of § 814 Abs. 1 that
// the change it could not carry out concerns (NOTE_CALLS).
//
// Typography: GII keys the print's „…“ as straight quotation marks (the oaths of §§ 481 and 484, the formula of §
// 725); they are set back, pair by pair within each line (giiTypography in strafprozessordnung.mjs). The title of §
// 799a, which GII breaks inside a phrase ("Schadensersatzpflicht bei der" / "Vollstreckung aus Urkunden durch andere
// Gläubiger"), runs on as one line (codeLaw). Nothing else is changed.
//
// Sections: one per Titel, cited with its Buch and Abschnitt ("Buch 2, Abschnitt 1, Titel 7: Zeugenbeweis"), or per
// Abschnitt where it has no Titel ("Buch 3, Abschnitt 1: Berufung"), or per Buch where it has no Abschnitte ("Buch 7:
// Mahnverfahren"): 82. Every heading of the structure is also a line of the text, set once before the first unit under
// it, its designation and its title on lines of their own as the print sets them ("Buch 1" / "Allgemeine Vorschriften"
// / "Abschnitt 1" / "Gerichte" / "Titel 1" / "Sachliche Zuständigkeit der Gerichte und Wertvorschriften"), so that a
// section's first passage opens as the law does.
//
// Passages: grouped as the Bürgerliches Gesetzbuch's are (codeUnits in buergerliches-gesetzbuch.mjs: groupStatute bound
// to German, GII's items, the codes' abbreviations, "RGBl. I" and the "usw." of § 725's formula among them, a sentence
// longer than a card cut at its clauses or commas, no passage repeated); a passage ends on a sentence or clause, or on
// an item of a list (PASSAGE_END), but for a lead-in of a list too long to share a card with it and a sentence longer
// than a card cut at a comma (CUT_LIMIT), and none ends on an abbreviation (ABBREVIATION_END).

import { ABBREVIATION_END, PASSAGE_END, checkCounts, codeCitation, codeLaw, codeSections, codeUnits } from "./buergerliches-gesetzbuch.mjs";

export { ABBREVIATION_END, PASSAGE_END };

const ID = "zivilprozessordnung";

/** The build of the law on gesetze-im-internet.de this book is read from (see the header). */
export const BUILD = { abbrev: "zpo", builddate: "20261223215504", sha256: "23583088cd31018d116c6f8c9fd4b0766f08675e4d211568def4fe4eba6d65e1" };

/** juris's note calls in the text, left out (see the header). */
export const NOTE_CALLS = [
  { enbez: "§ 325a", text: "Musterentscheids *)" },
  { enbez: "§ 814", text: "abzuschätzen.*)" },
];
/** The title GII breaks inside a phrase, run on as one line. */
const WRAPS = ["§ 799a"];

/** A section's label: the Buch, the Abschnitt and the Titel with its title, or as far down as the unit's headings go. */
const label = (lines) => (path) => {
  if (!path.length) throw new Error(`${ID}: a unit before the first Buch`);
  return [...path.slice(0, -1).map((heading) => heading.bez), codeCitation(path.at(-1), lines)].join(", ");
};

/**
 * The share of the passages that may end inside a sentence, for the corpus tests and `node scripts/check-book.mjs
 * zivilprozessordnung --lang=de --ends=<PASSAGE_END.source> --cut-limit=<CUT_LIMIT>` (see the header).
 */
export const CUT_LIMIT = 0.005;
/** The share of the passages that may open in lower case: those after such a cut, or after a clause cut at ; or :. */
export const START_LIMIT = 0.005;

/** What the book leaves out, sets right and keeps (see the header), checked on every build. */
export const DROPPED = { repealed: 40, repealedLines: 12, placeholders: 0, repealedOther: 0, emptyHeadings: ["Buch 9 (weggefallen)"] };
export const CLEANED = { composed: 0, noteCalls: 2, dashes: 0, emptyItems: 0 };
export const KEPT = { units: 1052, sections: 82 };

/** The ZPO's sections, read from its pinned build and checked. */
export async function zpoSections() {
  const { units, dropped, cleaned, lines } = await codeLaw(BUILD, { noteCalls: NOTE_CALLS, wraps: WRAPS });
  const { sections, emptyHeadings } = codeSections(units, { depth: 3, label: label(lines), lines, what: ID });
  const kept = { units: sections.reduce((n, s) => n + s.blocks.length, 0), sections: sections.length };
  checkCounts(ID, { DROPPED: { ...dropped, emptyHeadings }, CLEANED: cleaned, KEPT: kept }, { DROPPED, CLEANED, KEPT });
  return sections;
}

export default {
  id: ID,
  title: "Zivilprozessordnung",
  englishTitle: "Code of Civil Procedure",
  language: "de",
  author: "Deutschland",
  category: "history-documents",
  yearLabel: "1877",
  description:
    "Von den Gerichten und den Parteien über das Verfahren im ersten Rechtszug, die Rechtsmittel und das Mahnverfahren bis zur Zwangsvollstreckung und zum schiedsrichterlichen Verfahren, das deutsche Zivilprozessrecht in seiner geltenden Fassung.",
  credit: { text: "gesetze-im-internet.de (Bundesministerium der Justiz und Bundesamt für Justiz)", url: "https://www.gesetze-im-internet.de/zpo/" },
  joiner: "\n",
  books: [
    {
      title: "Zivilprozessordnung",
      load: () => zpoSections(),
      units: (sections, helpers) => codeUnits(sections, helpers, { what: ID }),
    },
  ],
};
