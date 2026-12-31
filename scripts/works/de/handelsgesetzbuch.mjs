// Handelsgesetzbuch: Germany's commercial code, promulgated on 10 May 1897 (RGBl. 1897 S. 219, in force since 1 January
// 1900), in its current consolidated text: the merchants and the commercial register, the commercial partnerships, the
// books of account and the annual accounts, the commercial transactions, and maritime trade.
//
// Licence: statutes are amtliche Werke, free of copyright (§ 5 Abs. 1 UrhG), and government edicts, which the US does
// not protect either. gesetze-im-internet.de publishes no licence; the work's `credit` names it.
//
// Source: gesetze-im-internet.de's XML (https://www.gesetze-im-internet.de/hgb/xml.zip, BJNR002190897.xml, DTD
// gii-norm 1.01), read with scripts/works/de/_gii.mjs and pinned by its build (BUILD: builddate 20261222215517 and the
// SHA-256 of the XML), kept as .cache/gii/hgb-20261222215517.zip. Its Stand: "Zuletzt geändert durch Art. 6 G v.
// 21.12.2026 I Nr. 412", with juris's note that an indirect change of 4 February 2026 is in the text. The HGB was
// never newly promulgated as a whole, so the text is the law of 1897 with every change since. It is the only
// consolidation there is, which GII calls "nicht amtlich": the current text, as the statutes are taken, born digital,
// so no scan stands behind it to measure.
//
// What is kept: every unit in force, in the order of the law, under the headings of its Bücher, Abschnitte,
// Unterabschnitte, Titel and Untertitel, each unit headed by its label and its title where it has one (the older
// units have none: "§ 1"; "§ 238 Buchführungspflicht"), each Absatz, list item and line a line of its own: the
// schemes of the balance sheet (§ 266) and of the profit and loss account (§ 275) are lists, each item on a line, its
// label first ("A. Anlagevermögen:", "I. Immaterielle Vermögensgegenstände:", "1. Selbst geschaffene gewerbliche
// Schutzrechte …"), and a line GII breaks inside an item ("1. Anleihen," / "davon konvertibel;") stays on its line.
// The law's slips stay as GII gives them ("Handelvertreter", § 89b), and so do those juris put right and marks in
// italics as its own ("Rechtsstreit" in the title of § 258, "Geschäftsjahrs" in § 318). Left out, as juris's furniture
// rather than the law (lawUnits in _gii.mjs, giiLaw in strafprozessordnung.mjs, codeLaw in
// buergerliches-gesetzbuch.mjs): footnotes, the Stand lines, the 33 units that read only "(weggefallen)" or nothing
// (the ranges juris lists as "(XXXX) §§ 38 bis 47b" among them), the 15 Absätze and items inside units still in force
// that read only "(weggefallen)", and the headings with no unit under them, the Erstes Buch's Vierter Abschnitt,
// "Handelsbücher" (its §§ 38 to 47b went to the Drittes Buch in 1985), and a repealed Titel (DROPPED). The HGB has no
// Inhaltsübersicht.
//
// Typography: GII keys the print's „…“ as straight quotation marks; they are set back, pair by pair within each line
// (giiTypography in strafprozessordnung.mjs). Two items of § 267 whose text GII opens with an empty element come as
// their label alone and then their text ("2." / "15 000 000 Euro Umsatzerlöse …"); each is one line again, as the
// print sets the item (codeLaw). The titles GII breaks over two lines keep them ("§ 257 Aufbewahrung von Unterlagen" /
// "Aufbewahrungsfristen", §§ 257, 268, 298 and 300, and the Sechster Unterabschnitt of the Drittes Buch's Zweiter
// Abschnitt, "Straf- und Bußgeldvorschriften" / "Ordnungsgelder"), which is cited as the HGB joins two titles in one
// elsewhere, "Straf- und Bußgeldvorschriften, Ordnungsgelder" (BREAKS). Nothing else is changed.
//
// Sections: one per Unterabschnitt or Titel under an Abschnitt, cited with its Buch and Abschnitt ("Drittes Buch,
// Zweiter Abschnitt, Erster Unterabschnitt: Jahresabschluß der Kapitalgesellschaft und Lagebericht"; "Zweites Buch,
// Erster Abschnitt, Erster Titel: Errichtung der Gesellschaft"), or per Abschnitt where it has neither ("Erstes Buch,
// Erster Abschnitt: Kaufleute"): 52. Every heading of the structure is also a line of the text, set once before the
// first unit under it, its designation and its title on lines of their own as the print sets them ("Erstes Buch" /
// "Handelsstand" / "Erster Abschnitt" / "Kaufleute"), so that a section's first passage opens as the law does.
//
// Passages: grouped as the Bürgerliches Gesetzbuch's are (codeUnits in buergerliches-gesetzbuch.mjs: groupStatute bound
// to German, GII's items, the codes' abbreviations, no passage repeated), with "III." among the abbreviations, which
// ends no sentence in "§ 266 Abs. 2 A. III. 5" (§ 253). The HGB's sentences on accounting and its fines run longest of
// the codes, and some have no ; or : to cut at: each longer than a card is cut at a comma (codeSentences), and the one
// whose stretch after its first comma has none, the 795 characters of § 340n Abs. 1 ("Ordnungswidrig handelt, wer als
// Geschäftsleiter … oder als Geschäftsleiter … oder als Inhaber … oder als Mitglied des Aufsichtsrats eines der
// vorgenannten Unternehmen"), where groupStatute would find no place to cut, is cut before its "oder als", between the
// persons it names (cutSentence, checked by the tests), as another long stretch with no comma is before the "und" that
// opens its next phrase ("… den gesetzlichen Vorschriften entspricht" / "und unter Beachtung der Grundsätze …", § 322
// Abs. 3). So more passages than in the other codes end inside a sentence, at a comma or a list's lead-in (CUT_LIMIT),
// and open in lower case (START_LIMIT); none ends on an abbreviation (ABBREVIATION_END). A passage may also end on the line of a scheme's item that says what its figure
// includes ("davon aus verbundenen Unternehmen", PASSAGE_END).

import { ABBREVIATION_END, CODE_ABBREVIATIONS, PASSAGE_END as CODE_END, checkCounts, codeCitation, codeLaw, codeSections, codeUnits } from "./buergerliches-gesetzbuch.mjs";

export { ABBREVIATION_END };

/**
 * Where a passage of the HGB may end: as in the other codes (PASSAGE_END in buergerliches-gesetzbuch.mjs, a sentence, a
 * clause or an item of a list), or on a line of an item of the schemes of §§ 266 and 275 that GII breaks after it,
 * which names what the item's figure includes ("11. sonstige Zinsen und ähnliche Erträge," / "davon aus verbundenen
 * Unternehmen"). For the corpus tests' OWN_ENDINGS and `node scripts/check-book.mjs handelsgesetzbuch --lang=de
 * --ends=<PASSAGE_END.source>`.
 */
export const PASSAGE_END = new RegExp(`${CODE_END.source}|\\ndavon [^\\n]*$`, "u");

const ID = "handelsgesetzbuch";

/** The build of the law on gesetze-im-internet.de this book is read from (see the header). */
export const BUILD = { abbrev: "hgb", builddate: "20261222215517", sha256: "a4952ef1bced8bf633982a8da3c531c0353a3ac4648cbd4aa00e26e293f536c8" };

/** The titles GII breaks over two lines, set on them (see the header). */
const BREAKS = ["§ 257", "§ 268", "§ 298", "§ 300", "Sechster Unterabschnitt"];

/** The codes' abbreviations, and the "III." of a reference to the scheme of § 266 ("§ 266 Abs. 2 A. III. 5"). */
export const ABBREVIATIONS = [...CODE_ABBREVIATIONS, "iii"];

/** A section's label: the Buch, the Abschnitt and the Unterabschnitt or Titel with its title, or the Abschnitt with its own. */
const label = (lines) => (path) => {
  if (path.length < 2) throw new Error(`${ID}: a unit outside an Abschnitt`);
  return [...path.slice(0, -1).map((heading) => heading.bez), codeCitation(path.at(-1), lines, ", ")].join(", ");
};

/**
 * The share of the passages that may end inside a sentence, for the corpus tests and `node scripts/check-book.mjs
 * handelsgesetzbuch --lang=de --ends=<PASSAGE_END.source> --cut-limit=<CUT_LIMIT>` (see the header).
 */
export const CUT_LIMIT = 0.02;
/** The share of the passages that may open in lower case: those after such a cut, or after a clause cut at ; or :. */
export const START_LIMIT = 0.02;

/** What the book leaves out, sets right and keeps (see the header), checked on every build. */
export const DROPPED = { repealed: 33, repealedLines: 15, placeholders: 0, repealedOther: 0, emptyHeadings: ["Vierter Abschnitt Handelsbücher", "Vierter Titel (weggefallen)"] };
export const CLEANED = { composed: 0, noteCalls: 0, dashes: 0, emptyItems: 2 };
export const KEPT = { units: 663, sections: 52 };

/** The HGB's sections, read from its pinned build and checked. */
export async function hgbSections() {
  const { units, dropped, cleaned, lines } = await codeLaw(BUILD, { breaks: BREAKS });
  const { sections, emptyHeadings } = codeSections(units, { depth: 3, label: label(lines), lines, what: ID });
  const kept = { units: sections.reduce((n, s) => n + s.blocks.length, 0), sections: sections.length };
  checkCounts(ID, { DROPPED: { ...dropped, emptyHeadings }, CLEANED: cleaned, KEPT: kept }, { DROPPED, CLEANED, KEPT });
  return sections;
}

export default {
  id: ID,
  title: "Handelsgesetzbuch",
  englishTitle: "German Commercial Code",
  language: "de",
  author: "Deutschland",
  category: "history-documents",
  yearLabel: "1897",
  description:
    "Vom Handelsstand und dem Handelsregister über die Handelsgesellschaften, die Handelsbücher und die Handelsgeschäfte bis zum Seehandel, das deutsche Handelsrecht in seiner geltenden Fassung.",
  credit: { text: "gesetze-im-internet.de (Bundesministerium der Justiz und Bundesamt für Justiz)", url: "https://www.gesetze-im-internet.de/hgb/" },
  joiner: "\n",
  books: [
    {
      title: "Handelsgesetzbuch",
      load: () => hgbSections(),
      units: (sections, helpers) => codeUnits(sections, helpers, { abbreviations: ABBREVIATIONS, end: PASSAGE_END, what: ID }),
    },
  ],
};
