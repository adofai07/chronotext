// Flegeljahre. Eine Biographie, Jean Paul (Johann Paul Friedrich Richter, 1763–1825): the novel of the twins Walt and
// Vult Harnisch, which Jean Paul left unfinished after its fourth volume, printed in four "Bändgen" (Tübingen: Cotta,
// 1804–1805).
//
// Source: the Deutsches Textarchiv's TEI files paul_flegeljahre01_1804 to paul_flegeljahre04_1805 (copy:
// Staatsbibliothek zu Berlin, Yw 1472-1<a> R), read by OCR and corrected by native speakers to the DTA's rules, from
// its core-corpus Belletristik ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins by SHA-256; each file is
// pinned besides (PARTS). The XML is CC BY-SA 4.0, credited (`credit`); the text itself is in the public domain.
// Edition: the first edition, the only one published in Jean Paul's lifetime; its print is in Fraktur, and the DTA's is
// the one proofread transcription of it.
//
// Cleaning: _dta.mjs applies the German works' spelling rule (ſ becomes s, a word broken at a line's end is joined) and
// leaves out the running heads, the signatures and Jean Paul's footnotes, as every footnote goes; the print's spelling
// and punctuation stay ("jezt", "Mädgen", "Kazensilber", "HofFiskalis", his capitals inside compounds, "179*"), and so
// do its slips ("Hurham", "Schonaker", "Flantotraversisten", "im Ranschen"), which the transcription keys faithfully.
// The apostrophe is the curved one throughout, and no space stands before a colon, semicolon, question or exclamation
// mark (germanSpacing: the second volume's print sets four). Fraktur's one capital for I and J, which the transcription
// keys as J in some places ("Jzt", "Jxions Rad") and as I in others ("Izt"), is an I before a consonant (frakturI in
// scripts/works/de/_fraktur-i.mjs). The print repeats a quotation's mark at the start of each
// of its lines, and the reading takes those out (_dta.mjs's `lineQuotes`, and lineDashQuotes for those before a dash or
// a bracket); five fractions set with a bar, which the transcription keys in TeX, are figures with a slash ("1/64").
// The first volume's errata ("Druckfehler des I. Bändgens", printed in it and again in the third) are applied (ERRATA),
// the striking of "H." on p. 147 among them. The transcription was collated word by word with the TextGrid Repository's
// text of Norbert Miller's edition (Hanser, 1959–63; textgrid:qmqm.0), whose spelling is modernised: of the readings
// that differ by letters Fraktur or Antiqua set alike, or by a letter, those found in no other text of the DTA's core
// corpus and a selection of the others were read on the DTA's page images. Most are the print's own; the misreadings
// found (ERRATA) are letters Fraktur sets alike ("Cy" for "Gy", "Nöthe" for "Röthe", "Buren" for "Buxen", "Clysien",
// "Spiners", "odel", "Folgt", "daraus", "seinen" for "feinen", "Wiederkunst", "Bar" for "Bär"), the long s of words set
// in Antiqua keyed as f ("differtatiuncula", "Affocié", "Monfieur", "fanto"), and letters the print's worn type left
// half printed ("Grai", "oie", "Vilt"). The gaps the transcription leaves where the type did not take ("W[el]ch'",
// "ha[tte.]", "zw[ar]", "S[chö]ne", "[u]nd") are filled from the page images and Miller's text (PARTS' fixes).
//
// Line breaks (scripts/works/de/_line-breaks.mjs): a "ck" the print breaks at a line's end as "k-k" is spelt as it
// spells it within a line ("Stük-" / "ke": "Stücke", "lok-" / "ken"; ckAtBreaks).
//
// Left out: the title pages, the errata lists (applied instead), the volumes' end marks ("Ende des zweiten Bändgens."),
// the footnotes, and the three lines of metrical signs (˘ and –) the print sets over Walt's Streckvers "der Fremde"
// (vol. I, p. 196), which the transcription does not key. Nothing else of the novel is left out: it ends, unfinished,
// with Vult's flute fading down the street.
//
// Lines set apart, as the print sets them (setApart): a chapter's argument under its heading ("Testament — das
// Weinhaus."), the headings inside a chapter (the testament's "Klauseln", "Erster Polymeter."), a Streckvers's title
// and a letter's salutation, each a line of its own that opens the text after it; a letter's signature, its place and
// date ("v. D. H.", "Wina.", "Kuhnold."), each a line of its own that closes the text before it, so that no passage
// ends on a heading or opens on a signature; the items of the testament's list ("a) Einen Tag lang Klavierstimmer seyn
// — ferner"), each on a line; and the verses of Nro. 35. The transcription marks most of them only by their alignment,
// and the few it runs into a paragraph are set apart by the fixes to the TEI files (PARTS).
//
// Sections: the 64 numbered chapters, each named after a piece of a natural-history cabinet, and the "Nachtrag zu N.
// 56.", labelled as the print heads them ("Nro. 1. Bleiglanz" to "Nro. 64. Mondmilch vom Pilatusberg", "No. 58.
// Giftkuttel", "N. 59. Notenschnecke"); the print's old-style figures make "1" and "11" look like a Roman I, as the
// transcription keys them in two headings, and one heading lacks a space ("Nro.16."), all put right in PARTS' fixes.
// The four volumes are not sections of their own: the chapters are numbered through them.
//
// Passages: each chapter grouped scene by scene with groupBlocks (scripts/lib/sources/prose-verse.mjs), through the
// shared reader of mozart-auf-der-reise-nach-prag.mjs, which groups as groupProse does after cutting each sentence
// longer than a card at its clauses (after a comma where no ; or : will do, and after a dash inside a sentence, which
// Jean Paul sets as a pause: pauses), joins a fragment too short for a passage to a neighbour and reads every passage
// back against the text, so that nothing is left out, repeated or changed. A scene ends at a printed rule between two
// paragraphs, which the DTA marks, and before a heading inside a chapter; the passage after it opens after a hard break
// (`breakBefore`), which no merge crosses. A quotation a passage cuts is closed and reopened (`opens`, `closes`), and
// so is one inside another; where the print opens a paragraph with one speech and closes another in it without
// reopening the second, the paragraph reads as carrying a quotation on, and a passage that opens it begins with the
// mark grouping adds. Jean Paul's longest periods are cut at a comma (CUT_LIMIT).

import { dtaTei, sections } from "./_dta.mjs";
import { frakturI } from "./_fraktur-i.mjs";
import { curlyApostrophes, errataFor, readDta, scenesOf, sceneUnits, sectionsOf } from "./mozart-auf-der-reise-nach-prag.mjs";

export { BREAK } from "./mozart-auf-der-reise-nach-prag.mjs";

const ID = "flegeljahre";
/**
 * The share of passages that may end inside a sentence (check-book's --cut-limit, the corpus tests' limit for this
 * work): Jean Paul's periods run to a page and more with no ; or : in them, and 31 of 3502 passages (0.89%) end at a
 * comma where one is cut, among them chapter 6, which the print breaks off in mid-sentence ("ermesse die Welt aus
 * ihrer"), the argument of chapter 7 going on with it.
 */
export const CUT_LIMIT = 0.009;

/**
 * The four volumes: their TEI files and digests, and the fixes each needs in its TEI file, [as the file has it, as
 * read, how many times (1 if not given)], each read on the DTA's page images (see the header): the gaps the
 * transcription leaves where the print's type did not take or its copy is spoilt, filled; the figures of two chapters'
 * numbers, which the print's old-style figures make look like a Roman I; and the lines the print sets apart inside a
 * paragraph, which the transcription runs into it.
 */
export const PARTS = [
  {
    title: "Erstes Bändgen",
    dirName: "paul_flegeljahre01_1804",
    sha256: "c0397bad2b5d7d80de3f61581cdbad791a2eef2cd422ca450c4da3c2adba5558",
    fixes: [
      ['<hi rendition="#aq #sup">ro</hi>. <hi rendition="#aq #b">I</hi><hi rendition="#b">.</hi> <hi rendition="#b #g">Bleiglanz</hi>', '<hi rendition="#aq #sup">ro</hi>. <hi rendition="#aq #b">1</hi><hi rendition="#b">.</hi> <hi rendition="#b #g">Bleiglanz</hi>'],
      ['<hi rendition="#aq">II</hi><hi rendition="#b">.</hi> <hi rendition="#b #g">Fiſetholz.</hi>', '<hi rendition="#aq">11</hi><hi rendition="#b">.</hi> <hi rendition="#b #g">Fiſetholz.</hi>'],
      ['<hi rendition="#aq #sup">ro.</hi>16. <hi rendition="#b">Bergguhr.</hi>', '<hi rendition="#aq #sup">ro.</hi> 16. <hi rendition="#b">Bergguhr.</hi>'],
      // p. 81: "Strekvers", a letter its copy has lost.
      ['St<gap unit="chars" quantity="1"/>ek¬', "Strek¬"],
      // p. 147: "der H. Wirth", which the book's errata strike out ("streiche H. weg"), and its copy has spoilt.
      ['der <gap unit="chars" reason="illegible"/> Wirth', "der Wirth"],
      // p. 196: the title of Walt's Streckvers, set on a line of its own, and the three lines of metrical signs set
      // over it, which the transcription does not key and the work leaves out.
      ['ſchrieben<lb/>\n<hi rendition="#c">der Fremde.</hi></p> <gap unit="lines" reason="insignificant" quantity="3"/>', 'ſchrieben</p>\n<p rendition="#c">der Fremde.</p>'],
      // p. 174: Vult's letter's salutation, on a line of its own.
      ['Jezt:<lb/>\n<hi rendition="#c">Walt!</hi></p>', 'Jezt:</p>\n<p rendition="#c">Walt!</p>'],
      // pp. 31–32: the place, date and signature that close the letter to the executors, in two centred columns.
      ['<p rendition="#c">Koburg den 6. Juny<lb/>', '<p rendition="#right">Koburg den 6. Juny<lb/>'],
      ['<p rendition="#c">ꝛc. ꝛc. ꝛc.<lb/>', '<p rendition="#right">ꝛc. ꝛc. ꝛc.<lb/>'],
      // p. 100: the marks the print repeats at the start of each line of a quotation inside another (the title of
      // Rohr's Haushaltungsrecht in the Schulz's speech), doubled, which _dta.mjs keeps.
      ['<lb/>\n„„', '<lb/>\n', 12],
      ['<pb n="101" facs="#f0111"/>\n„„', '<pb n="101" facs="#f0111"/>\n'],
      // p. 72: a quotation inside another that opens a page, which the reading would take for the print repeating the
      // outer one's mark, and the comma that closes it, keyed as a low single quotation mark.
      ['mit den Worten:<lb/>\n<pb n="72" facs="#f0082"/>\n„kriecht', 'mit den Worten: „kriecht'],
      ['nug‚“ indes', 'nug,“ indes'],
    ],
  },
  {
    title: "Zweites Bändgen",
    dirName: "paul_flegeljahre02_1804",
    sha256: "51a2b1ff61ae7a56d180eb47d47e6d1ce2e02fb5b8dc143c418d0271bca1991f",
    fixes: [
      // p. 190: "Welch'", whose two letters the type did not print; p. 214: "hatte.", likewise.
      ['W<gap unit="chars" quantity="1"/>ch\'', "Welch'"],
      ['ha<gap unit="chars" quantity="3"/> Walt', "hatte. Walt"],
      // p. 49: a Streckvers's title, which the transcription centres with the verse after it.
      ['<p rendition="#c"><hi rendition="#g">Die Ta\u0364uſchungen des Dichters.</hi><lb/>', '<p rendition="#c"><hi rendition="#g">Die Ta\u0364uſchungen des Dichters.</hi></p><p>'],
      // p. 157: the title the extra sheet is headed with, on a line of its own.
      ['u\u0364berſchrieben<lb/>\n<hi rendition="#c"><hi rendition="#aq #g">Vox humana</hi> <hi rendition="#g">— Konzert</hi>.</hi></p>', 'u\u0364berſchrieben</p>\n<p rendition="#c"><hi rendition="#aq #g">Vox humana</hi> <hi rendition="#g">— Konzert</hi>.</p>'],
    ],
  },
  { title: "Drittes Bändgen", dirName: "paul_flegeljahre03_1804", sha256: "caaf067248850059377164ea7298564014f3247c36b4f1fab7c78cb8718545c1", fixes: [] },
  {
    title: "Viertes Bändchen",
    dirName: "paul_flegeljahre04_1805",
    sha256: "53552451ba56f3fc42770eecfa6859fbfa0679be7892a2030a3bed76167c11f0",
    fixes: [
      // p. 26: "zwar"; p. 230: "Schöne"; p. 238: "und": letters the type did not print.
      ['Und zw<gap/> bei¬', "Und zwar bei¬"],
      ['eine arme S <gap unit="chars" reason="illegible"/> <gap unit="chars" reason="illegible"/>ne', "eine arme Schöne"],
      ['<gap unit="chars" reason="illegible"/>nd regelt', "und regelt"],
      // p. 125: the signature that closes the preface to the fourth volume's account, set right and centred.
      ['z. B.<lb/>\n<hi rendition="#c">Ihr</hi><lb/>\n<hi rendition="#right">teſtirter</hi></p>', 'z. B.</p>\n<p rendition="#right">Ihr<lb/>\nteſtirter<lb/>'],
      ['<p>Bayreuth, d. 13. Auguſt 1804. <space dim="horizontal"/> Biograph,<lb/>\n<hi rendition="#right">J. P. F. <hi rendition="#g">Richter</hi>?</hi></p>', 'Bayreuth, d. 13. Auguſt 1804. Biograph,<lb/>\nJ. P. F. <hi rendition="#g">Richter</hi>?</p>'],
    ],
  },
];

/** The book's end marks, "Ende des zweiten Bändgens." and the like, which are not the work's. */
const END_MARK = /<p rendition="#c">(?:<hi rendition="#g">)?Ende des (?:zweiten|dritten|vierten) Ba\u0364nd(?:gens|chens)(?:<\/hi>)?\.<\/p>/g;

/**
 * The lines the print sets apart, which the transcription marks by their alignment alone, as lines of their own: a
 * paragraph set right (a letter's signature, its place and date) closes the text before it, and one centred (a
 * Streckvers's title, a salutation) opens the text after it; a chapter's argument is centred too, and stays as it is.
 * The volumes' end marks go. Throws unless the counts are those found (`counts`: end marks, right, centred).
 */
function setApart(xml, what, [ends, right, centred]) {
  const found = [0, 0, 0];
  const out = xml
    .replace(END_MARK, () => (found[0]++, ""))
    .replace(/<p rendition="#right">([\s\S]*?)<\/p>/g, (_, inner) => (found[1]++, `<signed>${inner}</signed>`))
    .replace(/(?<!<argument>)<p rendition="#c">([\s\S]*?)<\/p>/g, (_, inner) => (found[2]++, `<dateline>${inner}</dateline>`));
  if (found.join() !== [ends, right, centred].join()) throw new Error(`${what}: ${found.join(", ")} end marks, lines set right and centred, not ${[ends, right, centred].join(", ")}`);
  return out;
}

/**
 * The marks the print repeats at the start of each line of a quotation (Die Räuber's way), before a dash or a bracket,
 * which _dta.mjs keeps, since it takes a repeated mark only before a letter: a „ at a line's start inside a paragraph
 * whose quotation is open there goes. Throws unless it finds `count`.
 */
function lineDashQuotes(xml, what, count) {
  let found = 0;
  const out = xml.replace(/<p\b[^>]*>[\s\S]*?<\/p>/g, (p) =>
    p.replace(/<lb\/>\n((?:<pb[^>]*\/>\n)?)„(?=[—(])/g, (whole, pb, at) => {
      const before = p.slice(0, at).replace(/<[^>]+>/g, "");
      const open = (before.match(/„/g) ?? []).length - (before.match(/[“”‟]/g) ?? []).length;
      if (open <= 0) return whole;
      found += 1;
      return `<lb/>\n${pb}`;
    }),
  );
  if (found !== count) throw new Error(`${what}: ${found} marks repeated at a line's start before a dash or bracket, not ${count}`);
  return out;
}

/** How many marks lineDashQuotes takes out of each volume. */
const LINE_DASH_QUOTES = [1, 0, 0, 7];

/** What setApart finds in each volume: end marks, paragraphs set right, paragraphs centred. */
const SET_APART = [
  [0, 3, 3],
  [1, 4, 6],
  [1, 2, 2],
  [1, 4, 2],
];

/**
 * Errata, [as read, as printed or meant, how many times (1 if not given)], each read on the DTA's page images: the
 * book's own (the first volume's "Druckfehler", which the third repeats; the striking of "H." on p. 147 is a fix to the
 * TEI file, PARTS), then the transcription's misreadings.
 */
export const ERRATA = [
  // The book's errata for the first volume, by page and line.
  ["der Hoffiskal Knol, derselbe gefragt", "der Hoffiskal Knol, der selber gefragt"], // 31, 9
  ["Gerechtsame und Territorine darinn", "Gerechtsame und Territorien darinn"], // 57, 10
  ["liefen die Poststraßen und der Bach", "liefen die Poststraße und der Bach"], // 79, 12
  ["und über ihn hinaus brannten", "und über dasselbe hinaus brannten"], // 79, 17
  ["seine NotarienHände seyn", "seine NotarienHändel seyn"], // 96, 6
  ["eine hochgewölkte Stirne", "eine hochgewölbte Stirne"], // 96, 9
  ["im Reiche sind viel, nämlich", "im Reiche seynd viel, nämlich"], // 98, 11
  ["Und sez’ ich nicht jede Bücherlotterie", "Und sez’ ich nicht in jede Bücherlotterie"], // 100, 18
  ["und verstehe die gescheutesten", "und erstehe die gescheutesten"], // 100, 19
  ["wo Kränze und Brunnen zu machen", "wo Kränze um Brunnen zu machen"], // 101, 5 from the foot
  ["auf Pfähle oder in Thüren zu", "auf Pfähle oder in Thurme zu"], // 112, 2 from the foot
  ["wie zergangen und verblüht da", "wie zergangen und verblüft da"], // 119, 6
  ["Wonne herrsche jezt!", "Wonne herrsche jez!"], // 121, 2
  ["Wenn freilich jezt die Bestie", "Wenn sich freilich jezt die Bestie"], // 138, 5 from the foot
  ["quoll jezt die Brust wol von", "quoll jezt die Brust voll von"], // 155, 9 from the foot
  ["Für sie schreibe dergleichen", "Für sie schreiben dergleichen"], // 167, 4
  ["so viele Homeriden schreiben und", "so viele Homeriden schrieben und"], // 173, 2
  ["es jeden Markttag ein Wochenblatt", "es jeden Markttag im Wochenblatt"], // 204, 10
  // The transcription's misreadings: letters Fraktur sets alike (f and long s, C and E or G, N and R, r and x, a and
  // ä, n and u), the long s of a word set in Antiqua keyed as f, and letters the print's worn type left half printed.
  ["„Herr Grai, (sagte", "„Herr Graf, (sagte"],
  ["mit dem Aufschube ihrerAuslieferung", "mit dem Aufschube ihrer Auslieferung"],
  ["oder Freiin, oie du", "oder Freiin, die du"],
  ["vernehmen, daß Vilt sagte", "vernehmen, daß Vult sagte"],
  ["das Stimmen des Spiners wartete", "das Stimmen des Spinets wartete"],
  ["eine schöne differtatiuncula pro", "eine schöne dissertatiuncula pro"],
  ["und der Bratschift fasten", "und der Bratschist fasten"],
  ["rief fanto Gennaro", "rief santo Gennaro"],
  ["Ein Affocié von Neupeter", "Ein Associé von Neupeter"],
  ["chartularius - seriniarius - exceptor", "chartularius - scriniarius - exceptor"],
  ["als Maus odel Maulwurf", "als Maus oder Maulwurf"],
  ["denn von Clysien und", "denn von Elysien und"],
  ["mit beständiger Hinficht auf", "mit beständiger Hinsicht auf"],
  ["„Was, Monfieur? rief", "„Was, Monsieur? rief"],
  ["die Cy-Touwen des", "die Gy-Touwen des"],
  ["die Mitternachts-Nöthe abgespiegelt", "die Mitternachts-Röthe abgespiegelt"],
  ["Fahre wohl! Folgt mir,", "Fahre wohl! Folge mir,"],
  ["der nicht daraus gehorcht hatte", "der nicht darauf gehorcht hatte"],
  ["sich alles seinen und groben", "sich alles feinen und groben"],
  ["Europens Borsdorfer ausgesetzt", "Europens Borsdorfer aufgesetzt"],
  ["ausser Hauspump, Buren, Landesvater", "ausser Hauspump, Buxen, Landesvater"],
  ["zum Glück der Wiederkunst,", "zum Glück der Wiederkunft,"],
  ["tanzt, als der Bar.“", "tanzt, als der Bär.“"],
];

/** A chapter's heading: "Nro. 12. Unächte Wendeltreppe.", and the printings' "No." and "N." */
const CHAPTER = /^(?:Nro|No|N)\.\s?\S+\.\s|^Nachtrag zu N\. 56\./;
/**
 * The fractions the print sets with a bar (`<formula notation="TeX">\frac{1}{64}</formula>`, five in the fourth
 * volume), as figures with a slash; the print's own ½, ¼ and ⅛ stay.
 */
const FRACTION = /\\frac\{(\d+)\}\{(\d+)\}/g;
export const fractions = (text) => text.replace(FRACTION, "$1/$2");

/**
 * U+2015 HORIZONTAL BAR, for a dash inside a sentence while the text is grouped. Jean Paul sets a dash for a pause, as
 * often as a comma, and runs clause after clause between dashes ("…verbotene Bäume und Frucht- und Blumen-Sperren — auf
 * allen Gängen blühten …"), seldom two that set an aside apart, as groupCut reads a German dash inside a sentence; so
 * where a period longer than a card holds them, it may be cut after one, as after a comma (CLAUSE: the dash followed by
 * U+2063 INVISIBLE SEPARATOR and a comma, which groupCut cuts after, where a space follows the dash). A dash that opens
 * a sentence (after a stop, or at a paragraph's start) stays, as the sentence rules read it. Both are set back to the
 * dash after grouping (the text has neither of its own).
 */
const PAUSE = "\u2015";
const CLAUSE = "\u2015\u2063,";
const pauses = (text) => {
  if (/[\u2015\u2063]/.test(text)) throw new Error(`${ID}: a text with U+2015 or U+2063: "${text.slice(0, 60)}"`);
  return text.replace(/—( ?)/g, (dash, space, i) => (i === 0 || /[.!?…][“”‟’)]?[\s\uE050]*$/.test(text.slice(Math.max(0, i - 4), i)) ? dash : space ? `${CLAUSE}${space}` : PAUSE));
};
const dashes = (text) => text.replaceAll(CLAUSE, "—").replaceAll(PAUSE, "—");

/**
 * German spacing: no space before a colon, semicolon, question or exclamation mark, where the second volume's print
 * sets one four times ("gebuchet ?", "auf ;").
 */
const germanSpacing = (text) => text.replace(/(?<=[\p{L}\p{N}’)“])[ ]+(?=[:;!?])/gu, "");

/** A heading as a section label: its blanks single, without its final full stop. */
const label = (heading) => heading.replace(/\s+/g, " ").trim().replace(/\.$/, "");

/** The novel's text as sections [{ label, paragraphs }] in reading order (see the header). */
export function flegeljahre(xmls, { errata = ERRATA } = {}) {
  const fixes = errataFor(errata, ID);
  const read = (text) => fixes.apply(frakturI(germanSpacing(curlyApostrophes(fractions(text)))));
  const runs = PARTS.flatMap((part, p) => {
    const what = `${ID}: ${part.dirName}`;
    const doc = readDta(xmls[p], { what, sha256: part.sha256, fixes: part.fixes, lineQuotes: "drop", lines: ["signed", "dateline"], ck: true, transform: (xml) => lineDashQuotes(setApart(xml, what, SET_APART[p]), what, LINE_DASH_QUOTES[p]) });
    return sections(doc.body);
  });
  const out = sectionsOf(runs, {
    what: ID,
    read,
    labelOf: (run) => {
      const [chapter, ...heads] = run.path;
      if (!chapter) return null;
      if (!CHAPTER.test(chapter)) throw new Error(`${ID}: a division "${chapter}" outside the chapters`);
      return { label: label(chapter), heads };
    },
  });
  fixes.check();
  return out;
}

export default {
  id: ID,
  title: "Flegeljahre",
  englishTitle: "The Awkward Age",
  language: "de",
  author: "Jean Paul",
  category: "novels",
  yearLabel: "1804–1805",
  description: "Walt Harnisch, ein Notar mit Dichterseele, soll das Vermögen des reichen Van der Kabel erben, wenn er neun Lebensrollen durchläuft, während sein Zwillingsbruder Vult, der Flötenspieler, heimkehrt, mit ihm einen Doppelroman schreibt und davonzieht, als beide dieselbe Wina lieben.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${PARTS[0].dirName}` },
  books: [
    {
      title: "Flegeljahre",
      load: () => Promise.all(PARTS.map((part) => dtaTei("kernBelletristik", part.dirName))),
      units: (xmls, helpers) => {
        const units = flegeljahre(xmls).flatMap(({ label: section, paragraphs }) =>
          sceneUnits(scenesOf(paragraphs, `${ID}: ${section}`), helpers, { what: `${ID}: ${section}`, quoteStyle: "low", prepare: pauses, restore: dashes }).map((unit) => ({ section, ...unit })),
        );
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
