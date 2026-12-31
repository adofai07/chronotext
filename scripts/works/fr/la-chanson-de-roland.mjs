// La Chanson de Roland (about 1100), in its Old French text: "La Chanson de Roland, publiée d'après le manuscrit
// d'Oxford et traduite par Joseph Bédier", Paris, H. Piazza, 1922 (the text only; Bédier's facing translation, his
// avant-propos, his critical notes and his table of the laisses are his own work and left out).
//
// Source: French Wikisource, "La Chanson de Roland/Joseph Bédier/La Chanson de Roland/Texte" (PAGE, pinned at revision
// 5423042), read as MediaWiki renders it (wsRendered in scripts/lib/sources/wikisource.mjs, cached as
// .cache/web/fr/ws/parse-5423042.json). It transcludes the left-hand pages of the scan "Bedier - La Chanson de
// Roland.djvu", where the Old French faces the translation: the even pages 26 to 326, all validated, proofread twice
// (checkQuality throws for any page below proofread). The lines taken are pinned by their digest (LINES_SHA256), so
// that a proofreader's later change to a scan page fails loudly.
//
// Edition: Bédier prints the Oxford manuscript (Bodleian, Digby 23) nearly as it stands, with few corrections, which he
// marks: the public-domain text closest to the poem as it survives, and the edition the French read it in through the
// twentieth century. Gautier's 1872 text rewrites the manuscript into a reconstructed language. Bédier died in 1938;
// the edition appeared in 1922.
//
// Measured against the scan before the transcription was trusted: six pages read whole on the page images (pages 60,
// 100, 140, 180, 244 and 300, about 1,080 words) showed one departure, "N'en i ad cet ki durement ne plurt" for the
// print's "cel" (line 2908, page 244), under the bar of about 2 in 1,000 words; but the transcription was found to give
// some words in a later or more familiar spelling than the print's (garnemenz for guarnemenz). So the whole text was
// collated word by word with three independent readings of other copies of the same printing (archive.org's OCR of
// lachansonderola00bedi, lachansonediart00bduoft and lachansonderolan00bduoft), and every place where two of them
// agree against the transcription, the OCR's own confusions aside (l for i, accents it adds), was read on the page
// image: nineteen slips, put right (ERRATA, each with its scan page), and none of the readings the OCR alone gives.
// The four pages read for the speeches' marks (pages 106, 266, 304 and 320) found the slips of punctuation among them.
//
// Cleaning, typography only: the line numbers Bédier sets in the margin every five lines, with the manuscript's number
// in brackets where he moves a line ("280 [301]"), go; so do the ornaments around each laisse's number. The print sets
// the opening word of each laisse in capitals after a decorated initial ("CARLES li reis", "DE l'altre part"), which
// the transcription types as a word opening a sentence ("De l'altre part", in small capitals "Quant"), but for the
// first three laisses, typed as the print shows them: those are set the same way (OPENINGS), and the one opening word
// whose small capitals the transcription reads as a common noun, "D'affrike" (laisse CXX), is set with the capital the
// place takes in the line after it ("un Affrican"). The manuscript's refrain AOI., which the print sets in small
// capitals after the line it ends, is kept in capitals as the print shows it, and once, as the print has it, as AO.
// (line 2891). The rows of dots where Bédier marks a gap in the manuscript stay, as the print sets them (a line of
// dots alone, or dots after the words that survive), and so do his square brackets around the words he supplies.
// French spacing is set on every line (frenchSpacing in scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after
// «, U+00A0 before :), since the rendering gives its no-break spaces as spaces. The transcription marks the print's
// misprints it corrects ({{corr}}, the correction as its text and the print's reading as its title): "Rollaut" for
// "Rollant", a full stop inside a line where the sense runs on ("Granz fut li colps. li dux"), a speech left unclosed
// before "dist Carlemagnes" (line 3750) and a line number: each is taken (CORRECTIONS), and the module throws on any it
// has not listed. The print leaves three more speeches unclosed where another speaker's begins (lines 1061, 3201 and
// 3905, pages 106, 266 and 320); each is closed in the same way (MISPRINTS).
//
// Sections: the 291 laisses, as Bédier numbers them ("Laisse I" to "Laisse CCXCI"); the print misnumbers laisse
// CCLXXXVI as CCXXXVI (page 320), and it is cited by its place (MISNUMBERED). Each line of verse is a line of its own.
//
// Grouping: each laisse on its own, its lines grouped into passages that end where a sentence ends at the end of a
// line, as groupProse aims (126 to 336 characters, never over 683; versePassages): a sentence a card cannot hold is
// cut at the end of a line, after a ; or : where one will do, else after a comma (none in this text). The units after
// the first in a laisse start a line. A passage that ends inside a speech closes it (») and one that goes on with a
// speech reopens it («), each mark with its narrow no-break space, recorded as the unit's `closes` and `opens`. A speech
// may run on over several laisses: Bédier sometimes reopens it with « at the new laisse and sometimes not, so a laisse
// that ends inside one closes it at its end, and one that goes on with it without « reopens it at its start
// (carriedSpeeches). Nothing is left out.
//
// The verse grouping (versePassages, laisseUnits) and the reading of the marks (quoteDepths) are exported for the
// Roman de Renart (le-roman-de-renart.mjs).

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { scaled } from "../../lib/languages.mjs";
import { pinned, wikisource } from "../../lib/sources/wikisource.mjs";

const ID = "la-chanson-de-roland";
const TITLE = "La Chanson de Roland";
const { checkQuality, renderedText, scanPages, wsRendered } = wikisource("fr");

/** The page: [title, pinned revid]. */
export const PAGE = ["La Chanson de Roland/Joseph Bédier/La Chanson de Roland/Texte", 5423042];
/** The SHA-256 of the laisses' lines as read (see laissesOf). */
const LINES_SHA256 = "5ef453f97b2f1c9f3fdf1e40e66aff74d5372a4f8904ac2c1f08d0144c04df21";
/** How many laisses Bédier numbers. */
export const LAISSES = 291;

// ── Verse grouping (shared with le-roman-de-renart.mjs) ──────────────────────────────────────────────────────────

/** A line that ends a sentence: . ! ? or … and any closing marks, behind French's no-break space. */
export const LINE_ENDS = /[.!?…](?:[\u00A0\u202F]?[»”’)\]])*$/;
/** What groupProse aims at and never passes, in French (scaled from 120, 320 and 650 characters). */
const [MIN, MAX, HARD] = [scaled(120, "fr"), scaled(320, "fr"), scaled(650, "fr")];
/** The longest piece of a sentence cut at its lines: a card less the two marks a cut may add. */
const PIECE = HARD - 4;

/** Roman numerals, to 399. */
export function roman(number) {
  const digits = [[100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  let rest = number;
  for (const [value, letters] of digits) for (; rest >= value; rest -= value) out += letters;
  return out;
}

/**
 * How many quotations are open before each line of `lines` and after the last (an array one longer than `lines`), «
 * opening one and » closing it, from `start` open before the first. Throws where a » closes one none opened.
 */
export function quoteDepths(lines, { start = 0, what = ID } = {}) {
  const depths = [start];
  let depth = start;
  for (const line of lines) {
    for (const mark of line.match(/[«»]/g) ?? []) {
      depth += mark === "«" ? 1 : -1;
      if (depth < 0) throw new Error(`${what}: a » with no « open: "${line}"`);
    }
    depths.push(depth);
  }
  return depths;
}

/**
 * How many speeches a section's lines carry on from the section before: the most » they close at any point beyond the
 * « they open. The print often goes on with a speech at a new laisse without reopening it.
 */
export function carriedSpeeches(lines) {
  let depth = 0;
  let least = 0;
  for (const mark of lines.join("\n").match(/[«»]/g) ?? []) {
    depth += mark === "«" ? 1 : -1;
    least = Math.min(least, depth);
  }
  return -least;
}

/**
 * The lines of one section as passages [{ from, to }] (line indexes, `to` exclusive): runs of lines that end a
 * sentence (LINE_ENDS at a line's end), packed as groupProse packs sentences (aiming at MIN to MAX characters with
 * their line breaks, never over HARD); a run a card cannot hold is cut at a line's end, after a ; or : where one will
 * do, else after a comma, else after any line, into pieces of at most PIECE. A last passage under MIN joins the one
 * before where they fit. `starts`, the indexes of the lines that open a paragraph of verse (the print indents them),
 * are where a passage of at least MIN ends rather than run on.
 */
export function versePassages(lines, { what = ID, starts = new Set() } = {}) {
  const size = (from, to) => lines.slice(from, to).join("\n").length;
  const runs = [];
  let from = 0;
  for (let i = 0; i < lines.length; i++) {
    if (LINE_ENDS.test(lines[i]) || i === lines.length - 1) {
      runs.push([from, i + 1]);
      from = i + 1;
    }
  }
  // A run longer than a card, cut at its lines.
  const pieces = runs.flatMap(([a, b]) => {
    if (size(a, b) <= PIECE) return [[a, b]];
    const out = [];
    let start = a;
    while (size(start, b) > PIECE) {
      const ends = [];
      for (let i = start + 1; i < b; i++) if (size(start, i) <= PIECE) ends.push(i);
      if (!ends.length) throw new Error(`${what}: a line longer than a card: "${lines[start]}"`);
      const ideal = start + (b - start) / Math.ceil(size(start, b) / (MAX + 40));
      const rank = (i) => (/[;:][\u00A0\u202F]?[»”’)\]]*$/.test(lines[i - 1]) ? 0 : /,[»”’)\]]*$/.test(lines[i - 1]) ? 1 : 2);
      const best = ends.reduce((x, y) => (rank(y) < rank(x) || (rank(y) === rank(x) && Math.abs(y - ideal) < Math.abs(x - ideal)) ? y : x));
      out.push([start, best]);
      start = best;
    }
    out.push([start, b]);
    return out;
  });
  const passages = [];
  for (const [a, b] of pieces) {
    const last = passages.at(-1);
    const joined = last && size(last[0], b);
    const opensParagraph = starts.has(a) && size(...last ?? [0, 0]) >= MIN;
    if (last && LINE_ENDS.test(lines[last[1] - 1]) && !opensParagraph && (joined <= MAX || (size(...last) < MIN && joined <= HARD))) last[1] = b;
    else passages.push([a, b]);
  }
  const tail = passages.at(-1);
  if (passages.length > 1 && size(...tail) < MIN && LINE_ENDS.test(lines[passages.at(-2)[1] - 1]) && size(passages.at(-2)[0], tail[1]) <= HARD) {
    passages.pop();
    passages.at(-1)[1] = tail[1];
  }
  return passages.map(([a, b]) => ({ from: a, to: b }));
}

/**
 * One section's lines as units { section, text, opens?, closes? }: versePassages, each passage's lines joined by "\n",
 * a speech a passage starts inside reopened («) and one it ends inside closed (»), each mark with its narrow no-break
 * space. A section starts inside the speeches it closes without opening them (carriedSpeeches), and one it ends inside
 * is closed at its end. Units after the first
 * start a line, the work's joiner ("\n"), so they carry no `joinBefore`. Throws where a cut would fall inside two
 * speeches at once.
 */
export function laisseUnits(label, lines, { what = ID, starts } = {}) {
  const depths = quoteDepths(lines, { what: `${what}: ${label}`, start: carriedSpeeches(lines) });
  return versePassages(lines, { what: `${what}: ${label}`, starts }).map(({ from, to }) => {
    const [before, after] = [depths[from], depths[to]];
    if (before > 1 || after > 1) throw new Error(`${what}: ${label}: a passage cut inside a speech inside another`);
    const opens = before ? "«\u202F" : "";
    const closes = after ? "\u202F»" : "";
    const text = opens + lines.slice(from, to).join("\n") + closes;
    if (text.length > HARD) throw new Error(`${what}: ${label}: a passage of ${text.length} characters`);
    return { section: label, text, ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) };
  });
}

// ── La Chanson de Roland ─────────────────────────────────────────────────────────────────────────────────────────

/** The transcription's marked corrections, [the print's reading, the correction, line], each met once and taken. */
export const CORRECTIONS = [
  ["15", "515", 515],
  ["Rollaut", "Rollant", 1702],
  [".", ",", 3438],
  [",", ",\u00A0»", 3750],
];
/**
 * The transcription's slips, each read on the scan: [as transcribed, as printed, scan page]. Most give a word in a later
 * or more familiar spelling than the print's (garnemenz for guarnemenz, recouvrance for recuvrance).
 */
export const ERRATA = [
  ["De nos ostages ferat trecher les testes.", "De noz ostages ferat trecher les testes.", 30],
  ["De garnemenz se prent a cunreer,", "De guarnemenz se prent a cunreer,", 52],
  ["« Jo conduirai mun cors en Rencesvals ;", "« Jo cunduirai mun cors en Rencesvals ;", 94],
  ["N’unt garnement que tut ne reflambeit.", "N’unt guarnement que tut ne reflambeit.", 102],
  ["Franceis i perdent lor meillors garnemenz.", "Franceis i perdent lor meillors guarnemenz.", 134],
  ["En cet tirer li quens s’aperçut alques.", "En cel tirer li quens s’aperçut alques.", 198],
  ["N’en i ad cet ki durement ne plurt. AOI.", "N’en i ad cel ki durement ne plurt. AOI.", 244],
  ["Si chevalez el premer chef devant,", "Si chevalcez el premer chef devant,", 252],
  ["Li empereres repairet virement,", "Li empereres repairet veirement,", 266],
  ["Jo vos durrai un par de mun païs", "Jo vos durrai un pan de mun païs", 266],
  ["De vos seit hoi male confusion !", "De vos seit hoi male confusiun !", 272],
  ["N’en i ad cet sa lance n’i empleit ;", "N’en i ad cel sa lance n’i empleit ;", 282],
  ["Que mort l’abat senz nule recouvrance.", "Que mort l’abat senz nule recuvrance.", 298],
  ["Paien s’en turnent, ne voit Deus qu’il i remainent.", "Paien s’en turnent, ne volt Deus qu’il i remainent.", 298],
  ["E vient a Ais, a meillor sied de France ;", "E vient a Ais, al meillor sied de France ;", 304],
  ["Soer, cher’amie, d’hume mort me demandes.", "« Soer, cher’ amie, d’hume mort me demandes.", 304],
  ["Alde respunt : « C’est mot mei est estrange.", "Alde respunt : « Cest mot mei est estrange.", 304],
  ["Il est escrit en l’ancienne geste", "Il est escrit en l’anciene geste", 306],
  ["Mun jugement voel sempres garantir. »", "Mun jugement voel sempres guarantir. »", 314],
];
/**
 * The print's misprints: a speech it leaves unclosed where another speaker's begins, closed as the transcription closes
 * the one before "dist Carlemagnes" (CORRECTIONS), each read on the scan: [as printed, as set, scan page].
 */
export const MISPRINTS = [
  ["Succurrat nos li reis od sun barnet.", "Succurrat nos li reis od sun barnet. »", 106],
  ["« Filz Malpramis, Baligant li ad dit,", "« Filz Malpramis, » Baligant li ad dit,", 266],
  ["Jamais n’ert jur que il n’en seit parlet.", "Jamais n’ert jur que il n’en seit parlet. »", 320],
];
/**
 * The opening words of laisses typed as the print shows them, in capitals after the decorated initial, or with the
 * case of a common noun, [as typed, as set]: the first three laisses, and laisse CXX.
 */
export const OPENINGS = [
  ["CARLES li reis", "Carles li reis"],
  ["LI reis Marsilie", "Li reis Marsilie"],
  ["D’affrike i ad", "D’Affrike i ad"],
];
/** The laisse the print misnumbers, [its number in the print, its place]: CCLXXXVI, printed CCXXXVI (page 320). */
export const MISNUMBERED = ["CCXXXVI", 286];
/** The print's title above the first laisse, left out. */
const TITLE_LINES = ["LA", "CHANSON", "DE ROLAND"];
/** A line number in the margin, with the manuscript's in brackets where Bédier moves a line. */
const LINE_NUMBER = /<span style="visibility:hidden"><span class="OptionText" title="Vers numérotés"><span class="memo" style="visibility:visible"><\/span><span style="position:absolute;margin-left:0"><span style="position:relative;left:-6em;font-size:smaller;color:#888888">([^<]*)<\/span><\/span><\/span><\/span>/g;
/** How many line numbers the margin has. */
const LINE_NUMBERS = 806;

/** Replaces `from` by `to` in `lines`, in exactly one line, or throws. */
function fixLine(lines, from, to, what) {
  const at = lines.flatMap((line, i) => (line.includes(from) ? [i] : []));
  if (at.length !== 1 || lines[at[0]].indexOf(from) !== lines[at[0]].lastIndexOf(from)) throw new Error(`${ID}: ${what} "${from}" is found ${at.length} times`);
  lines[at[0]] = lines[at[0]].replace(from, to);
}

/** The rendered page's HTML, ready to read: corrections taken, line numbers out, the refrain and initials as text. */
function prepared(html) {
  const met = new Map();
  let out = html.replace(/<span class="coquille" title="([^"]*)">([^<]*)<\/span>/g, (_, print, read) => {
    const entry = CORRECTIONS.find(([p, r]) => p === decodeEntities(print) && r === decodeEntities(read));
    if (!entry) throw new Error(`${ID}: the transcription corrects "${decodeEntities(print)}" to "${decodeEntities(read)}", which the module has not decided`);
    met.set(entry, (met.get(entry) ?? 0) + 1);
    return read;
  });
  for (const entry of CORRECTIONS) if (met.get(entry) !== 1) throw new Error(`${ID}: the correction "${entry[0]}" → "${entry[1]}" is met ${met.get(entry) ?? 0} times`);
  let numbers = 0;
  out = out.replace(LINE_NUMBER, (_, n) => {
    if (!/^(?:\d+(?:-\d+)?)?(?: ?\[\d+\])?$/.test(n.trim())) throw new Error(`${ID}: a line number "${n}"`);
    numbers += 1;
    return "";
  });
  if (numbers !== LINE_NUMBERS || /OptionText/.test(out)) throw new Error(`${ID}: ${numbers} line numbers, not ${LINE_NUMBERS}`);
  // The refrain, in the print's small capitals.
  out = out.replace(/<span class="sc">aoi<\/span>/g, "AOI").replace(/<small>(AOI\.?|AO)<\/small>/g, "$1");
  // A decorated initial: the zero-height line break the template sets before it goes.
  out = out.replaceAll('<span style="font-size:0; line-height:0; display:block" class="lettrine"><br /></span>', "");
  if (/<small>|class="lettrine"|class="coquille"/.test(out)) throw new Error(`${ID}: a mark the module does not read`);
  return out;
}

/**
 * The laisses [{ label, lines }], each line French-spaced, from the rendered page (see the header). Throws on anything
 * it does not expect.
 */
export function laissesOf(page) {
  const { headings, paragraphs, missingPages } = renderedText(prepared(page.html));
  if (missingPages.length) throw new Error(`${ID}: missing scan pages ${missingPages.join(", ")}`);
  if (headings.length) throw new Error(`${ID}: headings ${headings.map(({ title }) => title).join(" / ")}`);
  if (paragraphs.slice(0, 3).join("|") !== TITLE_LINES.join("|")) throw new Error(`${ID}: the page does not open on the title`);
  const laisses = [];
  for (const paragraph of paragraphs.slice(3)) {
    if (typeof paragraph !== "string") throw new Error(`${ID}: a scene break`);
    if (/^[IVXLC]+$/.test(paragraph)) {
      const number = roman(laisses.length + 1);
      const misnumbered = MISNUMBERED[0] === paragraph && MISNUMBERED[1] === laisses.length + 1;
      if (paragraph !== number && !misnumbered) throw new Error(`${ID}: laisse ${paragraph} after ${roman(laisses.length)}`);
      laisses.push({ label: `Laisse ${number}`, lines: [] });
      continue;
    }
    if (!laisses.length) throw new Error(`${ID}: text before the first laisse: "${paragraph}"`);
    laisses.at(-1).lines.push(...paragraph.split("\n"));
  }
  if (laisses.length !== LAISSES || laisses.some(({ lines }) => !lines.length)) throw new Error(`${ID}: ${laisses.length} laisses`);
  pinned(laisses.map(({ lines }) => lines), LINES_SHA256, `${ID}: the Wikisource page`);
  const all = laisses.flatMap(({ lines }) => lines);
  for (const [from, to] of [...OPENINGS, ...ERRATA, ...MISPRINTS]) fixLine(all, from, to, "the line");
  let k = 0;
  return laisses.map(({ label, lines }) => ({ label, lines: lines.map(() => frenchSpacing(all[k++])) }));
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Song of Roland",
  language: "fr",
  author: "Anonyme",
  category: "plays-epics",
  yearLabel: "c. 1100 / 1922",
  description:
    "Dans le texte en ancien français du manuscrit d'Oxford édité par Joseph Bédier, Roland, trahi par Ganelon, meurt à Roncevaux avec l'arrière-garde de Charlemagne, qui le venge sur les Sarrasins de Marsile et de Baligant puis fait juger le traître.",
  joiner: "\n",
  books: [
    {
      title: TITLE,
      load: async (helpers) => {
        const page = await wsRendered(helpers, PAGE[1], { title: PAGE[0] });
        await checkQuality(helpers, scanPages(page.html), { what: ID, name: `${ID}-quality` });
        return page;
      },
      units: (page) => {
        const units = laissesOf(page).flatMap(({ label, lines }) => laisseUnits(label, lines));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
