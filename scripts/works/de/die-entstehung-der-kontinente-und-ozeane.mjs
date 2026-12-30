// Die Entstehung der Kontinente und Ozeane, Alfred Wegener (1880–1930): the book first published in 1915 (Braunschweig:
// Vieweg, Sammlung Vieweg 23), here in its fourth edition, "vollständig umgearbeitete Auflage" (Braunschweig: Friedr.
// Vieweg & Sohn, 1929, Sammlung Wissenschaft 66), the last Wegener saw through the press: his preface, eleven chapters
// and an appendix.
//
// Source: German Wikisource's transcription of the 1929 edition (one scan of each page on Commons, "De Wegener
// Kontinente 001.jpg" …), read from the Wikimedia dump of 1 December 2026 (wsdump.mjs; de.wikisource resets
// connections from the build machine): the pages "Die Entstehung der Kontinente und Ozeane/Vorwort", "/Erstes Kapitel"
// … "/Elftes Kapitel" and "/Anhang" at the revisions the dump holds (PARTS), and the 222 Seite: pages they transclude
// (pp. V–VI and 1–220), every one proofread twice ("fertig", quality 4), whose revisions' digest is pinned
// (PAGES_DIGEST). A chapter page transcludes the page it shares with the next chapter whole (its template names the
// page's section, which the dump reader does not take), so the Seite: pages are read once each, in order, and parted
// at the chapters' headings (pagesWikitext).
// Edition: the fourth edition is the author's final text, rewritten throughout (the first was a sketch of 94 pages),
// and the one translated and cited. Wilhelm Westphal, whom Wikisource names as editor, edited the series; the text is
// Wegener's alone. Wegener died in November 1930, so the book is free in Germany since 2001, and in the US, published
// in 1929, since 1 January 2025.
//
// Cleaning: de.wikisource's markup goes (letter-spacing and italics for names and emphasis, page numbers, layout), by
// the reader of de.wikisource texts in die-waffen-nieder.mjs (wsParagraphs). The print's spelling stays ("daß",
// "Abb.", "Pilozän"). The numbers in brackets that cite the book's Literatur list ("[78]", the wiki's link to it) go
// with the list, as note calls do, and so do the two the wiki keys as brackets round a link ("[12, Bd. 1, S. 778]",
// "[in 228]"), each with the space before it, as a footnote's call goes with the space the wiki keys before it. The
// print's dash is the em dash, which the wiki keys so, but twelve times as a hyphen after a blank (printedDashes,
// HYPHENS). Typography the wiki writes with markup is set as the print sets it (typeset):
// fractions ("2½ km", "5¾ km"), the superscript h, m and s of a time and the exponents of a power ("3ʰ 24ᵐ 22,5ˢ",
// "10¹⁶"), seconds and minutes of arc and primes ("1,3″", "80° 10′", "A′"). The formulas of the ninth chapter, which the wiki sets in TeX, are
// written out as the print sets them, on lines of their own where the print sets them apart (MATH): "Kᵩ = 3/2 md ω²
// sin 2φ"; the stacked fractions are set with a slash. A word the wiki puts right, marking the print's reading in a
// note ("wie", printed "wir"), keeps its correction, as errata do. Errata (ERRATA), each read on the scan: the figure 1
// the transcription keys as the letter l six times ("1 m pro Jahr", "Abb. 1"), a closing quotation mark it keys
// straight, three quotations inside a quotation it opens with a comma or closes with an apostrophe (",Urkontinent’",
// as the print's ‚glazialem‘ and ‚Gattung‘ are set), a full stop it loses with the note call before it, and "33mal" in
// one word.
//
// Left out: the title pages and the contents; the figures with their captions (63 of them); the tables of figures (the
// ages of the geological periods, longitudes measured in Greenland, Madagascar and England, the depths and heights of
// the earth's surface, the velocities of earthquake waves, the shares of the faunas, the latitudes of Leipzig), which
// are data rather than text, as the figures are: the sentence that introduces each stays, and the gap the table leaves
// is a break that no passage crosses; the footnotes; the Literatur list and the series' pages. Three tables that are
// part of a sentence's words are kept as its lines: the four comparisons of Greenland's longitude (third chapter),
// Epstein's values (ninth chapter) and the longitudes of Washington and Paris (Anhang).
//
// Sections: the preface ("Vorwort"), the eleven chapters, each labelled with its number and title as the print heads
// it ("Erstes Kapitel, Geschichtliche Vorbemerkungen"), and the appendix ("Anhang"). The place and date under the
// preface and Wegener's name are lines of their own, joined to its last paragraph; a formula or a row of figures the
// print sets apart is a line of its own, joined to the words before and after it in the sentence it belongs to.
//
// Passages: each section grouped with storyUnits (bunte-steine.mjs), which cuts a sentence longer than a card at its
// clauses, joins a fragment too short for a passage to a neighbour, and reads every passage back against the text, so
// that nothing is left out. The full stop of "Abb." before a figure's number ends no sentence (ABBREVIATIONS).

import { pinned } from "../../lib/sources/pin.mjs";
import { dumpPages, expandWork, joinPageBodies, seiteParts } from "../../lib/sources/wsdump.mjs";
import { storyUnits } from "./bunte-steine.mjs";
import { errataFor } from "./die-elixiere-des-teufels.mjs";
import { GLUE, printedDashes, sceneBlocks, unglue, wsParagraphs } from "./die-waffen-nieder.mjs";

const ID = "die-entstehung-der-kontinente-und-ozeane";
const BASE = "Die Entstehung der Kontinente und Ozeane";

/** The book's pages at the revisions the dump holds, in reading order. */
export const PARTS = [
  ["Vorwort", 696500],
  ["Erstes Kapitel", 696502],
  ["Zweites Kapitel", 696836],
  ["Drittes Kapitel", 697446],
  ["Viertes Kapitel", 704851],
  ["Fünftes Kapitel", 704846],
  ["Sechstes Kapitel", 704849],
  ["Siebentes Kapitel", 704850],
  ["Achtes Kapitel", 704844],
  ["Neuntes Kapitel", 704848],
  ["Zehntes Kapitel", 704852],
  ["Elftes Kapitel", 704845],
  ["Anhang", 701780],
].map(([name, revid]) => ({ page: `${BASE}/${name}`, revid }));

/** The digest of the [title, revid] pairs of the 222 Seite: pages the book's pages transclude, in order. */
export const PAGES_DIGEST = "486762ee6b948306628b1723e462a1532e3c5d45122a771b09d962c62f1dfaec";

/** The scan pages in order: the preface's two (V, VI), then 1 to 220. */
const SCAN_PAGES = ["p 05", "p 06", ...Array.from({ length: 220 }, (_, i) => String(i + 1).padStart(3, "0"))].map((n) => `Seite:De Wegener Kontinente ${n}.jpg`);

/**
 * The book's text as one wikitext: each Seite: page its pages transclude, once and in order, at the revision the dump
 * holds, proofread (expandWork checks each page's quality), joined as ProofreadPage joins pages (joinPageBodies).
 */
export async function pagesWikitext() {
  const seen = new Map();
  for (const part of PARTS) {
    const work = await expandWork(part.page, { revid: part.revid });
    for (const page of work.pages) if (!seen.has(page.title)) seen.set(page.title, page.revid);
  }
  const titles = [...seen.keys()];
  if (titles.join("|") !== SCAN_PAGES.join("|")) throw new Error(`${ID}: the pages are not pp. V–VI and 1–220 in order`);
  pinned(titles.map((title) => [title, seen.get(title)]), PAGES_DIGEST, `${ID}: the revisions of the pages`);
  const fetched = await dumpPages(titles);
  const bodies = titles.map((title) =>
    seiteParts(fetched.get(title).text)
      .body.replace(/<includeonly>([\s\S]*?)<\/includeonly>/gi, "$1")
      .replace(/<noinclude>[\s\S]*?<\/noinclude>/gi, ""),
  );
  return joinPageBodies(bodies);
}

/**
 * The formulas of the ninth chapter, [as the wiki writes them in TeX, as printed]: on one line, or on several (Epstein's
 * values, which the print sets one under another), each read on the scan, which also gives the minus sign and the
 * commas the wiki's formulas leave out ("Kᵩ = − 3/2 m d ω² sin 2φ,", "v = 33 m pro Jahr,"). Each is found once.
 */
export const MATH = [
  ["K_\\varphi", "Kᵩ"],
  ["\\varphi", "φ"],
  ["K_\\varphi = \\frac{3}{2} md \\omega^2 \\sin 2\\varphi", "Kᵩ = − 3/2 m d ω² sin 2φ,"],
  ["m", "m"],
  ["d", "d"],
  ["\\omega", "ω"],
  ["\\boldsymbol{\\mu}", "μ"],
  ["v", "v"],
  ["K = \\mu \\frac{v}{M}{,}", "K = μ v/M,"],
  ["M", "M"],
  ["\\mu = \\varrho \\frac{sdM\\omega^2}{v}{,}", "μ = ϱ s d M ω²/v,"],
  ["\\varrho", "ϱ"],
  ["s", "s"],
  [
    "\\begin{align}\n\\varrho & = 2{,}9\\\\\ns & = 50\\;\\text{km}\\\\\nd & = 2{,}5\\;\\text{km}\\\\\nM & = 1600\\;\\text{km}\\\\\n\\omega & = \\frac{2 \\pi}{86164}\\\\\nv & = 33\\;\\text{m pro Jahr}\n\\end{align}",
    "ϱ = 2,9<br />s = 50 km<br />d = 2,5 km<br />M = 1600 km<br />ω = 2π/86164<br />v = 33 m pro Jahr,",
  ],
  ["\\mu = 2{,}9 \\times 10^{16}\\;g\\;cm^{-1}\\;sec^{-1}{,}", "μ = 2,9 × 10¹⁶ g cm⁻¹ sec⁻¹,"],
  ["v = 1", "v = 1"],
  ["\\mu ", "μ"],
  ["10^{18}", "10¹⁸"],
  ["10^{19}", "10¹⁹"],
  ["10^{16}", "10¹⁶"],
];

/** The fractions the wiki writes with {{Bruch|n|d}}, as the print sets them: [n|d, printed]. */
const FRACTIONS = { "1|2": "½", "1|3": "⅓", "1|4": "¼", "3|4": "¾", "1|8": "⅛", "1|10": "⅒", "9|10": "9/10", "1|2000": "1/2000", "1|800000": "1/800000" };
/** Superscripts: the h, m and s of a time, and the figures of an exponent. */
const SUPERSCRIPT = { h: "ʰ", m: "ᵐ", s: "ˢ", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };

/**
 * The tables, each by words of its own: those left out (`dropped`, data, where the text has a gap that no passage
 * crosses; `figures`, two figures set side by side), and those kept as lines of the sentence they stand in (`kept`,
 * [words of the table, its lines as printed, or null for Epstein's values, set in TeX]). Every table must be one of
 * them.
 */
export const TABLES = {
  dropped: [
    "Seit\n|| Beginn",
    "Zurück-<br />gelegte",
    "| im || Zeitraum || von || 1823",
    "| 1823 || . . . . . . . . || etwa || 124 m",
    "| aus || Sternbeobachtungen:",
    "| 1872 || . . . . . . . . ||",
    "|Jahr || Beobachter || Methode",
    "\\mathrm{unter}",
    "1. ''Tiefsee''.",
    "|über || kontinentalem Gebiet",
    "||Reptilien<br />%",
    "| width=\"175px\" | Karbon",
  ],
  figures: ["De Wegener Kontinente g 54.png"],
  kept: [
    ["''Koch'' — ''Börgen'' und", ["''Koch'' — ''Börgen'' und ''Copeland'',", "''Koch'' — ''Sabine'',", "''Jensen'' — ''Falbe'' und ''Bluhme'',", "''Jensen'' — ''Ryder'',"]],
    ["\\varrho & = 2{,}9", null],
    ["| 5<sup>h</sup> 17<sup>m</sup> 36,665", ["5<sup>h</sup> 17<sup>m</sup> 36,665<sup>s</sup> ± 0,0019<sup>s</sup>,"]],
    ["| 5<sup>h</sup> 17<sup>m</sup> 36,653", ["5<sup>h</sup> 17<sup>m</sup> 36,653<sup>s</sup> ± 0,0031<sup>s</sup>,", "5<sup>h</sup> 17<sup>m</sup> 36,651<sup>s</sup> ± 0,003<sup>s</sup>."]],
    ["| 0,013<sup>s</sup>", ["0,013<sup>s</sup> ± etwa 0,003<sup>s</sup>,"]],
    ["| 4,35 m ± etwa 1,0 m", ["4,35 m ± etwa 1,0 m"]],
    ["| 0,32m ± etwa 0,08 m.", ["0,32m ± etwa 0,08 m."]],
  ],
};

/** The end of the template that opens at `start` ("{{"), nested templates inside it included. */
function templateEnd(text, start) {
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    if (text.startsWith("{{", i)) {
      depth++;
      i++;
    } else if (text.startsWith("}}", i)) {
      depth--;
      i++;
      if (depth === 0) return i + 1;
    }
  }
  throw new Error(`${ID}: a template never closed`);
}

/**
 * The wikitext with what the book leaves out taken out and its typography set as printed (see the header): the
 * footnotes, the figures, the citations of the Literatur list and the tables of data; the tables kept, a formula set
 * apart and Epstein's values as centred lines ({{Center|…}}, lines parted by <br />), which wsParagraphs reads as lines
 * set apart; fractions, superscripts, primes and the formulas as printed.
 */
export function typeset(wikitext) {
  // The footnotes, with the space the wiki keys before a call that stands before a stop ("wahrscheinlich <ref>…</ref>.").
  let spaces = 0;
  let text = wikitext
    .replace(/[ \t]+(?=(?:<ref\b[^>]*\/>|<ref\b[^>]*>[\s\S]*?<\/ref\s*>)[.,;:!?)])/gi, () => (spaces++, ""))
    .replace(/<ref\b[^>]*\/>/gi, "")
    .replace(/<ref\b[^>]*>[\s\S]*?<\/ref\s*>/gi, "");
  if (spaces !== REF_SPACES) throw new Error(`${ID}: ${spaces} spaces before a note's call taken out, not ${REF_SPACES}`);
  const figures = text.split("{{BRU|").length - 1;
  // The tables: left out, or kept as centred lines.
  const used = new Set();
  text = text.replace(/\{\|[\s\S]*?\n\|\}/g, (table) => {
    const dropped = TABLES.dropped.filter((words) => table.includes(words));
    const figures = TABLES.figures.filter((words) => table.includes(words));
    const kept = TABLES.kept.filter(([words]) => table.includes(words));
    if (dropped.length + figures.length + kept.length !== 1) throw new Error(`${ID}: a table neither left out nor kept: "${table.slice(0, 80)}"`);
    const [words, lines] = kept.length ? kept[0] : [dropped[0] ?? figures[0], null];
    if (used.has(words)) throw new Error(`${ID}: two tables with "${words}"`);
    used.add(words);
    // A table of data leaves a gap in the text, which no passage crosses; the figures leave none, as elsewhere.
    if (dropped.length) return "\n\n{{Linie}}\n\n";
    if (figures.length) return "";
    const inner = lines ? lines.join("<br />") : /<math>[\s\S]*?<\/math>/.exec(table)[0];
    return `{{Center|${inner}}}`;
  });
  for (const words of [...TABLES.dropped, ...TABLES.figures, ...TABLES.kept.map(([w]) => w)]) if (!used.has(words)) throw new Error(`${ID}: no table with "${words}"`);
  // The figures, with their captions (two stand in a table, left out with it).
  for (let at = text.indexOf("{{BRU|"); at >= 0; at = text.indexOf("{{BRU|", at)) text = text.slice(0, at) + text.slice(templateEnd(text, at));
  // A formula set apart is a centred line already ({{Center|<math>…</math>}}); those in the text stand in their line.
  const found = MATH.map(() => 0);
  text = text.replace(/<math>([\s\S]*?)<\/math>/g, (_, tex) => {
    const k = MATH.findIndex(([from]) => from === tex);
    if (k < 0) throw new Error(`${ID}: a formula not written out: "${tex.slice(0, 60)}"`);
    found[k] += 1;
    return MATH[k][1];
  });
  MATH.forEach(([tex], k) => {
    if (found[k] !== 1) throw new Error(`${ID}: the formula "${tex.slice(0, 40)}" found ${found[k]} times`);
  });
  // An equals sign inside a centred line would make the template read it as a named parameter: set apart (EQUALS).
  text = text.replace(/\{\{Center\|([^{}]*)\}\}/g, (_, inner) => `{{Center|${inner.replaceAll("=", EQUALS)}}}`);
  // The citations of the Literatur list the wiki keys as brackets round a link, with the space before them.
  let brackets = 0;
  text = text.replace(/\s*&#x005B;(?:in )?\[\[Die Entstehung der Kontinente und Ozeane\/Literatur#Lit\d+\|\d+\]\][^&\[\]]*&#x005D;/g, () => (brackets++, ""));
  if (brackets !== BRACKETED) throw new Error(`${ID}: ${brackets} citations in brackets taken out, not ${BRACKETED}`);
  return {
    figures,
    text: text
      // The citations of the Literatur list, with the space before them.
      .replace(/\s*\{\{WegenerLit\|[^{}]*\}\}/g, "")
      .replace(/\{\{Bruch\|(\d+)\|(\d+)\}\}/g, (_, n, d) => {
        const printed = FRACTIONS[`${n}|${d}`];
        if (!printed) throw new Error(`${ID}: the fraction ${n}/${d}`);
        return printed;
      })
      .replace(/<sup>([^<]*)<\/sup>/g, (_, sup) => [...sup].map((ch) => SUPERSCRIPT[ch] ?? (() => { throw new Error(`${ID}: the superscript "${sup}"`); })()).join(""))
      .replace(/<nowiki>''<\/nowiki>/g, "″")
      .replace(/<nowiki>'<\/nowiki>/g, "′")
      // Minutes of arc, which the transcription keys as a straight apostrophe once ("80° 10'").
      .replace(/(\d° \d+)'/g, "$1′"),
  };
}

/** The spaces the wiki keys before a footnote's call that stands before a stop (pp. 165, 213), taken out with it. */
const REF_SPACES = 2;
/** The citations of the Literatur list the wiki keys as brackets round a link (pp. 9, 152), taken out with the list. */
const BRACKETED = 2;
/** The print's dashes the wiki keys as a hyphen after a blank (printedDashes). */
const HYPHENS = 12;

/**
 * Errata, [as transcribed, as printed], each read on the scan: a closing quotation mark keyed straight; three quotations
 * inside a quotation opened with a comma or closed with an apostrophe (pp. 83, 96, 139); the figure 1 keyed as the
 * letter l; a full stop lost with the note call before it (Anhang); "33mal" in one word, as the print sets it.
 */
export const ERRATA = [
  ["„Horizontalverschiebungen der Kontinente\" in", "„Horizontalverschiebungen der Kontinente“ in"],
  ["einen großen ,Urkontinent’ gab", "einen großen ‚Urkontinent‘ gab"],
  ["die ,Antarktanden’.“", "die ‚Antarktanden‘.“"],
  ["vorsichtig mit ‚Tilliten’ sein", "vorsichtig mit ‚Tilliten‘ sein"],
  ["Beispiele unserer Abb. l betreffen", "Beispiele unserer Abb. 1 betreffen"],
  ["wie schon unsere Abb. l zeigt", "wie schon unsere Abb. 1 zeigt"],
  ["gibt dafür etwa l m pro Jahr", "gibt dafür etwa 1 m pro Jahr"],
  ["der berechnete Wert von l m pro Jahr", "der berechnete Wert von 1 m pro Jahr"],
  ["wesentlich mehr als l m jährlich", "wesentlich mehr als 1 m jährlich"],
  ["Äquator in Zone l (Amerika)", "Äquator in Zone 1 (Amerika)"],
  ["den 1913/14 erhaltenen Messungen verglichen", "den 1913/14 erhaltenen Messungen verglichen."],
  ["so wird μ 33 mal so groß", "so wird μ 33mal so groß"],
];

/**
 * Words whose full stop ends no sentence, besides German's (DE_ABBREVIATIONS in scripts/lib/chunker.mjs): "Abb.", the
 * figure a sentence points to ("in Abb. 6 dargestellt", "(vgl. Abb. 52, S. 201)").
 */
export const ABBREVIATIONS = new Set(["abb"]);

/** The language's helpers with the book's abbreviations added to every grouping and sentence split. */
const withAbbreviations = (helpers) => ({
  ...helpers,
  groupProse: (paragraphs, options = {}) => helpers.groupProse(paragraphs, { ...options, sentences: { abbreviations: ABBREVIATIONS, ...options.sentences } }),
  splitSentences: (text, options = {}) => helpers.splitSentences(text, { abbreviations: ABBREVIATIONS, ...options }),
});

/** U+E058 (private use): an equals sign inside a centred line, while the wikitext is read. */
const EQUALS = "\uE058";

/** A chapter's heading: its number ("Erstes Kapitel."), then its title on a line of its own. */
const CHAPTER = /^(\S+) Kapitel\.$/;
/** The place and date under the preface, and Wegener's name. */
const SIGNATURE = ["Graz, im November 1928.", "Alfred Wegener."];

/**
 * The book as sections [{ label, paragraphs }] in reading order: the preface, the eleven chapters and the appendix,
 * each opening at its heading, with each line set apart (a formula, a kept table's rows) joined to the words before it
 * and, where the sentence goes on after it, to those after (GLUE).
 */
export function book(wikitext) {
  const { text, figures } = typeset(wikitext);
  if (figures !== 63) throw new Error(`${ID}: ${figures} figures, not 63`);
  // A paragraph the wiki ends at a page's end (PRZU) that the page join does not see, ending inside a page section.
  const paragraphs = wsParagraphs(text, { what: ID, templates: { przu: () => "\n\n" } }).map((paragraph) => ({ ...paragraph, text: paragraph.text.replaceAll(EQUALS, "=") }));
  const sections = [];
  for (let i = 0; i < paragraphs.length; i++) {
    const paragraph = paragraphs[i];
    const section = sections.at(-1);
    if (paragraph.kind === "break") {
      if (!section?.paragraphs.length) throw new Error(`${ID}: a table left out where no text comes before it`);
      section.paragraphs.push(paragraph);
      continue;
    }
    if (paragraph.kind === "line" && (paragraph.text === "Vorwort." || paragraph.text === "Anhang.")) {
      sections.push({ label: paragraph.text.slice(0, -1), paragraphs: [] });
      continue;
    }
    const chapter = paragraph.kind === "line" ? CHAPTER.exec(paragraph.text) : null;
    if (chapter) {
      const title = paragraphs[++i];
      if (title?.kind !== "line") throw new Error(`${ID}: no title under "${paragraph.text}"`);
      sections.push({ label: `${chapter[1]} Kapitel, ${title.text.replace(/\s+/g, " ").replace(/\.$/, "")}`, paragraphs: [] });
      continue;
    }
    if (!section) throw new Error(`${ID}: text before the preface: "${paragraph.text.slice(0, 60)}"`);
    // The preface's place and date, which the print sets as a line of its own, and Wegener's name.
    if (SIGNATURE.includes(paragraph.text)) {
      section.paragraphs.push({ kind: "line", text: paragraph.text });
      continue;
    }
    if (paragraph.kind === "line") {
      // A formula or a table's rows: joined to the sentence before, and to its rest after when it goes on in lower case.
      const before = section.paragraphs.at(-1);
      if (before?.kind !== "prose") throw new Error(`${ID}: the line "${paragraph.text}" after no paragraph`);
      before.text += GLUE + paragraph.text.split("\n").join(GLUE);
      const next = paragraphs[i + 1];
      if (next?.kind === "prose" && /^\p{Ll}/u.test(next.text)) {
        before.text += GLUE + next.text;
        i++;
      }
      continue;
    }
    section.paragraphs.push(paragraph);
  }
  const labels = sections.map((section) => section.label.split(",")[0]);
  const expected = ["Vorwort", ...["Erstes", "Zweites", "Drittes", "Viertes", "Fünftes", "Sechstes", "Siebentes", "Achtes", "Neuntes", "Zehntes", "Elftes"].map((n) => `${n} Kapitel`), "Anhang"];
  if (labels.join("|") !== expected.join("|")) throw new Error(`${ID}: the sections are ${labels.join(", ")}`);
  return sections;
}

export default {
  id: ID,
  title: "Die Entstehung der Kontinente und Ozeane",
  englishTitle: "The Origin of Continents and Oceans",
  language: "de",
  author: "Alfred Wegener",
  category: "history-documents",
  yearLabel: "1915",
  description:
    "Wegener begründet aus Geodäsie, Geophysik, Geologie, Paläontologie und Paläoklima, dass die Kontinente als leichtere Schollen im schwereren Sima schwimmen und sich seit dem Zerfall einer einstigen Landmasse verschoben haben, und fragt nach den verschiebenden Kräften.",
  books: [
    {
      title: "Die Entstehung der Kontinente und Ozeane",
      load: () => pagesWikitext(),
      units: (wikitext, helpers) => {
        const errata = errataFor(ERRATA, ID);
        const dashes = {};
        const read = (text) => printedDashes(errata.apply(text), dashes);
        const units = book(wikitext).flatMap(({ label, paragraphs }) =>
          unglue(storyUnits(sceneBlocks(paragraphs, read, { closing: label === "Vorwort" ? SIGNATURE : [], what: `${ID}: ${label}` }), withAbbreviations(helpers), { section: label, what: ID })),
        );
        errata.check();
        if ((dashes.dashes ?? 0) !== 0 || (dashes.hyphens ?? 0) !== HYPHENS) throw new Error(`${ID}: ${dashes.dashes ?? 0} en dashes and ${dashes.hyphens ?? 0} hyphens set as the print's dash, not 0 and ${HYPHENS}`);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
