// Strafgesetzbuch: Germany's criminal code, enacted as the Strafgesetzbuch für das Deutsche Reich of 15 May 1871 (RGBl.
// 1871 S. 127, in force since 1 January 1872), newly promulgated by the Bekanntmachung of 13 November 1998 (BGBl. I S.
// 3322), in its current consolidated text: the Allgemeiner Teil, on the scope of the criminal law, the offence and its
// consequences, and the Besonderer Teil, the offences one by one, from Friedensverrat and Hochverrat to the offences
// in office.
//
// Licence: statutes are amtliche Werke, free of copyright (§ 5 Abs. 1 UrhG), and government edicts, which the US does
// not protect either. gesetze-im-internet.de publishes no licence; the work's `credit` names it.
//
// Source: gesetze-im-internet.de's XML (https://www.gesetze-im-internet.de/stgb/xml.zip, BJNR001270871.xml, DTD
// gii-norm 1.01), read with scripts/works/de/_gii.mjs and pinned by its build (BUILD: builddate 20261221215502 and the
// SHA-256 of the XML), kept as .cache/gii/stgb-20261221215502.zip. Its Stand: "Neugefasst durch Bek. v. 13.11.1998 I
// 3322; zuletzt geändert durch Art. 1 G v. 21.12.2026 I Nr. 396". It is the only consolidation there is, which GII
// calls "nicht amtlich": the current text, as the statutes are taken, born digital, so no scan stands behind it to
// measure.
//
// What is kept: every unit in force, in the order of the law, under the headings of its two Teile, its Abschnitte and
// Titel and the headings that part a Titel ("Freiheitsstrafe", "Geldstrafe", "Führungsaufsicht"), each unit headed by
// its label and title ("§ 211 Mord"), each Absatz, list item and line a line of its own, and a line break where GII
// sets one inside an Absatz (the three groups of § 211 Abs. 2: "Mörder ist, wer" / "aus Mordlust, …" /
// "heimtückisch …" / "um eine andere Straftat …" / "einen Menschen tötet."). § 217, which the Bundesverfassungsgericht
// declared void in 2020 (2 BvR 2347/15) and which the law has not repealed, stays, as GII prints it; so does the
// "Satz 2" juris put into § 89c Abs. 2 Nr. 2 where the Bundesgesetzblatt has an obvious slip, which it marks in italics
// as its own. Left out, as juris's furniture rather than the law (lawUnits in _gii.mjs, giiLaw in
// strafprozessordnung.mjs, codeLaw in buergerliches-gesetzbuch.mjs): the Inhaltsübersicht, footnotes and their calls,
// the Stand lines, the 43 units that read only "(weggefallen)" (the ranges juris lists as "(XXXX) §§ 116 bis 119"
// among them), the 9 Absätze and items inside units still in force that read only "(weggefallen)", and the line of §
// 184 that stands for its repealed Absätze 3 to 7, "(3) bis (7) (weggefallen)" (DROPPED).
//
// Typography: GII keys the print's „…“ as straight quotation marks; they are set back, pair by pair within each line
// (giiTypography in strafprozessordnung.mjs). GII keys the umlauts of a line of § 127 as a letter and a combining
// diaeresis ("fo¨rdern"), which are set as the one letter ("fördern"); and the title of the Allgemeiner Teil's Fünfter
// Titel, which GII breaks over two lines ("Verwarnung mit Strafvorbehalt" / "Absehen von Strafe"), keeps its two
// lines, and is cited as the Inhaltsübersicht writes it, "Verwarnung mit Strafvorbehalt; Absehen von Strafe"
// (codeLaw, CLEANED). Nothing else is changed.
//
// Sections: one per Titel, cited with its Teil and Abschnitt ("Allgemeiner Teil, Zweiter Abschnitt, Erster Titel:
// Grundlagen der Strafbarkeit"), or per Abschnitt where it has no Titel ("Besonderer Teil, Sechzehnter Abschnitt:
// Straftaten gegen das Leben"): 50. Every heading of the structure is also a line of the text, set once before the
// first unit under it, its designation and its title on lines of their own as the print sets them ("Allgemeiner
// Teil" / "Erster Abschnitt" / "Das Strafgesetz" / "Erster Titel" / "Geltungsbereich"), so that a section's first
// passage opens as the law does.
//
// Passages: grouped as the Bürgerliches Gesetzbuch's are (codeUnits in buergerliches-gesetzbuch.mjs: groupStatute bound
// to German, GII's items, the codes' abbreviations, a sentence longer than a card cut at its clauses or commas, no
// passage repeated); a passage ends on a sentence or clause, or on an item of a list (PASSAGE_END), but for a few
// lead-ins of a list too long to share a card with it ("Terroristische Straftaten sind" / "1. Mord (§ 211), …", §
// 89a) and sentences longer than a card cut at a comma (CUT_LIMIT), and none ends on an abbreviation
// (ABBREVIATION_END). The last item of a list stays with the end of the sentence that carries on after the list ("3.
// für eine dieser Tätigkeiten anwirbt oder sie unterstützt" / "und dadurch Bestrebungen dient, …", § 109f; glueLines in
// buergerliches-gesetzbuch.mjs), so that no passage ends inside such a sentence.

import { ABBREVIATION_END, PASSAGE_END, checkCounts, codeCitation, codeLaw, codeSections, codeUnits } from "./buergerliches-gesetzbuch.mjs";

export { ABBREVIATION_END, PASSAGE_END };

const ID = "strafgesetzbuch";

/** The build of the law on gesetze-im-internet.de this book is read from (see the header). */
export const BUILD = { abbrev: "stgb", builddate: "20261221215502", sha256: "64a3b3c8bd03938fa6f077b3fd028e77040a4a15b7baf20239db6fca74cb1277" };

/** The titles GII breaks over two lines, set on them (see the header). */
const BREAKS = ["Fünfter Titel"];

/** A section's label: the Teil, the Abschnitt and the Titel with its title, or the Teil and the Abschnitt with its title. */
const label = (lines) => (path) => {
  const [teil, ...rest] = path;
  if (!teil || !rest.length) throw new Error(`${ID}: a unit outside an Abschnitt`);
  return [teil.bez, ...rest.slice(0, -1).map((heading) => heading.bez), codeCitation(rest.at(-1), lines, "; ")].join(", ");
};

/**
 * The share of the passages that may end inside a sentence, for the corpus tests and `node scripts/check-book.mjs
 * strafgesetzbuch --lang=de --ends=<PASSAGE_END.source> --cut-limit=<CUT_LIMIT>` (see the header).
 */
export const CUT_LIMIT = 0.012;
/** The share of the passages that may open in lower case: those after such a cut, or after a clause cut at ; or :. */
export const START_LIMIT = 0.005;

/** What the book leaves out, sets right and keeps (see the header), checked on every build. */
export const DROPPED = { repealed: 43, repealedLines: 9, placeholders: 0, repealedOther: 1, emptyHeadings: [] };
export const CLEANED = { composed: 3, noteCalls: 0, dashes: 0, emptyItems: 0 };
export const KEPT = { units: 519, sections: 50 };

/** The StGB's sections, read from its pinned build and checked. */
export async function stgbSections() {
  const { units, dropped, cleaned, lines } = await codeLaw(BUILD, { breaks: BREAKS });
  const { sections, emptyHeadings } = codeSections(units, { depth: 3, label: label(lines), lines, what: ID });
  const kept = { units: sections.reduce((n, s) => n + s.blocks.length, 0), sections: sections.length };
  checkCounts(ID, { DROPPED: { ...dropped, emptyHeadings }, CLEANED: cleaned, KEPT: kept }, { DROPPED, CLEANED, KEPT });
  return sections;
}

export default {
  id: ID,
  title: "Strafgesetzbuch",
  englishTitle: "German Criminal Code",
  language: "de",
  author: "Deutschland",
  category: "history-documents",
  yearLabel: "1871",
  description:
    "Vom Geltungsbereich des Strafrechts, der Tat und ihren Rechtsfolgen bis zu den einzelnen Straftaten von Friedensverrat und Hochverrat über Mord und Diebstahl bis zu den Straftaten im Amt, das deutsche Strafrecht in seiner geltenden Fassung.",
  credit: { text: "gesetze-im-internet.de (Bundesministerium der Justiz und Bundesamt für Justiz)", url: "https://www.gesetze-im-internet.de/stgb/" },
  joiner: "\n",
  books: [
    {
      title: "Strafgesetzbuch",
      load: () => stgbSections(),
      units: (sections, helpers) => codeUnits(sections, helpers, { what: ID }),
    },
  ],
};
