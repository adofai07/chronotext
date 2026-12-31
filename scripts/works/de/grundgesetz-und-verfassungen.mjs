// Das Grundgesetz und die Verfassungen von 1867 und 1919: three books, the Grundgesetz für die Bundesrepublik
// Deutschland in its current consolidated text (1949, as amended), with the articles of the Weimar constitution that
// its Art. 140 makes part of it, then the constitution of the Norddeutscher Bund of 1867 and the constitution of the
// Deutsches Reich of 1919, as the Gesetzblätter promulgated them.
//
// Licence: constitutions are amtliche Werke, free of copyright (§ 5 Abs. 1 UrhG), and government edicts, which the
// US does not protect either; the texts of 1867 and 1919 were also published long before 1931. The Grundgesetz comes
// from gesetze-im-internet.de, which the work's `credit` names; the Wikisource transcriptions, as in every work from
// Wikisource, need none.
//
// Sources, each pinned so that a changed source fails loudly instead of changing a book quietly:
//   - The Grundgesetz: gesetze-im-internet.de's XML (https://www.gesetze-im-internet.de/gg/xml.zip,
//     BJNR000010949.xml), read with scripts/works/de/_gii.mjs at its build of 6 May 2026 (GG_BUILD: builddate and the
//     SHA-256 of the XML), Stand "Zuletzt geändert durch Art. 1 G v. 22.3.2025 I Nr. 94": the only consolidation there
//     is, "nicht amtlich", and born digital. The articles of 1919 come from GII's file of the Weimar constitution's
//     articles still in force (https://www.gesetze-im-internet.de/wrv/xml.zip, WRV_BUILD of 25 June 2012): Art. 136,
//     137, 138, 139 and 141, those Art. 140 names; the file's Art. 109, which goes on as ordinary federal law and is no
//     part of the Grundgesetz, is left out.
//   - 1867 and 1919: de.wikisource's Reichsgesetzblatt project, which types each act straight from the scans of the
//     Gesetzblatt on Wikimedia Commons between {{Seite}} marks, keeping its spelling and punctuation: "Verfassung des
//     Norddeutschen Bundes" (revision 5108015; Bundesgesetzblatt des Norddeutschen Bundes 1867 Nr. 1 S. 1–23) and
//     "Verfassung des Deutschen Reichs (1919)" (revision 5098261; Reichs-Gesetzblatt 1919 Nr. 152 S. 1383–1418), read
//     from the dump of 1 December 2026 (scripts/lib/sources/wsdump.mjs; de.wikisource refuses scripts) and pinned by
//     revision and the SHA-256 of their wikitext (CONSTITUTIONS). Both are marked "fertig" (proofread twice).
//
// Measured against the scans (Commons' "Norddeutsches Bundesgesetzblatt 1867 001 001.jpg" … "023.jpg" and "Deutsches
// Reichsgesetzblatt 1919 152 1383.jpg" …), page by page, word by word, and every mark:
//   - 1867: the transcription departs from the print in 39 places in some 5,600 words, about 7 in 1,000, though
//     marked proofread: words it changes ("keine Mitglied" for "kein Mitglied", "beschließt mit" for "beschließt
//     nach", "gemeinsamen" for "gemeinschaftlichen", "Bereich" for "Betrieb", "Hinsichtlich" for "Hinsichts"), adds
//     ("sind die Vertreter", "zwischen den verschiedenen") or drops ("z. B. der Direktoren", "dürfen die zur
//     Unterhaltung", "nach dem in Artikel 49."), and commas, colons and semicolons it changes. So every one of its 23
//     pages was read against the scan, and each departure is set to the print (CONSTITUTIONS[0].errata, by page, each
//     matched once), the print's dashes too ("— und zwar die ersten drei Jahre…"), for which it types an en dash. Kept
//     as the transcription has them: "etc." for the print's ꝛc., as Wikisource renders the sign; "u.s.w." in Art. 50,
//     which the print spaces (u. s. w.), so that the sentence rules do not take it for a sentence's end; and its
//     correction of the print's one misprint, "Seine Duchlaucht der Fürst von Schaumburg-Lippe" in the preamble.
//   - 1919: eight pages read against the scan (S. 1383, 1389, 1396, 1401, 1406, 1407, 1412 and 1418, some 2,100
//     words, chosen across the act) gave two departures, about 1 in 1,000, within the bar the corpus sets for a
//     transcription (about 2 in 1,000): "Dieses Recht" for the print's "Dies Recht" (Art. 124) and "Das deutsche Volk"
//     for "Das Deutsche Volk" (Art. 181), both set to the print (CONSTITUTIONS[1].errata). Where another keying of the
//     text (documentArchiv.de's, used only to point at places to look) disagrees with this one, it is that keying's
//     notes, its capitals in the headings, the official corrigenda and the amendments of 1920 to 1932 it takes in,
//     but for "Dies Recht", which the scan settled.
//   - 1871: the page "Verfassung des Deutschen Reichs (1871)" (revision 4163422), the same project's transcription of
//     the constitution of 1871, is not the Reichsgesetzblatt's text: on the two pages measured (S. 63 and 66 of RGBl. 1871
//     Nr. 16) it departs from the print in 18 places in some 470 words ("Bundesgesetzblatt vom Jahre 1870, S. 627 ff."
//     for "Bundesgesetzbl. vom Jahre 1870. S. 627. ff.", "Bestimmungen in Artikel 46." for "Bestimmung im Artikel 46.",
//     "Gewichtsystems nebst" for "Gewichtssystems, nebst", "Presse- und das Vereinswesen" for "Presse und das
//     Vereinswesen", "Aufrechterhaltung" for "Aufrechthaltung"), as if typed from a later printing. It would have to be
//     keyed again from the scans, so it is not built, and the work has no book of 1871.
//
// What each book keeps:
//   - The Grundgesetz: the Eingangsformel, the Präambel and every article in force, in order, under the headings of its
//     Abschnitte, each article headed by its label ("Art. 1", the citation's full stop added to GII's "Art 1", and
//     its title where GII gives one: "Art. 45d Parlamentarisches Kontrollgremium"), each Absatz, list item and line a
//     line of its own; then the five articles of 1919, labelled "Art. 136 WRV" and so on, so as not to be taken for
//     the Grundgesetz's own Art. 136 to 141. Left out (giiLaw in strafprozessordnung.mjs): the "Anhang EV" notes on the
//     Unification Treaty, footnotes, the Stand lines, the repealed articles (Art. 49, 59a, 74a, 75 and 142a) and
//     three Absätze that read only "(weggefallen)". GII's straight quotation marks (the oath of Art. 56, the names of
//     the denazification laws in Art. 132 and 139) are set as the print's „…“.
//   - 1867: the Publikandum of 26 July 1867 ("Wir Wilhelm, von Gottes Gnaden König von Preußen etc. thun kund…"), the
//     constitution with its title and preamble, its fifteen Abschnitte and 79 articles, and the close of the
//     Publikandum ("unter dem 25. Juni d. J. verkündet worden…") with its date and signatures, as the print runs its
//     sentence on around the constitution. 1919: the preamble, the 181 articles under the headings of the two
//     Hauptteile and their Abschnitte and the Übergangs- und Schlußbestimmungen, the date and the signatures of Ebert and
//     the Reichsministerium. Both follow the official corrigenda the transcriptions take (1919: "Artikel 67" for the
//     print's "Abschnitt 67", "wider ihren Willen" for "ihrer").
//   - Left out of both: Wikisource's header box, its editors' notes on those corrigenda (<ref>), categories and
//     anchors, its heading "Druckfehler-Berichtigung", the Gesetzblatt's heading of the act with its number ("(Nr. 1.)
//     Publikandum. Vom 26. Juli 1867.", the book's title), the printed rules and the page marks.
//
// Reading (wikitextLines, regroupLines, constitutionSections): each line of the wikitext is a line of the text, its
// markup, templates and links stripped to their words; a heading is a heading; a table row (the votes of the
// Bundesrath in Art. 6 of 1867) is a line of its cells ("Sachsen 4", "Summa 43."); a line of signatures that the print
// sets in a row is a line per name ("Erzberger", "Hermann Müller"…). Some runs of lines are set as the print reads them
// (`regroup`, every letter kept): the title the print sets on three lines ("Verfassung" / "des" / "Norddeutschen
// Bundes."), a sentence it breaks around a word set apart ("…wird nachstehende" / "Verfassung" / "haben."), the table's
// first rows, which finish the sentence before it ("…Nassau und Frankfurt" / "17 Stimmen" / "führt,"), and "(L. S.)"
// with the King's name, on one line as printed. The print sets each heading's designation and title of 1919 on lines
// of their own ("Erster Hauptteil" / "Aufbau und Aufgaben des Reichs"), where Wikisource joins them with a colon; those
// of 1867 keep the numeral and the title together, "I. Bundesgebiet.", as the Grundgesetz's do.
//
// Sections: the Grundgesetz's "Eingangsformel und Präambel", then one per Abschnitt as GII heads them ("I. Die
// Grundrechte", "IV a. Gemeinsamer Ausschuß", "VIIIa. Gemeinschaftsaufgaben, Verwaltungszusammenarbeit"), and the
// articles of 1919 under Art. 140's own words, "Artikel 136, 137, 138, 139 und 141 der deutschen Verfassung vom 11.
// August 1919". 1867: "Publikandum", "Präambel" (the constitution's title and preamble), then one per Abschnitt ("I.
// Bundesgebiet"), the last with the Publikandum's close. 1919: "Präambel", one per Abschnitt cited with its Hauptteil
// ("Erster Hauptteil, Erster Abschnitt: Reich und Länder"), and "Übergangs- und Schlußbestimmungen". Every heading is
// also a line of the text, set once before the first article under it.
//
// Passages: grouped as the statutes are (statuteUnits in strafprozessordnung.mjs: groupStatute bound to German, the
// statutes' abbreviations, clauses of sentences longer than a card), with the items of the old constitutions ("1)",
// "a)", "1."; ITEM and FIRST_ITEM). A passage ends on a sentence, a clause or an item of a list, or on the last
// signature of 1919 (PASSAGE_END), but for a few periods longer than a card with only commas in them (CUT_LIMIT); none
// ends on an abbreviation (ABBREVIATION_END). A passage that would repeat another of the work word for word would be cut
// again (uniqueUnits); none does.

import { textSha256 } from "../../lib/sources/pin.mjs";
import { cleanDeWikitext, wsPage } from "../../lib/sources/wsdump.mjs";
import { applyErrata } from "../ko/_ko-text.mjs";
import { ABBREVIATION_END, giiLaw, giiSections, headingCitation, passageEnd, statuteUnits } from "./strafprozessordnung.mjs";
import { unitLabel } from "./_gii.mjs";

const ID = "grundgesetz-und-verfassungen";

export { ABBREVIATION_END };

// ── The Grundgesetz ──────────────────────────────────────────────────────────

/** The builds of gesetze-im-internet.de the Grundgesetz's book is read from (see the header). */
export const GG_BUILD = { abbrev: "gg", builddate: "20260506174650", sha256: "68b3a55f7d63d0315d5f6e41a6236088c1129c356b32235ba63baeb3b10ad42c" };
export const WRV_BUILD = { abbrev: "wrv", builddate: "20120625152447", sha256: "6f8b832a021a8f92cd6e0c12561ae60529a6ab1e047644d9f1d8ed0206150acd" };

/** The articles of the Weimar constitution Art. 140 GG makes part of the Grundgesetz. */
export const WRV_ARTICLES = ["Art 136", "Art 137", "Art 138", "Art 139", "Art 141"];
/** Their section, named in Art. 140's own words. */
export const WRV_SECTION = "Artikel 136, 137, 138, 139 und 141 der deutschen Verfassung vom 11. August 1919";

/** The Grundgesetz's book title. */
export const GG_TITLE = "Grundgesetz für die Bundesrepublik Deutschland";

/**
 * The Grundgesetz's sections: the Eingangsformel and the Präambel, the eleven Abschnitte and the four lettered ones
 * (IV a., VIIIa., X a.), then the articles of the Weimar constitution Art. 140 incorporates, from GII's WRV file, each
 * labelled "Art. 136 WRV". Checked against GG_COUNTS.
 */
export async function ggSections() {
  const gg = await giiLaw(GG_BUILD.abbrev, GG_BUILD);
  const { sections, emptyHeadings } = giiSections(gg.units, {
    depth: 1,
    label: ([abschnitt]) => (abschnitt ? headingCitation(abschnitt) : "Eingangsformel und Präambel"),
    what: `${ID} GG`,
  });
  const wrv = await giiLaw(WRV_BUILD.abbrev, WRV_BUILD);
  const articles = wrv.units.filter((unit) => unit.kind === "norm" && WRV_ARTICLES.includes(unit.enbez));
  if (articles.map((unit) => unit.enbez).join() !== WRV_ARTICLES.join()) throw new Error(`${ID}: GII's WRV file holds ${articles.map((u) => u.enbez).join(", ")}`);
  sections.push({ label: WRV_SECTION, blocks: articles.map((unit) => ({ headings: [`${unitLabel(unit.enbez)} WRV`], lines: unit.lines.map((line) => line.text), enbez: unit.enbez, doknr: unit.doknr })) });
  const counts = { ...gg.dropped, emptyHeadings: emptyHeadings.length, articles: sections.reduce((n, s) => n + s.blocks.length, 0), sections: sections.length };
  if (JSON.stringify(counts) !== JSON.stringify(GG_COUNTS)) throw new Error(`${ID}: the Grundgesetz gives ${JSON.stringify(counts)}, expected ${JSON.stringify(GG_COUNTS)}`);
  return sections.map((section) => ({ book: GG_TITLE, ...section }));
}

/**
 * The share of the passages that may end inside a sentence, for the corpus tests and `node scripts/check-book.mjs
 * grundgesetz-und-verfassungen --lang=de --ends=<PASSAGE_END.source> --cut-limit=<CUT_LIMIT>`: the Publikandum's and
 * the preamble's periods of 1867, a page long each with nothing but commas in them (the princes and senates who agreed
 * the constitution), Art. 74 of 1867 and a sentence of Art. 109 GG, cut at a comma or before "sowie": 6 of the 863
 * passages as cut (0.70%).
 */
export const CUT_LIMIT = 0.007;
/** The share of the passages that may open in lower case: those after such a cut, and the close of the 1867 Publikandum, which carries its sentence on after the constitution ("unter dem 25. Juni d. J. verkündet worden…"): 5 (0.58%). */
export const START_LIMIT = 0.006;

/** What the Grundgesetz's book leaves out and keeps (see the header). */
export const GG_COUNTS = { repealed: 4, repealedLines: 3, placeholders: 0, emptyHeadings: 0, articles: 205, sections: 16 };

// ── The constitutions of 1867 and 1919 from de.wikisource ────────────────────

/**
 * The two constitutions, each a page of de.wikisource's Reichsgesetzblatt project typed straight from the scans of the
 * Gesetzblatt between {{Seite}} marks: the book's title, the page and the revision read (from the dump of 1 December
 * 2026, wsdump.mjs) with the SHA-256 of its wikitext, and the Gesetzblatt's first and last pages; `role`, which gives
 * the module's reading of its lines (constitutionSections); `itemFormat`, how a numbered item the wikitext writes as #
 * is labelled; `errata` (each matched in the wikitext as often as it says: see the header) and `regroup` (runs of the
 * lines read set as other lines, every letter kept: see the header).
 */
export const CONSTITUTIONS = [
  {
    year: 1867,
    title: "Verfassung des Norddeutschen Bundes (1867)",
    page: "Verfassung des Norddeutschen Bundes",
    revid: 5108015,
    sha256: "932800a5cdfc55d67d09ef6bf4a21f5db989145075b45b0000f340350cb54ba9",
    pages: [1, 23],
    role: () => role1867,
    errata: [
      // p. 2, Art. 1.
      ["Sachsen-Meinigen", "Sachsen-Meiningen"],
      // p. 3, Art. 3.
      ["Beerdigung verstorbener Staatsangehöriger bestehen", "Beerdigung verstorbener Staatsangehörigen bestehen"],
      // p. 4, Art. 4 and 5.
      ["auf den mehrere Staaten gemeinsamen", "auf den mehreren Staaten gemeinsamen"],
      ["Requisitionen überhaupt;", "Requisitionen überhaupt,"],
      ["für die Aufrechterhaltung der bestehenden Einrichtung ausspricht", "für die Aufrechterhaltung der bestehenden Einrichtungen ausspricht"],
      // p. 7, Art. 16 and 17.
      ["zu ernennenden Kommissarien", "zu ernennende Kommissarien"],
      ["Ausfertigung und Verkündung der Bundesgesetze", "Ausfertigung und Verkündigung der Bundesgesetze"],
      // p. 9, Art. 28 and 29.
      ["Der Reichstag beschließt mit absoluter", "Der Reichstag beschließt nach absoluter"],
      ["sind die Vertreter des gesammten", "sind Vertreter des gesammten"],
      // p. 10, Art. 31 and 35.
      ["kann keine Mitglied", "kann kein Mitglied"],
      ["zur Sicherung der gemeinsamen Zollgrenze", "zur Sicherung der gemeinschaftlichen Zollgrenze"],
      // p. 11, Art. 37 and 38.
      ["Im Falle der Meinungsverschiedenheiten giebt", "Im Falle der Meinungsverschiedenheit giebt"],
      ["für Aufrechterhaltung der bestehenden Vorschrift oder Einrichtung ausspricht; in allen", "für Aufrechthaltung der bestehenden Vorschrift oder Einrichtung ausspricht, in allen"],
      ["Verwaltungskosten und zwar", "Verwaltungskosten und zwar:"],
      ["inländischem Salze – sobald solche, sowie ein Zoll von ausländischem Salze unter Aufhebung des Salzmonopols eingeführt sein wird – mit", "inländischem Salze — sobald solche, sowie ein Zoll von ausländischem Salze unter Aufhebung des Salzmonopols eingeführt sein wird — mit"],
      // p. 12, Art. 39.
      ["Quartalsextrakte", "Quartalextrakte"],
      // p. 13, Art. 44 and 46.
      ["von einer Bahn auf eine andere", "von einer Bahn auf die andere"],
      ["für den Transport namentlich von Getreide", "für den Transport, namentlich von Getreide"],
      // p. 14, Art. 50.
      ["zu anderen Deutschen und außerdeutschen Post-", "zu anderen Deutschen oder außerdeutschen Post-"],
      // p. 15, Art. 50 to 52.
      ["(z. B. Direktoren, Räthe", "(z. B. der Direktoren, Räthe"],
      ["für den lokalen und technischen Bereich bestimmten", "für den lokalen und technischen Betrieb bestimmten"],
      ["Hinsichtlich der dort befindlichen Deutschen Anstalten", "Hinsichts der dort befindlichen Deutschen Anstalten"],
      ["sich darnach herausstellenden Postüberschüsse gehabt hat", "sich darnach herausstellenden Postüberschusse gehabt hat"],
      ["den einzelnen Staaten, die sich für dieselben ergebenden Quoten", "den einzelnen Staaten die sich für dieselben ergebenden Quoten"],
      ["hört jene Unterscheidung auf", "hört jede Unterscheidung auf"],
      ["in ungetheilter Aufrechnung nach dem Artikel 49.", "in ungetheilter Aufrechnung nach dem in Artikel 49."],
      // p. 16, Art. 52 and 54.
      ["Von den während der vorgedachten acht Jahre", "Von der während der vorgedachten acht Jahre"],
      ["das Verfahren zur Ermittlung der Ladungsfähigkeit", "das Verfahren zur Ermittelung der Ladungsfähigkeit"],
      ["dürfen die Unterhaltung und gewöhnlichen Herstellung dieser Anstalten", "dürfen die zur Unterhaltung und gewöhnlichen Herstellung dieser Anstalten"],
      // p. 17, Art. 56.
      ["Das gesammte Norddeutsche Konsulatswesen", "Das gesammte Norddeutsche Konsulatwesen"],
      ["In dem Amtsbezirk des Bundeskonsuln", "In dem Amtsbezirk der Bundeskonsuln"],
      // p. 17 f., Art. 59.
      ["dem stehenden Heere – und zwar die ersten drei Jahre bei den Fahnen, die letzten vier Jahre in der Reserve – und", "dem stehenden Heere — und zwar die ersten drei Jahre bei den Fahnen, die letzten vier Jahre in der Reserve — und"],
      // p. 19, Art. 64.
      ["Der Höchstkommandirende eine Kontingents", "Der Höchstkommandirende eines Kontingents"],
      // p. 20, Art. 69.
      ["Alle Einnahmen und Ausgabe des Bundes", "Alle Einnahmen und Ausgaben des Bundes"],
      // p. 21, Art. 71.
      ["Während der im Artikel 60. normirten", "Während der im Art. 60. normirten"],
      // p. 22, Art. 76 and 77.
      ["Streitigkeiten zwischen den verschiedenen Bundesstaaten", "Streitigkeiten zwischen verschiedenen Bundesstaaten"],
      ["in deren Verfassungen nicht eine Behörde", "in deren Verfassung nicht eine Behörde"],
      ["zu Erledigung zu bringen", "zur Erledigung zu bringen"],
      ["der Fall der Justizverweigerung", "der Fall einer Justizverweigerung"],
      // p. 23, the Publikandum's close.
      ["Bundesgesetzblatt der Norddeutschen Bundes", "Bundesgesetzblatt des Norddeutschen Bundes"],
    ],
    regroup: [
      [["Verfassung", "des", "Norddeutschen Bundes."], "join"],
      [["Seine Majestät der König von Preußen, Seine Majestät der König von Sachsen…", "Verfassung", "haben."], "join"],
      [["Der Bundesrath besteht aus den Vertretern der Mitglieder des Bundes…", "17 Stimmen", "führt,"], "join"],
      [["Summa 43 ."], ["Summa 43."]],
      [["(L. S.)", "Wilhelm."], "join"],
    ],
  },
  {
    year: 1919,
    title: "Verfassung des Deutschen Reichs (1919)",
    page: "Verfassung des Deutschen Reichs (1919)",
    revid: 5098261,
    sha256: "542395ce66d03f2224c018ff8e9cb44316fbcdcb88bc5e82c69505c66378b884",
    pages: [1383, 1418],
    role: role1919,
    errata: [
      // p. 1406, Art. 124.
      ["Dieses Recht kann nicht durch Vorbeugungsmaßregeln", "Dies Recht kann nicht durch Vorbeugungsmaßregeln"],
      // p. 1418, Art. 181.
      ["Das deutsche Volk hat durch seine Nationalversammlung", "Das Deutsche Volk hat durch seine Nationalversammlung"],
    ],
    regroup: [],
  },
];

/** The page's wikitext at its pinned revision, checked against its SHA-256. */
export async function constitutionWikitext(spec, options = {}) {
  const page = await wsPage(spec.page, { revid: spec.revid, ...options });
  const sha256 = textSha256(page.text);
  if (spec.sha256 && sha256 !== spec.sha256) throw new Error(`${ID}: ${spec.page} at ${spec.revid} has SHA-256 ${sha256}, expected ${spec.sha256}`);
  return page.text;
}

/** Wikitext that is the page's furniture, not the Gesetzblatt's text, removed before the lines are read. */
const FURNITURE = [
  /^\{\{Gesetzestext[\s\S]*?\n\s*\}\}\n/, // the header box
  /^__TOC__$/gm,
  /^<br style="clear:both;" \/>$/gm,
  /^\{\{BlockSatzStart\}\}$/gm,
  /^\{\{references\}\}$/gm,
  /^==\s*Druckfehler-Berichtigung\s*==$/gm, // the heading of the notes below
  /^\[\[(?:Kategorie:[^\]]*|[a-z]{2}:[^\]]*)\]\]$/gm, // categories and interwiki links
  /\{\{Anker\|[^}]*\}\}/g,
  /<ref>[\s\S]*?<\/ref>/g, // the editors' notes on the official corrigenda the text follows
];

/** {{Seite|n||file}}: where a page of the Gesetzblatt begins. */
const SEITE = /\{\{Seite\|(\d+)\|[^}]*\}\}/g;
/** {{idt}} and {{idt2|n}}: a gap the print leaves between the names of a line of signatures, or before a word. */
const IDT = /\{\{idt2?(?:\|[^}]*)?\}\}/g;

/** A piece of wikitext as plain text: templates, links, markup and tags gone, one space between words. */
const plainText = (wikitext) =>
  cleanDeWikitext(wikitext)
    .replace(/[\s\u00A0]+/g, " ")
    .trim();

/**
 * The lines of a constitution's page, in order: { kind, text, page, level? }, kind "heading" (with its level, the
 * number of = around it), "line" (a paragraph, an indented paragraph or an item, whatever its indent), "item" (a
 * numbered list item, # in the wikitext, numbered `itemFormat(n)`), "centre" (a centred line: a title or a line of the
 * signatures, a gap between names parting them into lines), "row" (a table row, its cells joined by a space) and
 * "rule" (----). The Gesetzblatt's own heading of the act ("(Nr. 1.) Publikandum. Vom 26. Juli 1867.") is left out,
 * and so is the page's furniture. `page` is the Gesetzblatt's page the line begins on.
 */
export function wikitextLines(wikitext, { itemFormat = (n) => `${n}.`, what = ID } = {}) {
  let text = wikitext.replace(/\r\n?/g, "\n");
  for (const re of FURNITURE) text = text.replace(re, "");
  const out = [];
  let page = null;
  let number = 0;
  let table = null;
  const push = (kind, raw, extra = {}) => {
    const value = plainText(raw);
    if (value) out.push({ kind, text: value, page, ...extra });
  };
  for (const source of text.split("\n")) {
    const startPage = page;
    // A page mark inside the line: the line begins on the page before it, the text after it is on the next page.
    for (const m of source.matchAll(SEITE)) page = Number(m[1]);
    const line = source.replace(SEITE, "").trim();
    const at = startPage ?? page;
    if (table) {
      if (/^\|\}/.test(line)) {
        if (table.cells.length) out.push({ kind: "row", text: table.cells.join(" "), page: at });
        table = null;
      } else if (/^\|-/.test(line)) {
        if (table.cells.length) out.push({ kind: "row", text: table.cells.join(" "), page: at });
        table.cells = [];
      } else if (/^\|/.test(line)) {
        const cell = line.slice(1).replace(IDT, " ").split("|").at(-1);
        const value = plainText(cell);
        if (value) table.cells.push(value);
      } else if (line) throw new Error(`${what}: a line inside a table that is no cell: "${line}"`);
      continue;
    }
    if (!line) continue;
    if (/^:*\{\|/.test(line)) {
      table = { cells: [] };
      continue;
    }
    const heading = /^(=+)\s*(.*?)\s*\1$/.exec(line);
    if (heading) {
      number = 0;
      push("heading", heading[2], { level: heading[1].length, page: at });
      continue;
    }
    if (/^-{4,}$/.test(line)) {
      out.push({ kind: "rule", text: "", page: at });
      continue;
    }
    if (/^<small>.*<\/small>$|^<br \/><small>.*<\/small>$/.test(line)) continue;
    const item = /^#\s*(.*)$/.exec(line);
    if (item) {
      number++;
      push("item", `${itemFormat(number)} ${item[1]}`, { page: at });
      continue;
    }
    number = 0;
    const centre = /^<(center|div style="text-align: center;")>(.*)<\/(?:center|div)>(?:<\/?br\s*\/?>)?$/.exec(line);
    if (centre && /^(?:<nowiki>)?_+(?:<\/nowiki>)?$/.test(centre[2].trim())) {
      out.push({ kind: "rule", text: "", page: at });
      continue;
    }
    if (centre) {
      for (const piece of centre[2].split(IDT)) push("centre", piece, { page: at });
      continue;
    }
    if (/<\/?(?:center|div)\b/.test(line)) throw new Error(`${what}: a centred line the reader does not know: "${line}"`);
    push("line", line.replace(/^:+/, "").replace(IDT, " "), { page: at });
  }
  if (table) throw new Error(`${what}: a table left open`);
  return out;
}

/**
 * Runs of lines set as other lines (`regroup`: [[from, to]]): `from` the texts of consecutive lines, found once (a text
 * ending in "…" matches a line that starts with it), and `to` the lines that stand for them, with the kind of the
 * run's first line, or "join" for one line of them all joined by a space: a sentence the print breaks around a centred
 * word ("…wird nachstehende" / "Verfassung" / "haben."), a title the print sets on three lines, a table's rows that
 * carry on the sentence before it. Throws unless the run is found once and its letters and figures are kept, in order.
 */
export function regroupLines(lines, regroup, what = ID) {
  let out = [...lines];
  const letters = (texts) => texts.join("").replace(/[^\p{L}\p{N}]/gu, "");
  const matches = (text, pattern) => (pattern.endsWith("…") ? text.startsWith(pattern.slice(0, -1)) : text === pattern);
  for (const [from, to] of regroup) {
    const starts = out.flatMap((line, i) => (from.every((pattern, k) => out[i + k] && matches(out[i + k].text, pattern)) ? [i] : []));
    if (starts.length !== 1) throw new Error(`${what}: the lines "${from.join(" / ")}" found ${starts.length} times`);
    const [i] = starts;
    const texts = out.slice(i, i + from.length).map((line) => line.text);
    const into = to === "join" ? [texts.join(" ")] : to;
    if (letters(texts) !== letters(into)) throw new Error(`${what}: regrouping "${texts[0].slice(0, 40)}…" changes its words`);
    out = [...out.slice(0, i), ...into.map((text) => ({ ...out[i], text })), ...out.slice(i + from.length)];
  }
  return out;
}

/** What opens an item of a list in the constitutions: "1)" and "a)" in 1867, "1." in 1919 and GII's labels. */
export const ITEM = /^(?:\d+[a-z]?[.)]|[a-z]{1,3}\)|[IVX]+\.|[A-Z]\.)\s/u;
/** The first item of a list, which stays with what introduces it. */
export const FIRST_ITEM = /^(?:1[.)]|a{1,3}\)|I\.|A\.)\s/u;

/**
 * Where a passage of the work may end (for the corpus tests' OWN_ENDINGS and `node scripts/check-book.mjs
 * grundgesetz-und-verfassungen --lang=de --ends=<PASSAGE_END.source>`): on a sentence or a clause, or on an item of a
 * list (passageEnd in strafprozessordnung.mjs), or on the last of the signatures under the constitution of 1919, which
 * the print sets without a stop ("Dr. Bell").
 */
export const PASSAGE_END = new RegExp(`${passageEnd(ITEM).source}|(?:^|\\n)Dr\\. Bell$`, "u");

/**
 * A constitution's sections ([{ label, blocks }], blocks for groupStatute) from its lines, by `role(line)`, the
 * module's reading of each line: "drop" (Wikisource's own heading, a printed rule), "start" (a section begins at a line
 * of the text, with `label` and the `headings` it opens with: the constitution's title over its preamble), "section"
 * (a heading that begins a section, with `label` and the heading lines it sets, "I. Bundesgebiet."), "part" (a heading
 * over sections, "Erster Hauptteil", its lines set before the first unit under it), "unit" (an article's heading,
 * "Artikel 1.", which opens a block), "break" (a line that begins a block of its own after an article: the closing
 * formula, the date) or "text" (a line of the block). Throws on a section that comes twice or on text before the
 * first section.
 */
export function constitutionSections(lines, role, what = ID) {
  const sections = [];
  let pending = [];
  let block = null;
  const open = (label) => {
    if (sections.some((section) => section.label === label)) throw new Error(`${what}: the section "${label}" comes twice`);
    sections.push({ label, blocks: [] });
    block = null;
  };
  const text = (line) => {
    if (!sections.length) throw new Error(`${what}: "${line.text.slice(0, 40)}" comes before the first section`);
    if (!block) {
      block = { headings: pending, lines: [] };
      pending = [];
      sections.at(-1).blocks.push(block);
    }
    block.lines.push(line.text);
  };
  for (const line of lines) {
    const r = role(line);
    if (r.kind === "drop") continue;
    if (r.kind === "section" || r.kind === "start") {
      open(r.label);
      pending = [...pending, ...(r.headings ?? [])];
      if (r.kind === "start") text(line);
    } else if (r.kind === "part") {
      pending = [...pending, ...r.headings];
      block = null;
    } else if (r.kind === "unit") {
      if (!sections.length) throw new Error(`${what}: the unit "${line.text}" comes before the first section`);
      block = { headings: [...pending, r.heading], lines: [] };
      pending = [];
      sections.at(-1).blocks.push(block);
    } else if (r.kind === "break") {
      block = null;
      text(line);
    } else if (r.kind === "text") text(line);
    else throw new Error(`${what}: an unknown role "${r.kind}"`);
  }
  if (pending.length) throw new Error(`${what}: headings with nothing under them: ${pending.join(" / ")}`);
  const empty = sections.flatMap((section) => section.blocks).find((b) => !b.lines.length);
  if (empty) throw new Error(`${what}: "${empty.headings.join(" / ")}" has no text`);
  return sections;
}

/** A heading's label: its text without the stop the print sets after it ("I. Bundesgebiet." → "I. Bundesgebiet"). */
const labelOf = (text) => text.replace(/\.$/, "");

/** The roles of the lines of 1867 (see constitutionSections): the Publikandum, the title and preamble, fifteen Abschnitte. */
function role1867(line) {
  if (line.kind === "rule") return { kind: "drop" };
  if (line.kind === "heading") return line.level === 2 ? { kind: "section", label: labelOf(line.text), headings: [line.text] } : { kind: "unit", heading: line.text };
  if (line.text === "Wir Wilhelm, von Gottes Gnaden König von Preußen etc.") return { kind: "start", label: "Publikandum" };
  if (line.text === "Verfassung des Norddeutschen Bundes.") return { kind: "section", label: "Präambel", headings: [line.text] };
  if (line.text.startsWith("unter dem 25. Juni d. J. verkündet worden")) return { kind: "break" };
  return { kind: "text" };
}

/**
 * The roles of the lines of 1919: the preamble, the two Hauptteile and their Abschnitte, each label citing its
 * Hauptteil ("Erster Hauptteil, Erster Abschnitt: Reich und Länder"), and the Übergangs- und Schlußbestimmungen. The
 * print sets each heading's designation and title on lines of their own ("Erster Hauptteil" / "Aufbau und Aufgaben des
 * Reichs"), where Wikisource joins them with a colon.
 */
function role1919() {
  let hauptteil = null;
  return (line) => {
    if (line.kind === "heading") {
      const [bez, titel] = line.text.split(": ");
      if (line.level === 2 && /^\S+ Hauptteil$/.test(bez) && titel) {
        hauptteil = bez;
        return { kind: "part", headings: [bez, titel] };
      }
      if (line.level === 2 && line.text === "Übergangs- und Schlußbestimmungen") {
        hauptteil = null;
        return { kind: "section", label: line.text, headings: [line.text] };
      }
      if (line.level === 3 && hauptteil && /^\S+ Abschnitt$/.test(bez) && titel) return { kind: "section", label: `${hauptteil}, ${bez}: ${titel}`, headings: [bez, titel] };
      if (line.level === 4 && /^Artikel \d+$/.test(line.text)) return { kind: "unit", heading: line.text };
      throw new Error(`${ID}: an unexpected heading in 1919, "${line.text}"`);
    }
    if (line.text.startsWith("Das Deutsche Volk, einig in seinen Stämmen")) return { kind: "start", label: "Präambel" };
    if (line.text === "Schwarzburg, den 11. August 1919.") return { kind: "break" };
    return { kind: "text" };
  };
}

/**
 * A constitution's sections, each given its book: its page's wikitext at the pinned revision, `errata` applied (each
 * matched as often as it says), read into lines (wikitextLines), regrouped (`regroup`) and read into sections by its
 * roles.
 */
export async function constitutionBook(spec, options = {}) {
  const what = `${ID} ${spec.year}`;
  const wikitext = applyErrata(await constitutionWikitext(spec, options), spec.errata, what);
  const lines = regroupLines(wikitextLines(wikitext, { itemFormat: spec.itemFormat, what }), spec.regroup, what);
  return constitutionSections(lines, spec.role(), what).map((section) => ({ book: spec.title, ...section }));
}

/** Every book's sections, in order: the Grundgesetz, then 1867 and 1919. */
export async function workSections(options = {}) {
  const sections = await ggSections();
  for (const spec of CONSTITUTIONS) sections.push(...(await constitutionBook(spec, options)));
  return sections;
}

export default {
  id: ID,
  title: "Das Grundgesetz und die Verfassungen von 1867 und 1919",
  englishTitle: "The Basic Law and the German Constitutions of 1867 and 1919",
  language: "de",
  author: "Deutschland",
  category: "history-documents",
  yearLabel: "1867–1949",
  description:
    "Das Grundgesetz für die Bundesrepublik Deutschland in seiner geltenden Fassung, mit den Artikeln der Weimarer Verfassung, die es übernimmt, und die Verfassungen des Norddeutschen Bundes von 1867 und des Deutschen Reichs von 1919, jede vom Eingang bis zu den Unterschriften.",
  credit: { text: "gesetze-im-internet.de (Grundgesetz)", url: "https://www.gesetze-im-internet.de/gg/" },
  joiner: "\n",
  books: [
    {
      title: GG_TITLE,
      load: () => workSections(),
      units: (sections, helpers) => statuteUnits(sections, helpers, { item: ITEM, firstItem: FIRST_ITEM, end: PASSAGE_END, what: ID }),
    },
  ],
};
