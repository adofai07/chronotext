// Ein kurtzweilig lesen von Dyl Vlenspiegel, anonymous (attributed to Hermann Bote, c. 1450–c. 1520): "Ein kurtzweilig
// lesen von Dyl Vlenspiegel geboren vß dem land zů Brunßwick. Wie er sein leben volbracht hatt .xcvi. seiner
// geschichten.", Straßburg: Johannes Grüninger, 1515, the oldest complete print of the Eulenspiegel book: its preface
// and its Historien, which the print numbers to XCVI (it skips XLII, and numbers the 68th "LVIII" a second time).
//
// Source: German Wikisource, read from the Wikimedia dump of 1 December 2026 (scripts/lib/sources/wsdump.mjs): "Ein
// kurtzweilig lesen von Dyl Vlenspiegel" at revision 4423452, with the 259 Seite: pages it names, transcribed from
// the Insel-Verlag's facsimile of 1911 of the British Library's copy (C.57.c.23.(1.)): 258 validated (quality 4), and
// the title's back (Iv), marked without text, which the work's page names in a comment. The list of pages and their
// revisions is pinned by its SHA-256 besides (REVISION). Edition: the 1515 print
// itself; Lappenberg's edition (1854) prints the 1519 text, Knust's (1884) is a reprint of this one, and TextGrid's
// text is Lindow's normalised edition of 1978, none used.
//
// Cleaning: the dump's wikitext rendered by cleanDeWikitext; the print's spelling, its virgules (" / ") and its few
// stops stay ("zů", "vnd", "Vlenspiegel", "dz" and "wz" for das and was, the capitals of a decorated initial's word,
// "BEi dem wald"); the print's abbreviations (a stroke over a letter for an n or m, "vñ" for vnd, "ð" for der) are
// written out as the transcription's rules for the project write them, but for the ñ, ō and ē it keeps in a few places
// and "dz" and "wz"; the running heads ("Von vlenspiegel") go; the letters Wikisource supplies in brackets where the
// print lost them ("A[l]so") stay, without the brackets; the small e the print sets over a vowel, which the
// transcription writes as <sup>e</sup>, is the umlaut it marks (o with it ö, u ü, a ä), as the German works set the
// DTA's (normalizeDta in scripts/works/de/_dta.mjs). Wikisource's corrections of the print's misprints, each with the
// print's reading in a note ("Vorlage: krutz"), are taken, the numbers of three Historien's headings among them (the
// print heads the 20th "XXI", the 31st "XXVIII" and the 48th "XLVI"); its notes go.
//
// Left out: the title page and the woodcuts (one over each Historie), the colophon ("Getruckt von Johannes, Grieninger
// in der freien stat Straßburg / vff sant Adolffotag Im iar .M.ccccc.xv."), and Wikisource's notes. Kept: the heading
// each Historie opens with, which tells what it tells ("Die erst histori sagt wie Thiel Vlenspiegel geboren / vnd zů
// dreien malen eins tags gedöfft ward vnd wer sein douff götel waren."), as the first line of its passages, since it is
// a sentence of the book too long for a label, and the epitaph that closes the last, on its lines.
//
// Sections: "Vorrede" (the preface, which has no heading; it calls itself "mein vored"), and each Historie by the
// number its heading gives it, in figures ("Historie 1" … "Historie 96"), as the print's ordinal words and its Roman
// numerals, spelt "histori", "history" and "historie", would make labels that differ only in their spelling; the 68th,
// which the print numbers "LVIII" again, is "Historie 68", and there is no "Historie 42", as the print has none.
//
// Passages: each Historie grouped by sectionUnits (die-elixiere-des-teufels.mjs: groupBlocks, which cuts a sentence
// longer than a card at its clauses, joins a fragment too short for a passage to a neighbour, and reads every passage
// back against the text). The print parts its clauses with the virgule as it parts its sentences, and sets a stop
// seldom: while the text is grouped, the virgule is read as the comma it stands for (virgules), so that a period longer
// than a card may be cut after one, and a passage may end on one (CUT_LIMIT).

import { pinned } from "../../lib/sources/pin.mjs";
import { cleanDeWikitext, expandWork } from "../../lib/sources/wsdump.mjs";
import { normalizeDta } from "./_dta.mjs";
import { scenesOf, sectionUnits } from "./die-elixiere-des-teufels.mjs";

const ID = "ulenspiegel";

/**
 * The work's page at its pinned revision, how many Seite: pages it names, and the SHA-256 of the [title, revid] pairs
 * of the page and its Seite: pages.
 */
export const REVISION = { title: "Ein kurtzweilig lesen von Dyl Vlenspiegel", revid: 4423452, pages: 259, sha256: "42e5936b44d28f67b43e05ff34e7e41b0fa726a0f628bbda0bbe58259b73e25b" };

/**
 * The share of passages that may end inside a sentence (check-book's --cut-limit, the corpus tests' limit for this
 * work): the print runs its sentences on with virgules for half a page and more, and sets a stop where a later print
 * would set a dozen, so 24 of 1022 passages end after a virgule where a period longer than a card is cut (groupCut),
 * and 5 at the end of a Historie the print closes without a stop ("als man noch sicht"): 29, 2.84%.
 */
export const CUT_LIMIT = 0.03;
/**
 * The share of passages that may open in lower case (the corpus tests' limit for this work): a passage after a cut at a
 * virgule opens on the next clause as the print writes it, mostly in lower case ("vnd nant den heren …"), and so do a
 * few after a stop the print follows in lower case: 21 of 1022 (2.05%).
 */
export const START_LIMIT = 0.025;
/**
 * How many letters Wikisource supplies in brackets where the print lost them ("A[l]so", "vnderwei[l]en", "B[e]sser"),
 * kept without the brackets.
 */
const SUPPLIED = 3;

/** U+E020 and U+E021 (private use): a heading's first (sized) line and a centred line, while the text is read. */
const HEADING = "\uE020";
const CENTRED = "\uE021";

/** The ordinal words the first headings number their Historien with, and the Roman numerals of the others. */
const WORDS = { erst: 1, ander: 2, drit: 3, "fünfft": 5, acht: 8, neund: 9 };
const ROMAN = { I: 1, V: 5, X: 10, L: 50, C: 100 };
const roman = (numeral) => [...numeral].reduce((sum, ch, i, all) => sum + (ROMAN[all[i + 1]] > ROMAN[ch] ? -ROMAN[ch] : ROMAN[ch]), 0);

/** The number a Historie's heading gives it ("Die erst histori …", "Die .IIII historie …", "Die .XX. history …"). */
export function headingNumber(heading) {
  const m = /^Die (?:\.?([IVXLC]+)\.?|(\p{L}+)) histor(?:i|y|ie)\b/u.exec(heading);
  if (!m) throw new Error(`${ID}: a heading without a number: "${heading.slice(0, 60)}"`);
  const n = m[1] ? roman(m[1]) : WORDS[m[2]];
  if (!n) throw new Error(`${ID}: the number of "${heading.slice(0, 40)}"`);
  return n;
}

/** The work's wikitext, its pages expanded from the dump at the pinned revisions. */
export async function loadWork() {
  const work = await expandWork(REVISION.title, { revid: REVISION.revid, minQuality: 4 });
  if (work.pages.length !== REVISION.pages) throw new Error(`${ID}: ${work.pages.length} pages, not ${REVISION.pages}`);
  pinned(work.revisions, REVISION.sha256, `${ID}: the pages`);
  return work.wikitext;
}

/** The title page's two lines, the colophon, and the epitaph's heading and lines, as the transcription has them. */
const TITLE = ["Ein kurtzweilig lesen von Dyl", "Vlenspiegel geboren vß dem land zů Brunßwick. Wie er sein leben volbracht hatt .xcvi. seiner geschichten."];
const COLOPHON = "Getruckt von Johannes, Grieninger in der freien stat Straßburg / vff sant Adolffotag Im iar .M.ccccc.xv.";
const EPITAPH = ["Epithaphium.", "Dissen stein sol niemans erhaben", "Vlenspiegel stat hie begraben."];

/**
 * The work as sections [{ label, number, blocks }]: the preface, then each Historie, its heading a line of its own
 * opening its text and its paragraphs after it, the epitaph's lines at the end of the last.
 */
export function readWork(wikitext) {
  const start = wikitext.indexOf("{{BlockSatzStart}}");
  const end = wikitext.indexOf("== Anmerkungen (Wikisource) ==");
  if (start < 0 || end < start) throw new Error(`${ID}: the text is not between {{BlockSatzStart}} and its notes`);
  const marked = wikitext
    .slice(start, end)
    .replace(/<ref\b[^>]*\/>/gi, "")
    .replace(/<ref\b[^>]*>[\s\S]*?<\/ref\s*>/gi, "")
    .replace(/\{\{BRU\|[^{}]*\}\}/g, "\n\n")
    .replace(/\{\{LineCenterSize\|\d+\|\d+\|([^{}]*)\}\}/g, `\n\n${HEADING}$1`)
    .replace(/\{\{Center\|([^{}]*)\}\}/g, `\n\n${CENTRED}$1\n\n`)
    .replace(/<sup>e<\/sup>/g, "\u0364");
  if (/<sup>/.test(marked)) throw new Error(`${ID}: a letter set over another that is not an e`);
  let supplied = 0;
  const text = normalizeDta(cleanDeWikitext(marked)).replace(/\[(\p{L}+)\]/gu, (_, letters) => (supplied++, letters));
  if (supplied !== SUPPLIED || /[[\]]/.test(text)) throw new Error(`${ID}: ${supplied} supplied letters, not ${SUPPLIED}, or a bracket left`);
  const blocks = text.split(/\n[ \t]*\n/).map((block) => block.replace(/\s+/g, " ").trim()).filter(Boolean);
  if (blocks.slice(0, 2).join("|") !== TITLE.map((line) => HEADING + line).join("|")) throw new Error(`${ID}: the title page reads ${blocks.slice(0, 2).join(" / ")}`);
  if (blocks.at(-1) !== CENTRED + COLOPHON) throw new Error(`${ID}: the colophon reads "${blocks.at(-1)}"`);
  const sections = [{ label: "Vorrede", number: 0, blocks: [] }];
  const epitaph = [];
  for (const block of blocks.slice(2, -1)) {
    if (block.startsWith(HEADING)) {
      const heading = block.slice(1);
      let number = headingNumber(heading);
      // The print numbers the 68th Historie "LVIII" a second time.
      if (number === 58 && sections.at(-1).number === 67) number = 68;
      sections.push({ label: `Historie ${number}`, number, blocks: [{ text: heading, line: true }] });
    } else if (block.startsWith(CENTRED)) epitaph.push(block.slice(1));
    else if (epitaph.length) throw new Error(`${ID}: text after the epitaph: "${block.slice(0, 60)}"`);
    else sections.at(-1).blocks.push({ text: block });
  }
  if (epitaph.join("|") !== EPITAPH.join("|")) throw new Error(`${ID}: the epitaph reads ${epitaph.join(" / ")}`);
  sections.at(-1).blocks.push({ lines: EPITAPH });
  const numbers = sections.slice(1).map((section) => section.number);
  const expected = Array.from({ length: 96 }, (_, i) => i + 1).filter((n) => n !== 42);
  if (numbers.join() !== expected.join()) throw new Error(`${ID}: the Historien are numbered ${numbers.join(" ")}`);
  if (/[\uE020\uE021]/.test(JSON.stringify(sections))) throw new Error(`${ID}: a mark left in the text`);
  return sections;
}

/**
 * U+E061 (private use): the text's own comma while it is grouped, and a comma for the virgule (" / " as " , ", of the
 * same length, so that a passage keeps its length), so that groupCut may cut a period after one; `slashes` sets both
 * back.
 */
const COMMA = "\uE061";
export const virgules = (text) => {
  if (text.includes(COMMA)) throw new Error(`${ID}: a text with U+E061`);
  return text.replaceAll(",", COMMA).replaceAll(" / ", " , ");
};
export const slashes = (text) => text.replaceAll(",", "/").replaceAll(COMMA, ",");

/** A section's blocks as units, its virgules read as commas while it is grouped. */
function sectionOf({ label, blocks }, helpers) {
  const scenes = scenesOf(
    blocks.map((block) => (block.lines ? block : { ...block, text: virgules(block.text) })),
    (block) => block,
    `${ID}: ${label}`,
  );
  return sectionUnits(scenes, helpers, { section: label, what: `${ID}: ${label}` }).map((unit) => ({
    ...unit,
    text: slashes(unit.text),
    ...(unit.opens !== undefined && { opens: slashes(unit.opens) }),
    ...(unit.closes !== undefined && { closes: slashes(unit.closes) }),
  }));
}

export default {
  id: ID,
  title: "Ein kurtzweilig lesen von Dyl Vlenspiegel",
  englishTitle: "Till Eulenspiegel",
  language: "de",
  author: "Anonym",
  category: "novels",
  yearLabel: "1515",
  description: "Die Streiche des Bauernsohns Till Eulenspiegel aus Kneitlingen, der die Worte der Leute beim Wort nimmt und als Bäckerknecht, Schmied, Schuster, Arzt und Narr Bürger, Bauern, Fürsten und Pfaffen narrt, bis er in Mölln stirbt und stehend begraben wird, im Straßburger Druck von 1515.",
  books: [
    {
      title: "Ein kurtzweilig lesen von Dyl Vlenspiegel",
      load: () => loadWork(),
      units: (wikitext, helpers) => readWork(wikitext).flatMap((section) => sectionOf(section, helpers)),
    },
  ],
};
