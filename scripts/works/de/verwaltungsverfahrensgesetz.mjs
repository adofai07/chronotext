// Verwaltungsverfahrensgesetz: Germany's federal administrative procedure act, enacted on 25 May 1976 (BGBl. I S.
// 1253, in force since 1 January 1977), newly promulgated by the Bekanntmachung of 23 January 2003 (BGBl. I S. 102),
// in its current consolidated text: the procedure of the federal authorities, from its scope and principles through
// the Verwaltungsakt and the public-law contract to the formal and planning procedures and the committees.
//
// Licence: statutes are amtliche Werke, free of copyright (§ 5 Abs. 1 UrhG), and government edicts, which the US does
// not protect either. gesetze-im-internet.de publishes no licence; the work's `credit` names it.
//
// Source: gesetze-im-internet.de's XML (https://www.gesetze-im-internet.de/vwvfg/xml.zip, BJNR012530976.xml),
// read with scripts/works/de/_gii.mjs and pinned by its build (BUILD: builddate 20261216215504 and the SHA-256 of the
// XML), kept as .cache/gii/vwvfg-20261216215504.zip. Its Stand: "Neugefasst durch Bek. v. 23.1.2003 I 102; zuletzt
// geändert durch Art. 15 Abs. 2 G v. 3.7.2026 I Nr. 199", with the change of Art. 11 G v. 22.7.2026 I Nr. 224 already
// in the text. It is the only consolidation there is, which GII calls "nicht amtlich": the current text, as the
// statutes are taken, born digital.
//
// What is kept: every unit in force, in the order of the law, under the headings of its Teile and Abschnitte, each
// unit headed by its label and title ("§ 35 Begriff des Verwaltungsaktes"), each Absatz, list item and line a line of
// its own. Left out (giiLaw in strafprozessordnung.mjs, lawUnits in _gii.mjs): the Inhaltsübersicht, footnotes, the
// Stand lines, the three units that read only "(weggefallen)" (§§ 97 to 99), and § 103, whose text in the Neufassung
// is the placeholder "(Inkrafttreten)" for the act's original entry into force, which the Bekanntmachung does not print.
// GII's straight quotation marks (the declaration of § 27) are set as the print's „…“, and its apostrophe as ’
// ("d’Hondt", § 92); nothing else is changed.
//
// Sections: one per Abschnitt, cited with its Teil ("Teil III, Abschnitt 1: Zustandekommen des Verwaltungsaktes"), or
// per Teil where it has none ("Teil IV: Öffentlich-rechtlicher Vertrag"): 17. Every heading of the structure is also a
// line of the text, set once before the first unit under it, its designation and its title on lines of their own
// ("Teil I" / "Anwendungsbereich, …").
//
// Passages: grouped as the Strafprozeßordnung's are (statuteUnits in strafprozessordnung.mjs: groupStatute bound to
// German, GII's items, the statutes' abbreviations, clauses of sentences longer than a card, no passage repeated); a
// passage ends on a sentence or clause, or on an item of a list (PASSAGE_END), but for the lead-in of the list in § 48
// Abs. 2, too long to share a card with it ("Auf Vertrauen kann sich der Begünstigte nicht berufen, wenn er" / "1. den
// Verwaltungsakt durch arglistige Täuschung…"), and none ends on an abbreviation (ABBREVIATION_END).

import { ABBREVIATION_END, PASSAGE_END, giiLaw, giiSections, headingCitation, statuteUnits } from "./strafprozessordnung.mjs";

export { PASSAGE_END, ABBREVIATION_END };

const ID = "verwaltungsverfahrensgesetz";

/** The build of the law on gesetze-im-internet.de this book is read from (see the header). */
export const BUILD = { abbrev: "vwvfg", builddate: "20261216215504", sha256: "d42c34325683effa34759906002d0c7d10af7a55780be5b8b4e79b4a55b4e9c8" };

/** A heading's level in the VwVfG: a Teil 1, an Abschnitt 2. */
const level = (heading) => {
  if (/^Teil [IVX]+$/.test(heading.bez)) return 1;
  if (/^Abschnitt \d+[a-z]?$/.test(heading.bez)) return 2;
  throw new Error(`${ID}: an unexpected heading "${heading.bez}"`);
};

/** A section's label: the Teil and the Abschnitt with its title, or the Teil with its title where it has no Abschnitte. */
const label = ([teil, abschnitt]) => {
  if (!teil) throw new Error(`${ID}: a unit before the first Teil`);
  return abschnitt ? `${teil.bez}, ${headingCitation(abschnitt)}` : headingCitation(teil);
};

/** What the book leaves out and keeps (see the header), checked on every build. */
export const DROPPED = { repealed: 3, repealedLines: 0, placeholders: 1, emptyHeadings: [] };
export const KEPT = { units: 126, sections: 17 };

/** The VwVfG's sections, read from its pinned build, checked against DROPPED and KEPT. */
export async function vwvfgSections() {
  const { units, dropped } = await giiLaw(BUILD.abbrev, BUILD);
  const { sections, emptyHeadings } = giiSections(units, { depth: 2, level, label, what: ID });
  const counts = { ...dropped, emptyHeadings };
  const kept = { units: sections.reduce((n, s) => n + s.blocks.length, 0), sections: sections.length };
  if (JSON.stringify(counts) !== JSON.stringify(DROPPED) || JSON.stringify(kept) !== JSON.stringify(KEPT)) {
    throw new Error(`${ID}: left out ${JSON.stringify(counts)} and kept ${JSON.stringify(kept)}, expected ${JSON.stringify(DROPPED)} and ${JSON.stringify(KEPT)}`);
  }
  return sections;
}

export default {
  id: ID,
  title: "Verwaltungsverfahrensgesetz",
  englishTitle: "Administrative Procedure Act",
  language: "de",
  author: "Deutschland",
  category: "history-documents",
  yearLabel: "1976",
  description:
    "Vom Anwendungsbereich und den Grundsätzen des Verfahrens über den Verwaltungsakt und den öffentlich-rechtlichen Vertrag bis zur Planfeststellung und zu den Ausschüssen, das Gesetz über das Verwaltungsverfahren der Bundesbehörden in seiner geltenden Fassung.",
  credit: { text: "gesetze-im-internet.de (Bundesministerium der Justiz und Bundesamt für Justiz)", url: "https://www.gesetze-im-internet.de/vwvfg/" },
  joiner: "\n",
  books: [
    {
      title: "Verwaltungsverfahrensgesetz",
      load: () => vwvfgSections(),
      units: (sections, helpers) => statuteUnits(sections, helpers, { what: ID }),
    },
  ],
};
