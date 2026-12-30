// Der Abentheurliche Simplicissimus Teutsch, Hans Jakob Christoffel von Grimmelshausen (c. 1622–1676), with its sixth
// book, the Continuatio: the life of Simplicius in the Thirty Years' War, which appeared under the name of "German
// Schleifheim von Sulsfort" in the autumn of 1668 with the date 1669 on its title page, and the Continuatio in 1669,
// both printed by Felsecker in Nürnberg under a false imprint ("Monpelgart, Johann Fillion").
//
// Source: the Deutsches Textarchiv's TEI files grimmelshausen_simplicissimus_1669 (copy: HAB Wolfenbüttel, M: Lo 2309)
// and grimmelshausen_continuatio_1669 (copy: Badische Landesbibliothek Karlsruhe, KK 400), keyed twice by non-native
// speakers to the DTA's rules, from its core-corpus Belletristik ZIP of 10 February 2026, which
// scripts/works/de/_dta.mjs pins by SHA-256; each file is pinned besides (PARTS). The XML is CC BY-SA 4.0, credited
// (`credit`); the text itself is in the public domain. Edition: the first printings, the original text, which is the
// famous one and the one the modern editions go back to; the later printings of the century altered its language.
// Gutenberg's text (55171) is Kolbenheyer's abridged modernisation and was not used.
//
// Cleaning: _dta.mjs applies the German works' spelling rule (ſ becomes s, a word broken at a line's end is joined) and
// takes the letters the DTA supplies where its copy is damaged and the corrections it makes; the print's spelling and
// punctuation stay: the virgule (/) that parts its clauses, the r rotunda (ꝛ, "Herꝛ", "ꝛc."), the bar over a letter
// that stands for a doubled one ("sam\u0303t", "dañ"), "GOtt", "vnd", Latin and French as set. The DTA keys the Fraktur
// capital that serves for I and J as J ("Jch", "Jnhalt"), and a J before a consonant is an I again (frakturI,
// scripts/works/de/_fraktur-i.mjs). The print's own slips stay ("vorhanben", "Solbaten", "begraden", "mein Knau", "eine
// Stund lebene"), as the page images show them; the transcription's are put right in ERRATA: the long s the keyers took
// for an f, which Fraktur sets alike but for the f's crossbar ("Speifen", "Einfidel", "eiferne", "Sächfischen"), found
// by looking for the words found in no other text of the DTA's core corpus that one letter from a word found in many,
// and read on the page images (40 places). Before the files are read (prepare, PARTS): a line of verse the print sets
// on in the next line, indented further, is joined to it as one line; the quotation marks the print sets in the margin
// of every line that holds a quotation (the old Hertzbruder's prophecy, p. 452), which mark lines, not words, go; and
// the capitals the print sets after a chapter's decorated initial ("JCh", "ALs", "ES eröffnet sich") are small letters,
// as they are without one. Three gaps the transcription leaves in the Continuatio where its copy's type is spoilt are
// filled from the page images ("etlichen", the semicolon after "wartete") and, for a figure the page no longer shows,
// from Borcherdt's edition (Berlin: Bong, [1921]), "24. Meilen".
//
// Line breaks (scripts/works/de/_line-breaks.mjs): a word broken at a line's end before "noch" or "wie" that is one
// word is read as one ("dan-" / "noch": "dannoch", "den-" / "noch"; wordsAtBreaks).
//
// Left out: the title pages and the engraving of the frontispiece, the tables of contents that open each book ("Jnhalt
// deß Ersten Buchs.", with the chapters' summaries), and nothing of the text. Kept: the verses under the frontispiece's
// engraving ("Ich wurde durchs Fewer wie Phoenix geborn."), which the transcription keys as its caption; the verses
// that open the Continuatio ("O wunderbares thun! O unbeständigs stehen"); and its Beschluß, the author's own afterword
// in the guise of a finder of the manuscript, signed with his initials in anagram ("H. I. C. V. G. P. zu Cernhein").
// The letters and songs set into the chapters keep their lines and their closing lines.
//
// Sections: "Titelkupfer" (the frontispiece's verses), then the chapters of the five books, labelled with the book as
// the print's running heads name it and the chapter as its heading prints it ("Erstes Buch, Das Erste Capitel", "Erstes
// Buch, Das X Capitel", "Fünfftes Buch, Das XXIV. Capitel"; the print heads two chapters of the fourth book "Das XXII.
// Capitel.", and the first, the 21st in the book's own table of contents, is labelled "Das XXI. Capitel"), then
// "Continuatio" (its opening verses), its chapters ("Continuatio, Das I. Capitel" to "Continuatio, Das XXVII. Capitel",
// the Dutch captain's "Relation" a line of its own at the head of the 24th, which the print sets over the chapter's
// heading) and "Continuatio, Beschluß".
//
// Passages: each chapter grouped with groupBlocks (scripts/lib/sources/prose-verse.mjs), through the shared reader of
// mozart-auf-der-reise-nach-prag.mjs, which groups as groupProse does after cutting each sentence longer than a card at
// its clauses and reads every passage back against the text, so that nothing is left out, repeated or changed. The
// print's periods run for half a page with only virgules between their clauses: while the text is grouped the virgule
// is read as the comma it stands for (virgules), so that such a period may be cut after one where no ; or : will do,
// and a bracket the print opens and never closes is no parenthesis (CUT_LIMIT). A period of 600 to 680 characters,
// which groupCut leaves whole, is cut once more at the clause end nearest its middle (splitLong, LONGEST), so that a
// card is mostly of a card's length; a full stop in the Latin of a citation ends no sentence ("lib. 3.", "cap. 10.":
// ABBREVIATIONS), nor does the colon of a shortened title before a figure ("Proverbior: 26."). The print has no scene
// breaks inside a chapter.

import { dtaTei, normalizeDta, sections } from "./_dta.mjs";
import { frakturI } from "./_fraktur-i.mjs";
import { curlyApostrophes, errataFor, readDta, scenesOf, sceneUnits, sectionsOf } from "./mozart-auf-der-reise-nach-prag.mjs";

export { BREAK } from "./mozart-auf-der-reise-nach-prag.mjs";

const ID = "simplicissimus";
/**
 * The share of passages that may end inside a sentence (check-book's --cut-limit, the corpus tests' limit for this
 * work): the print's periods run to 700 characters and more with no ; or : where a card could end, so 167 of 3211
 * passages end after a virgule where one is cut (groupCut, and splitLong where a passage is longer than LONGEST), and
 * two where the print leaves a sentence without its stop ("eine Stund lebene", "wann er spricht" before Golau's
 * couplet): 169 (5.3%).
 */
export const CUT_LIMIT = 0.055;

/**
 * The words whose full stop ends no sentence before the figure of a reference, in the Latin the print cites its
 * authorities in ("Aristot. lib. 3. de Anima", "Syrach cap. 10.", "fasciculo Historiarum, fol. 60."): as German reads a
 * full stop before a figure, each would end one and part the citation (`abbreviations`, scripts/lib/chunker.mjs); so do
 * the shortened title before one ("de gentibus Septentrional. 1. cap. 19.") and the volume of Paracelsus's writings
 * ("Tom. 9.").
 */
export const ABBREVIATIONS = new Set(["lib", "cap", "fol", "tom", "septentrional"]);

/**
 * The longest a passage is left as cut, and the least each of its parts keeps where it is cut again. groupCut cuts a
 * period longer than a card at its clauses, and leaves a shorter one whole; the print's periods so often run to 600
 * characters and more that half the passages would be longer than a card should mostly be (check-book's median, 360
 * characters scaled). So a passage longer than LONGEST is cut once more (splitLong): at the clause end nearest its
 * middle where no quotation or bracket is open and each part keeps PART_MIN characters, a ; or : (where one stands
 * within 120 characters of the middle's best virgule) before a virgule.
 */
export const LONGEST = 600;
const PART_MIN = 150;
/** The marks that open what a cut must not fall inside, and those that close it. */
const OPENERS = "„‚»([";
const CLOSERS = "“‘«)]";

/** A unit longer than LONGEST as two units, cut as LONGEST says; any other unit as it is. */
function splitLong(unit) {
  const { text } = unit;
  if (text.length <= LONGEST || text.includes("\n")) return [unit];
  let depth = 0;
  let best = null;
  const score = (at, strong) => Math.abs(at - text.length / 2) - (strong ? 120 : 0);
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (OPENERS.includes(ch)) depth++;
    else if (CLOSERS.includes(ch)) depth = Math.max(0, depth - 1);
    if (depth || text[i + 1] !== " " || !/[;:/]/.test(ch) || (ch === ":" && /^ \d+\./.test(text.slice(i + 1)))) continue;
    const at = i + 2;
    if (at < PART_MIN || text.length - at < PART_MIN) continue;
    const strong = ch !== "/";
    if (!best || score(at, strong) < score(best.at, best.strong)) best = { at, strong };
  }
  if (!best) return [unit];
  const { closes, joinBefore, opens, breakBefore, ...rest } = unit;
  return [
    { ...rest, text: text.slice(0, best.at - 1), ...(joinBefore !== undefined && { joinBefore }), ...(opens !== undefined && { opens }), ...(breakBefore && { breakBefore }) },
    { ...rest, text: text.slice(best.at), ...(closes !== undefined && { closes }) },
  ];
}

/**
 * The two volumes: their TEI files and digests, the fixes each needs in its TEI file, [as the file has it, as read, how
 * many times (1 if not given)], each read on the DTA's page images (see the header), and how many marks each prepare
 * step finds (joined: lines of verse set over two; marks: quotation marks set in the margin).
 */
export const PARTS = [
  {
    dirName: "grimmelshausen_simplicissimus_1669",
    sha256: "7a14238bfc75e38cbe823d18e5f8618c2b55963531f88f3987b344b88c487deb",
    fixes: [
      // The verses under the frontispiece's engraving, which the transcription keys as the figure's caption.
      ['<figure><p>Jch wurde durchs Fewer wie <hi rendition="#aq">Phoenix</hi> geborn.<lb/>', '<div type="frontispiece"><p>Jch wurde durchs Fewer wie <hi rendition="#aq">Phoenix</hi> geborn.<lb/>'],
      ['entferne der Thorheit und lebe in Rhue.</p></figure>', "entferne der Thorheit und lebe in Rhue.</p></div>"],
      // The print heads two chapters of the fourth book "Das XXII. Capitel." (pp. 468 and 472); the first is the 21st
      // in the book's own table of contents, and is labelled so, that the two stay two sections.
      ['<pb n="468" facs="#f0474"/>\n<fw type="header" place="top"><hi rendition="#b">Deß Abentheurl. <hi rendition="#aq">Simpliciſſimi</hi></hi></fw><lb/>\n<div n="2"><head><hi rendition="#fr">Das</hi> <hi rendition="#aq"><hi rendition="#g">XXII.</hi>', '<pb n="468" facs="#f0474"/>\n<fw type="header" place="top"><hi rendition="#b">Deß Abentheurl. <hi rendition="#aq">Simpliciſſimi</hi></hi></fw><lb/>\n<div n="2"><head><hi rendition="#fr">Das</hi> <hi rendition="#aq"><hi rendition="#g">XXI.</hi>'],
    ],
    joined: 8,
    marks: 11,
    initials: 145,
  },
  {
    dirName: "grimmelshausen_continuatio_1669",
    sha256: "06daf55885012b16c3e87828a1fd138c54f79b8105727d5e8fd7f97a2e6c103b",
    fixes: [
      // Gaps where the copy's type is spoilt: "etlichen" (p. [64]), "24." (p. [82]; the number as Borcherdt's edition
      // of 1921 prints it), and the semicolon after "wartete" (p. [102]).
      ['<gap unit="chars" quantity="3" reason="illegible"/>lichen alten Weibern', "etlichen alten Weibern"],
      ['welcher 2<gap unit="chars" quantity="1" reason="illegible"/>. Meilen', "welcher 24. Meilen"],
      ['wartete <gap unit="chars" quantity="1" reason="illegible"/> ein', "wartete ; ein"],
      // The title of chapter 24, the Dutch captain's account, which the print sets over the chapter's heading: the
      // heading is the chapter's label, the title a line of its text.
      [
        '<head><hi rendition="#b"><hi rendition="#aq">Relation Jean Carniliſſen</hi> von<lb/>\n<hi rendition="#aq">Harlem</hi> eines Holla\u0364ndiſchen Schiff-<lb/>\nCapitains an German Schleiffheim von<lb/>\nSulsfort ſeinen guten Freund/ vom<lb/>\n<hi rendition="#aq">Sim pliciſſimo</hi></hi><lb/>\n<hi rendition="#fr">Das</hi> <hi rendition="#aq"><hi rendition="#g">XXIV.</hi></hi> <hi rendition="#fr">Capitel.</hi></head>',
        '<head><hi rendition="#fr">Das</hi> <hi rendition="#aq"><hi rendition="#g">XXIV.</hi></hi> <hi rendition="#fr">Capitel.</hi></head><dateline><hi rendition="#aq">Relation Jean Carniliſſen</hi> von <hi rendition="#aq">Harlem</hi> eines Holla\u0364ndiſchen Schiff-Capitains an German Schleiffheim von Sulsfort ſeinen guten Freund/ vom <hi rendition="#aq">Simpliciſſimo</hi></dateline>',
      ],
    ],
    joined: 12,
    marks: 0,
    initials: 24,
  },
];

/**
 * Errata, [as read, as printed, how many times (1 if not given)]: the long s the keyers took for an f, which Fraktur
 * sets alike but for the f's crossbar, in words found in no other text of the DTA's core corpus and one letter from a
 * word found in many (see the header). The print's own slips stay.
 */
export const ERRATA = [
  ["alfo", "also"],
  ["gleichfam", "gleichsam"],
  ["gefetzt", "gesetzt"],
  ["Angeficht", "Angesicht"],
  ["Urfach", "Ursach"],
  ["liefse", "liesse"],
  ["Speifen", "Speisen"],
  ["Gefchrey", "Geschrey"],
  ["befinnen", "besinnen"],
  ["ficherer", "sicherer", 2],
  ["Nafen", "Nasen"],
  ["fampt", "sampt"],
  ["filberne", "silberne"],
  ["eiferne", "eiserne"],
  ["rathfam", "rathsam"],
  ["faugen", "saugen"],
  ["gehorfamen", "gehorsamen"],
  ["erfinnen", "ersinnen"],
  ["taufenden", "tausenden"],
  ["fint", "sint"],
  ["Sächfischen", "Sächsischen"],
  ["kaltfinnig", "kaltsinnig"],
  ["Einfidel", "Einsidel", 3],
  ["Einfidlers", "Einsidlers"],
  ["Einfidlen", "Einsidlen", 2],
  ["Procefs", "Process"],
  ["Unferigen", "Unserigen"],
  ["genugfamb", "genugsamb"],
  ["verfiegen", "versiegen"],
  ["Bratwürfte", "Bratwürste"],
  ["anfehenliche", "ansehenliche"],
  ["hiefigem", "hiesigem"],
  ["dreyfig", "dreysig"],
  ["Spesfert", "Spessert", 2],
  ["verfihet", "versihet"],
];

/** The five books as the print's running heads name them. */
const BOOKS = ["Erstes Buch", "Zweytes Buch", "Drittes Buch", "Viertes Buch", "Fünfftes Buch"];
/** The label of the sixth book, the Continuatio, as its title page names it. */
const CONTINUATIO = "Continuatio";

/** How far a line of verse is indented: the `<hi rendition="#et">` its text opens with, after any `<hi rendition="#fr">`. */
const indent = (l) => (/^(?:<hi rendition="#(?:fr|et)">)*/.exec(l)[0].match(/#et/g) ?? []).length;

/**
 * Prepares a TEI file for reading (counted, see PARTS): a line of verse too long for the measure, which the print sets
 * on in the next line, indented further than the line itself, and the transcription keys as a line of its own, is
 * joined to the line before it, as one line ("so muß er fürter gehen/"; "dem vor ver-" / "meinte Ruh" makes
 * "vermeinte"); the quotation marks the print sets in the margin of every line that holds a quotation (the old
 * Hertzbruder's prophecy, p. 452), which mark lines, not words, and cannot follow the text into a passage, go; and the
 * capitals the print sets after a chapter's decorated initial, the rest of the first word or its next letter ("JCh",
 * "ALs", "ES eröffnet sich"), are small letters, as they are without the initial ("Ich", "Als", "Es").
 */
function prepare(xml, what, { joined, marks, initials }) {
  let j = 0;
  let m = 0;
  let k = 0;
  const out = xml
    .replace(/(<hi rendition="#in">\p{Lu}<\/hi>)(\p{Lu}+)(?![\p{Lu}])/gu, (_, initial, caps) => (k++, initial + caps.toLowerCase()))
    .replace(/<lg\b[^>]*>(?:(?!<\/?lg\b)[\s\S])*<\/lg>/g, (lg) => {
      let previous = null;
      return lg.replace(/<l>([\s\S]*?)<\/l>(<lb\/>\n)?/g, (whole, text, lb = "", at) => {
        const depth = indent(text);
        const joins = previous !== null && depth > previous;
        previous = depth;
        if (!joins) return whole;
        j += 1;
        // Joined: the line before loses its end, this line its start.
        return `\u0000${text}</l>${lb}`;
      }).replace(/<\/l><lb\/>\n\u0000/g, "<lb/>").replace(/<\/l>\u0000/g, "<lb/>");
    })
    .replace(/<lb\/>\n„/g, () => (m++, "<lb/>\n"));
  if (out.includes("\u0000")) throw new Error(`${what}: a line of verse joined to nothing`);
  if (j !== joined || m !== marks || k !== initials) throw new Error(`${what}: ${j} lines of verse joined, ${m} marks in the margin and ${k} initials' capitals, not ${joined}, ${marks} and ${initials}`);
  return out;
}

/**
 * U+E061 (private use), for a comma while the text is grouped, and the comma for the print's virgule (/), which
 * separates the clauses of its periods as a comma does now, so that groupCut may cut a period longer than a card after
 * one, where no ; or : will do. U+E062 (private use), for an opening bracket the print never closes in its paragraph
 * ("verlassen seyn (und wie ein wildes Thier oder Vieh dahin sterben müste? darauff …", Continuatio, ch. 27), which
 * groupCut would read as a parenthesis running to the paragraph's end, where it cuts nothing. Both are set back after
 * grouping (the text has neither of its own).
 */
const COMMA = "\uE061";
const OPEN = "\uE062";
/**
 * U+E063 (private use), for the colon of a shortened title before a chapter's figure ("Salomone Proverbior: 26."),
 * which ends no clause, while the text is grouped: groupCut would cut the period there. Set back after grouping.
 */
const REF_COLON = "\uE063";
const virgules = (text) => {
  if (text.includes(COMMA) || text.includes(OPEN) || text.includes(REF_COLON)) throw new Error(`${ID}: a text with U+E061, U+E062 or U+E063: "${text.slice(0, 60)}"`);
  const open = [];
  for (const [i, ch] of [...text].entries()) {
    if (ch === "(") open.push(i);
    else if (ch === ")") open.pop();
  }
  const unclosed = new Set(open);
  return [...text]
    .map((ch, i) => (unclosed.has(i) ? OPEN : ch))
    .join("")
    .replaceAll(",", COMMA)
    .replaceAll("/", ",")
    .replace(/(?<=\p{L}):(?= \d+\.)/gu, REF_COLON);
};
const slashes = (text) => text.replaceAll(",", "/").replaceAll(COMMA, ",").replaceAll(OPEN, "(").replaceAll(REF_COLON, ":");

/** A heading as a section label: its blanks single, without its final full stop. */
const label = (heading) => heading.replace(/\s+/g, " ").trim().replace(/\.$/, "");

/** The novel's text as sections [{ label, paragraphs }] in reading order (see the header). */
export function simplicissimus(xmls, { errata = ERRATA } = {}) {
  const fixes = errataFor(errata, ID);
  // normalizeDta once more over the whole text: a letter the DTA supplies may stand before the small e set over it
  // ("f<supplied>u</supplied>\u0364hrte", Continuatio, ch. 9), which the reading of each piece leaves apart.
  const read = (text) => fixes.apply(curlyApostrophes(frakturI(normalizeDta(text))));
  const [simp, conti] = PARTS.map((part, p) => {
    const what = `${ID}: ${part.dirName}`;
    return readDta(xmls[p], { what, sha256: part.sha256, fixes: part.fixes, verse: p === 0 ? ["Jch wurde durchs Fewer"] : [], transform: (xml) => prepare(xml, what, part), lines: ["salute"] });
  });
  const runs = [];
  const hasText = (run) => run.blocks.some((block) => block.kind !== "break");
  let book = 0;
  // The frontispiece's verses, then each book's table of contents, which opens the book and is left out, and its
  // chapters; the Continuatio's verses, its table of contents, its chapters and its Beschluß.
  for (const run of sections(simp.front)) {
    if (run.type === "contents") book += 1;
    else if (run.type === "frontispiece") runs.push({ ...run, where: { label: "Titelkupfer", heads: [] } });
    else if (hasText(run)) throw new Error(`${ID}: text before the first book: "${run.blocks[0].text?.slice(0, 60)}"`);
  }
  for (const run of sections(simp.body)) {
    if (run.type === "contents") book += 1;
    else if (run.path.length) runs.push({ ...run, where: { label: `${BOOKS[book - 1]}, ${label(run.path[0])}`, heads: run.path.slice(1) } });
    else if (hasText(run)) throw new Error(`${ID}: text outside the chapters: "${run.blocks[0].text?.slice(0, 60)}"`);
  }
  if (book !== BOOKS.length) throw new Error(`${ID}: ${book} books, not ${BOOKS.length}`);
  for (const run of sections(conti.front)) {
    if (run.type === "contents") continue;
    if (run.blocks.some((block) => block.kind === "lg")) runs.push({ ...run, where: { label: CONTINUATIO, heads: [] } });
    else if (hasText(run)) throw new Error(`${ID}: text before the Continuatio: "${run.blocks[0].text?.slice(0, 60)}"`);
  }
  for (const run of [...sections(conti.body), ...sections(conti.back)]) {
    if (run.path.length) runs.push({ ...run, where: { label: `${CONTINUATIO}, ${label(run.path[0])}`, heads: run.path.slice(1) } });
    else if (hasText(run)) throw new Error(`${ID}: text outside the Continuatio's chapters: "${run.blocks[0].text?.slice(0, 60)}"`);
  }
  const out = sectionsOf(runs, { what: ID, read, labelOf: (run) => run.where });
  fixes.check();
  return out;
}

export default {
  id: ID,
  title: "Der Abentheurliche Simplicissimus Teutsch",
  englishTitle: "Simplicius Simplicissimus",
  language: "de",
  author: "Hans Jakob Christoffel von Grimmelshausen",
  category: "novels",
  yearLabel: "1668–1669",
  description: "Simplicius wächst unwissend im Spessart auf, lernt beim Einsiedel lesen und beten und zieht durch den Dreißigjährigen Krieg als Narr, als Jäger von Soest, als Liebhaber in Paris und als Räuber, bis er der Welt entsagt und nach einem Schiffbruch als Einsiedler auf einer Insel im Meer lebt.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${PARTS[0].dirName}` },
  books: [
    {
      title: "Der Abentheurliche Simplicissimus Teutsch",
      load: () => Promise.all(PARTS.map((part) => dtaTei("kernBelletristik", part.dirName))),
      units: (xmls, helpers) => {
        const units = simplicissimus(xmls).flatMap(({ label: section, paragraphs }) =>
          sceneUnits(scenesOf(paragraphs, `${ID}: ${section}`), helpers, { what: `${ID}: ${section}`, quoteStyle: "low", prepare: virgules, restore: slashes, sentences: { abbreviations: ABBREVIATIONS } })
            .flatMap(splitLong)
            .map((unit) => ({ section, ...unit })),
        );
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
