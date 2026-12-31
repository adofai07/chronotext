// Das Newe Testament Deutzsch, Martin Luther's translation of the New Testament from the Greek, made at the Wartburg
// in the winter of 1521–1522 and printed by Melchior Lotther the younger for Christian Döring and Lucas Cranach in
// Wittenberg, out in September 1522 (the "Septembertestament"), without the translator's name, with Cranach's woodcuts
// to the Revelation: the 27 books in Luther's order, the four whose apostolic authorship he doubted (Hebrews, James,
// Jude, Revelation) set apart at the end, with his prefaces.
//
// Source: the Deutsches Textarchiv's TEI file luther_septembertestament_1522 (copy: Württembergische Landesbibliothek
// Stuttgart, Bb deutsch 152201; 452 page images), in its complete Gebrauchsliteratur ZIP of 10 February 2026
// (dta_komplett_gebrauchsliteratur_2026-02-10.zip, komplettGebrauchsliteratur of DTA_ZIPS in
// scripts/works/de/_dta.mjs), downloaded once to .cache/dta/ and pinned by size and SHA-256 there; the file is pinned
// besides (TEI_SHA256). Its quality class is not the core corpus's double keying but the DTA's extension corpus (its classes "ready" and "wikisource"):
// de.wikisource provided the transcription (every one of its 415 pages with text validated, quality 4, "fertig"; the
// other 24 are the title page, two blank pages and the 21 full-page woodcuts), the DTA imported it in March 2017, and its
// editors made it a diplomatic transcription of the page images by October 2017 (the header's "Bearbeitung der
// digitalen Edition"): de.wikisource's own text, then as now, follows the Weimar edition's normalised spelling, with
// commas for virgules, while the DTA's keeps ſ, ꝛ, the virgule, the bars over letters, the print's lines, running
// heads and catchwords, supplies the letters the copy's damage took and corrects misprints in <corr>. The XML is
// CC BY-SA 3.0, credited (`credit`); the text itself is in the public domain.
//
// Checked against the page images: the DTA's text was compared letter by letter, page by page, with de.wikisource's
// transcription of the same scans (the Wikimedia dump of 1 December 2026), all of whose 415 pages were validated, and
// every difference that was neither a normalisation of de.wikisource's nor plainly its slip ("pharisecr", "floget")
// was read on the DTA's page images, about 80 places. de.wikisource erred at most of them; the DTA's errors (FIXES):
// three places in Luke where its text is garbled ("erhuben yhꝛe ſt dich vnſer. ꝛachen", 17:13; "als er vns dievnd ſie
// ſtunden", two lines keyed twice and the end of 24:35 again, 24:32–35) or words are lost ("gewe-" / "ſen ſind/", 1:2);
// a misread line's end in Acts 6:10; 22 words keyed wrong ("Johannnes", "ſpꝛrach", "it" for "iſt", "grofſiſt",
// "thoꝛem", "bſuder", "fondern", "ernt", "ſoſnt" …) and a tilde keyed twice four times. Then 14 passages drawn across
// the work, about 780 words, were read word by word on the page images, and one more word was found wrong, which
// de.wikisource reads so too (Romans 1:7, "vnſerm" for the print's "vnſerem"): about 1.3 wrong words in 1,000, within
// the bar the German works set for a transcription (see "German conventions" in scripts/works/README.md), and put
// right. A bar over a letter that the DTA writes out is a slip the comparison cannot find, as de.wikisource writes out
// every bar: one was found on the page of Romans 1:7 ("dꝛynnen" for the print's "dꝛynnẽ", 1:17), and put right; the
// other 23 bars of that page and of two more (Galatians 6, 1 Timothy 3–4), read on the images, are as the DTA keys
// them. The print's own slips stay, as the images show them ("zihiſt", "Johanes", "mitternaht", "redliher", "auf-" /
// "fferſtehung", "ig-" / "glich"). The DTA's own corrections of the print's misprints (its <sic> and <corr>, 135, among
// them the copy's inverted letters, "anff", "dnrchs") are taken, as for every DTA text. The print's list of errata
// ("Correctur", after the Revelation, nine lines the DTA leaves out as a gap) names eight places: six read right in this
// copy already (Mark 14:5, Luke 14:28, Acts 8:12, 20:38, 23:28 as this copy words it, Galatians 1:10); the words it
// gives for 2 Corinthians 1:3, "der barmhertzigkeyt", the DTA supplies where the copy lacks them; and for Acts 6:10,
// where this copy reads "der weyſzheyt" / "den vñ dem geyſt", its reading is set ("der weyſzheyt vnd geyſt"), as the
// book's own errata are applied in the other works.
//
// Cleaning: _dta.mjs applies the German works' spelling rule (ſ becomes s, a word broken at a line's end is joined)
// and takes the DTA's corrections; the print's spelling and punctuation stay, as in the Simplicissimus: the virgule (/)
// that parts its clauses, the r rotunda (ꝛ: "Chꝛiſtus", "pꝛopheten"), the bars over a letter that stand for an n or m
// ("vñ", "dẽ", "Euãgelion"), its abbreviations ("dz" for das, "d\u0315" for der, "Jheſꝰ"), "vnd", "yhm", "Jtem", its
// pilcrows ("¶ Sunde heyſt …"), its full stops before a figure (".1.") and its question marks before a small letter
// ("wo Chꝛiſtus ſolt geporn werden? vnnd ſie ſagten"). The DTA keys the capital that serves for I and J as J, and a J
// before a consonant is an I again (frakturI, scripts/works/de/_fraktur-i.mjs: "Ich", "Item", "Iheſus", "Iſrael").
// Before the file is read (readTestament):
//   - the print breaks words at a line's end mostly without a hyphen, and the DTA marks such a break with a hyphen as
//     its regularisation (<orig>gle</orig><reg>gle-</reg>), which is taken, so that the word is joined (1,874 breaks;
//     three the DTA marks without the hyphen, "ru" / "chtbar", "ſchwa" / "chen" and "ſchul" / "recht", are joined too,
//     and "Chꝛiſ" / "ſtum", its s set at both sides of the break, is "Chꝛiſtum"); 61 more it neither marks nor
//     regularises are joined as LINE_JOINS lists them;
//   - its w, which the DTA's keyers read as ꝛv 39 times and regularise ("zꝛventzigſt"), is a w (from the reading, as
//     the regularisation misspells two: "zwellft", "wentzigſt"); any other regularisation is left for the print's
//     reading (its spacing, "erſelb", "eyntugent"; an r rotunda where a plain r is usual, "veꝛderben"; "ſich zu" for
//     "ſieh zu");
//   - the capitals the print sets after a decorated initial ("UNnd", "ES", "DJſze", "ZV der") are small letters, as
//     they are without one, a J an i and a V a u ("Unnd", "Es", "Diſze", "Zu der"); and the initial, whose letter for
//     U and V the woodcuts draw in its Lombardic form, which the DTA keys U, is the V the text's type sets at a word's
//     start ("Vnnd", "Von", "Vber": 62 times), as the capital for I and J is a J before a vowel ("Jacobus", "Judas",
//     which the DTA supplies as I where the copy lacks the woodcut), so that the openings read as the words do
//     everywhere else (the text sets no U at a word's start; only Luther's glosses, in a type of their own, do);
//   - its AMEN set with spaces between its letters is set without them, and its sign for -er over a d is one character:
//     the DTA keys it d\u0315 45 times and ď four (U+0315, the comma above right, which Allo lacks, is drawn from Noto
//     Sans through Chrono Hanja: MEDIEVAL_MARKS in scripts/fonts/hanja.py).
//
// Left out: the title page; the list of the books (leaf [8]), whose names are the books' titles; the running heads,
// signatures and catchwords; Luther's marginal glosses and the cross-references in the margins (notes: every work
// leaves out the author's own, and Luther's glosses are commentary set beside the text, which read into it would part
// its sentences at every page); the DTA's editorial notes, which mark the modern verse numbers (the print has none) and
// link each verse to a modern Bible; the woodcuts; the lines the print sets after a gospel and after Acts and the
// Revelation ("Das iſt das ende des Euangeli Sanct. Matthes.", "Finis.", "Ende."), as the other works leave out a Finis;
// and the list of errata (applied instead). Kept: Luther's preface to the New Testament and its closing part ("wilchs
// die rechten vnd Edliſten bucher des newen teſtaments ſind", with its "recht ſtroern Epiſtel"), his prefaces to the
// epistles and to the Revelation, and the subscriptions the print sets after the epistles ("Zu den Romern." / "Geſand
// von Coꝛintho durch Pheben …"), the old notes on where each was written, which Luther translated with the text, each
// of their sentences a line after the epistle's last words, with which they stay.
//
// Books: the preface ("Voꝛrhede"), then the 27 books in the print's order, each titled as the print's own list of them
// names it ("Euangelion Sanct Matthes", "Der Apoſtel geſchicht beſchꝛieben von Sanct Lucas", "Die Epiſtel zu den
// Ebꝛeern"; BOOKS). Sections: the preface's two parts, by their headings; in a book, the preface Luther sets before it,
// labelled with its heading ("Voꝛrhede auff die Epiſtel Sanct Paulus zu den Romern"; the one to the three epistles of
// John opens the first, the one to James and Jude opens James), then its chapters, labelled as their headings read
// ("Das erſt Capitel", "Das Dꝛitte Capitel", "Das zwey vnd zwentzigſt Capitel"; the DTA supplies the two the print
// leaves out, 2 Corinthians 12 and Galatians 1, and Luke's first, which the print sets under the gospel's heading
// without its own, is labelled "Das erſt Capitel" as the other gospels' are). A book of one chapter, which the print
// sets without a chapter's heading (Philemon, the second and third epistles of John, Jude), is one section, its
// book's title. The print numbers no verses, so a passage is cited by its chapter alone.
//
// Passages: each section grouped with groupBlocks (scripts/lib/sources/prose-verse.mjs), through the shared reader of
// mozart-auf-der-reise-nach-prag.mjs, as the Simplicissimus is: as groupProse groups, after cutting each sentence
// longer than a card at its clauses, and every passage read back against the text. The print's periods run on with only
// virgules between their clauses, so while the text is grouped the virgule is read as the comma it stands for
// (virgules), so that such a period may be cut after one. A question mark before a small letter ends no sentence, as
// German reads one only before a capital ("wo Chꝛiſtus ſolt geporn werden? vnnd ſie ſagten yhm"): cut there, a passage
// would end on the question but the next open in lower case, as a passage after a virgule does. A full stop after a
// book's name shortened before the figure of its chapter ("Ro. 4.", "Geñ. 15.", "Johan. 16.") ends none
// (ABBREVIATIONS), nor does one after a chapter's figure ("Ro .1. Ich byn", an ordinal by the German rule). Luke's
// genealogy keeps the print's lines (GENEALOGY). The periods longer than a card leave passages that end after a virgule
// (CUT_LIMIT), and the passage after such a cut opens in lower case (START_LIMIT).

import { pinned } from "../../lib/sources/pin.mjs";
import { dtaTei, parseXml, sections, teiDocument } from "./_dta.mjs";
import { frakturI } from "./_fraktur-i.mjs";
import { fixTei, paragraphOf, sceneUnits, scenesOf } from "./mozart-auf-der-reise-nach-prag.mjs";

const ID = "septembertestament";
export const DIR_NAME = "luther_septembertestament_1522";
export const TEI_SHA256 = "ef416467bf255ecc98883aa22584c328ffe8a4a4a069a577dbeed006b6ee959b";

/** The TEI file, from the pinned ZIP (downloaded to .cache/dta/ the first time). */
export const loadTei = () => dtaTei("komplettGebrauchsliteratur", DIR_NAME);

/**
 * Fixes to the TEI file, [as the file has it, as read, how many times (1 if not given)], each read on the DTA's page
 * images (see the header): the DTA's garbled or lost lines and the words it keyed wrong, then the print's own erratum.
 */
export const FIXES = [
  // Luke 1:2 (p. [87]): the line "ſen ſind/ hab ichs auch fur gutt ange-" lost its first words.
  ["diener des woꝛtts gewe-<lb/>\nhab", "diener des woꝛtts gewe-<lb/>\nſen ſind/ hab"],
  // Luke 17:13 (p. [122]): "erhuben yhꝛe ſtymm/ vnnd ſpꝛachen/".
  ["erhuben yhꝛe ſt dich vnſer. ꝛachen/ Jheſu", "erhuben yhꝛe ſtymm/ vnnd ſpꝛachen/ Jheſu"],
  // Luke 24:32–33 (p. [136]): "als er vns die ſchꝛifft offnet? vnd ſie ſtunden …", the next two lines keyed twice.
  [
    "als er vns dievnd ſie ſtunden zu der<choice><orig> ſel</orig><reg>ſel-</reg></choice><lb/>\nbigen ſtunde auff/ kereten widder gen Jeruſalem/ vnnd funden die<lb/>\neylffe verſamlet/ vnnd die bey yhn waren/  ſie ſtunden zu der ſel<lb/>\nbigen ſtunde auff/ kereten widder gen Jeruſalem/ vnnd funden die<lb/>\neylffe verſamlet/ vnnd die bey yhn waren/ ",
    "als er vns die ſchꝛifft offnet? vnd ſie ſtunden zu der<choice><orig> ſel</orig><reg>ſel-</reg></choice><lb/>\nbigen ſtunde auff/ kereten widder gen Jeruſalem/ vnnd funden die<lb/>\neylffe verſamlet/ vnnd die bey yhn waren/ ",
  ],
  // Luke 24:35: the chapter's last words keyed again after its full stop.
  ["bꝛach.das bꝛod brach.", "bꝛach."],
  // Acts 6:10 (p. [182]): the print reads "der weyſzheyt" / "den vñ dem geyſt", and its errata "lies/ der weyſzheyt
  // vnd geyſt".
  ["der weyſzhey-<lb/>\nden vn\u0303 dem geyſt/", "der weyſzheyt<lb/>\nvnd geyſt/"],
  // Letters and words the DTA keyed wrong, as the page images read.
  ["Johannnes", "Johannes"], // Luke 1:60
  ["ſpꝛrach", "ſpꝛach"], // Luke 5:34
  ["vnnd gepot/", "vnnd gepott/"], // Luke 9:21
  ["Meyn haus it eyn", "Meyn haus iſt eyn"], // Luke 19:46
  ["diſer wel<lb/>", "diſer welt<lb/>"], // Luke 20:34
  ["grofſiſt", "groſſiſt", 2], // Luke 22:26–27
  ["thoꝛem", "thoꝛen"], // Luke 24:25
  ["ſprꝛang", "ſpꝛang"], // Acts 14:10
  ["groſſſe", "groſſe"], // Acts 15:12
  ["vnruge mach/", "vnruge mache/"], // Acts 15:19
  ["bſuder", "bꝛuder"], // Acts 23:6
  ["Chꝛiſto nicht/ den<lb/>", "Chꝛiſto nicht/ denn<lb/>"], // Romans 1:16
  ["fride von got vnſerm vater", "fride von got vnſerem vater"], // Romans 1:7, which de.wikisource reads so too
  ["ſyntemal dꝛynnen offin", "ſyntemal dꝛynne\u0303 offin"], // Romans 1:17 ("dꝛynnẽ"), a bar written out
  ["eebꝛrechen", "eebꝛechen"], // Romans 2:22
  ["drumb nich<lb/>", "drumb nicht<lb/>"], // 1 Corinthians 8:8
  ["woꝛd\u0303e", "woꝛde\u0303"], // 1 Corinthians 9:22 ("woꝛdẽ")
  ["ſoſnt", "ſonſt"], // 1 Corinthians 15:2
  ["das bild des hymliſchen", "das bild des hymeliſchen"], // 1 Corinthians 15:49
  ["ſreyt/", "ſtreyt/"], // 2 Corinthians 7:5
  ["fondern auch", "ſondern auch"], // 2 Corinthians 8:10
  ["Cꝛriſti", "Chꝛiſti"], // 1 Timothy 4:6
  ["ſolchem ernt", "ſolchem ernſt"], // the preface to 1 Thessalonians
  // A tilde keyed twice ("todtẽ", John 7:20; "kamẽ", Acts 12:10 and 21:8; "vñ", Acts 20:38).
  ["\u0303\u0303", "\u0303", 4],
  // Typography: the sign for -er over a d, keyed ď four times and d\u0315 everywhere else; AMEN set letter-spaced
  // (Ephesians 6:24).
  ["ď", "d\u0315", 4],
  ["A M E N.", "AMEN."],
];

/**
 * Words the print breaks at a line's end without a hyphen, which the DTA neither marks nor regularises, so that its
 * text reads them as two ("teſta" / "ments", "Got" / "tis", "wur" / "de"): [the page image, the end of the line, the
 * start of the next, how many times on that page (1 if not given)], each joined (readTestament sets the hyphen the
 * regularisation would). Found where de.wikisource's transcription has one word for the two, and where a line ends on a
 * piece that is no word with the rest of its word on the next, the word being found whole elsewhere in the text; a
 * break that may as well part two words is left as the DTA keys it where the print, within its lines, writes them apart
 * at least as often ("Eyn" / "mal", "den" / "ſelbigen", "zu" / "bꝛochen", "nach" / "gefolget", "Judiſcher" / "man").
 */
export const LINE_JOINS = [
  ["0009", "teſta", "ments"], ["0016", "heym", "lich"], ["0029", "hauſz", "vatter"], ["0034", "Dar", "umb"], ["0069", "hyn", "den"],
  ["0075", "hat", "te"], ["0078", "an", "gehoꝛet"], ["0084", "er", "wecken"], ["0132", "wer", "det"], ["0146", "glewbt", "ten"],
  ["0146", "zeug", "nis"], ["0150", "wer", "den"], ["0155", "wer", "den"], ["0155", "Gallile", "er"], ["0156", "ver", "kleger"],
  ["0158", "wir", "cken"], ["0166", "bereyt", "ten"], ["0168", "ver", "bꝛennet"], ["0170", "ſe", "het"], ["0172", "bege", "gen"],
  ["0173", "pꝛie", "ſter"], ["0174", "groſſe", "re"], ["0193", "hyn", "nab"], ["0203", "nenne", "ten"], ["0205", "auſz", "gangen"],
  ["0210", "Teppich", "macher"], ["0222", "er", "ſchynen"], ["0222", "zu", "uerantwoꝛten"], ["0224", "recht", "ſchaffne"],
  ["0236", "aufferſte", "hen"], ["0239", "ſit", "ten"], ["0239", "er", "loſe"], ["0243", "eyn", "feltigen"], ["0257", "dar", "geſtellet"],
  ["0267", "huren", "gelider"], ["0267", "an", "hangt"], ["0271", "ge", "halten"], ["0271", "Got", "tis"], ["0271", "ſchwa", "cher"],
  ["0271", "gemeyn", "ſchafft"], ["0271", "ab", "gottiſche"], ["0271", "gewyn", "ne"], ["0273", "hyr", "ynnen"], ["0277", "zey", "chen"],
  ["0277", "vnglewbi", "ge"], ["0277", "wur", "de", 2], ["0277", "vnter", "than"], ["0277", "hey", "men"], ["0277", "ge", "meyne"],
  ["0278", "tod", "ten"], ["0282", "auff", "tzurichten"], ["0285", "lobe", "bꝛieffe"], ["0285", "geſchꝛie", "ben"], ["0285", "tu", "gen"],
  ["0285", "verdam", "nis"], ["0285", "ver", "kleret"], ["0285", "frey", "dickeyt"], ["0285", "en", "de"], ["0287", "da", "heymen", 2],
  ["0294", "vier", "tzehen"], ["0436", "Elffen", "beyn"],
];

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The TEI file with each of LINE_JOINS' breaks hyphenated, on its page alone; throws unless each is found as often as it says. */
function joinLines(xml) {
  const pages = xml.split(/(?=<pb )/);
  for (const [page, before, after, times = 1] of LINE_JOINS) {
    const k = pages.findIndex((part) => part.startsWith(`<pb facs="#f${page}"`));
    const note = "(?:\\s*<note\\b[^>]*>[\\s\\S]*?</note>)*";
    const re = new RegExp(`(?<![\\p{L}\\p{M}])(${escape(before)})(${note}\\s*<lb/>\\s*${note})(?=${escape(after)}(?![\\p{L}\\p{M}]))`, "gu");
    const found = k < 0 ? 0 : (pages[k].match(re) ?? []).length;
    if (found !== times) throw new Error(`${ID}: "${before}" / "${after}" broken ${found} times on page ${page}, not ${times}`);
    pages[k] = pages[k].replace(re, "$1-$2");
  }
  return pages.join("");
}

/**
 * The words the DTA reads with ꝛv for the print's w, as its regularisation corrects them, but where that misspells
 * the word: the regularisation, and the word the reading gives (resolveChoices).
 */
const W_REGULARISED = { zwellft: "zwelfft", wentzigſt: "zwentzigſt", "woꝛt": "wort" };
/** Words the DTA marks as broken at a line's end, its regularisation without the hyphen (resolveChoices). */
const UNMARKED_BREAKS = ["ru", "ſchwa", "ſchul"];
/** How many regularisations resolveChoices finds of each kind (see the header), Luther's glosses' among them. */
export const CHOICES = { hyphen: 1874, unmarked: 3, doubled: 1, w: 39, orig: 23 };
/** How many decorated initials have capitals after them that readTestament sets small. */
export const INITIALS = 279;
/**
 * How many of them readTestament reads as the text's type spells their letter at a word's start: the U a V ("UNnd",
 * "UOn", "UBer": "Vnnd", "Von", "Vber"), and the I before a vowel a J ("IAcobus", "IVdas": "Jacobus", "Judas").
 */
export const RESPELLED = { V: 62, J: 2 };

/** The element's text: strings as they are, a choice by its correction, its reading, or else its regularisation. */
function textOf(node) {
  if (typeof node === "string") return node;
  if (node.name === "choice") {
    const pick = (name) => node.children.find((c) => typeof c !== "string" && c.name === name);
    const read = pick("corr") ?? pick("abbr") ?? pick("orig");
    const text = read ? textOf(read) : "";
    return text || (pick("reg") ? textOf(pick("reg")) : "");
  }
  return node.children.map(textOf).join("");
}

/** A copy of an element with `map` made on each of its strings, its subelements' too. */
const mapStrings = (node, map) => (typeof node === "string" ? map(node) : { ...node, children: node.children.map((c) => mapStrings(c, map)) });

/**
 * The tree with each <choice> of an <orig> and a <reg> resolved as the header says, counted in `counts`: the reading and
 * the hyphen of a line's break the print leaves unmarked; the reading with its ꝛv a w; else the reading.
 */
function resolveChoices(node, counts, kept) {
  if (typeof node === "string") return node;
  const children = [];
  for (const child of node.children) {
    if (typeof child === "string" || child.name !== "choice") {
      children.push(resolveChoices(child, counts, kept));
      continue;
    }
    const orig = child.children.find((c) => typeof c !== "string" && c.name === "orig");
    const reg = child.children.find((c) => typeof c !== "string" && c.name === "reg");
    if (!orig || !reg) {
      children.push(resolveChoices(child, counts, kept));
      continue;
    }
    const o = textOf(orig);
    const r = textOf(reg);
    const read = orig.children.map((c) => resolveChoices(c, counts, kept));
    if (r.trim() === `${o.trim()}-`) {
      counts.hyphen++;
      children.push(...read, "-");
    } else if (o === r && UNMARKED_BREAKS.includes(o)) {
      counts.unmarked++;
      children.push(...read, "-");
    } else if (o === "Chꝛiſ" && r === "Chꝛi-") {
      counts.doubled++;
      children.push(...reg.children);
    } else if (o.includes("ꝛv")) {
      counts.w++;
      const w = o.replaceAll("ꝛv", "w");
      const expected = r.replace(/-$/, "");
      if (w !== expected && W_REGULARISED[expected] !== w) throw new Error(`${ID}: "${o}" read as "${w}", regularised "${r}"`);
      children.push(...read.map((c) => mapStrings(c, (s) => s.replaceAll("ꝛv", "w"))), ...(r.endsWith("-") && !w.endsWith("-") ? ["-"] : []));
    } else {
      counts.orig++;
      kept.push(`${o} | ${r}`);
      children.push(...read);
    }
  }
  return { ...node, children };
}

/**
 * The TEI file as the work reads it: pinned, fixed (FIXES), the capitals after a decorated initial set small (a J an i,
 * a V a u) and the initial read as the text's type spells its letter at a word's start (a U a V, an I before a vowel a
 * J), and each regularisation resolved (resolveChoices); then read by teiDocument.
 */
export function readTestament(xml) {
  pinned(xml, TEI_SHA256, ID);
  let initials = 0;
  const respelled = { V: 0, J: 0 };
  const fixed = joinLines(fixTei(xml, FIXES, ID)).replace(
    /(<hi rendition="#in">)(\p{Lu})(<\/hi>(?:<\/supplied>)?(?:<hi rendition="[^"]*">)?)(\p{Lu}+)(?!\p{Lu})/gu,
    (_, open, initial, between, caps) => {
      initials++;
      const rest = caps.replace(/J/g, "i").replace(/V/g, "u").toLowerCase();
      const letter = initial === "U" ? "V" : initial === "I" && /^[aeiou]/.test(rest) ? "J" : initial;
      if (letter !== initial) respelled[letter]++;
      return open + letter + between + rest;
    },
  );
  if (initials !== INITIALS) throw new Error(`${ID}: ${initials} initials with capitals after them, not ${INITIALS}`);
  if (Object.entries(RESPELLED).some(([letter, n]) => respelled[letter] !== n)) throw new Error(`${ID}: initials respelled ${JSON.stringify(respelled)}, not ${JSON.stringify(RESPELLED)}`);
  const counts = { hyphen: 0, unmarked: 0, doubled: 0, w: 0, orig: 0 };
  const kept = [];
  const tree = resolveChoices(parseXml(fixed), counts, kept);
  if (Object.entries(CHOICES).some(([kind, n]) => counts[kind] !== n)) throw new Error(`${ID}: regularisations ${JSON.stringify(counts)}, not ${JSON.stringify(CHOICES)}; read as printed: ${kept.join("; ")}`);
  const doc = teiDocument(tree, { lineBreaks: "space", milestones: "drop" });
  if (doc.stats.strayHyphens) throw new Error(`${ID}: ${doc.stats.strayHyphens} words broken across two blocks`);
  // The one gap is the print's list of errata, which the DTA leaves out (and the work applies instead).
  if (doc.stats.gaps !== 1) throw new Error(`${ID}: ${doc.stats.gaps} gaps in the transcription, not 1`);
  return doc;
}

/** The book titles, as the print's list of them ("Die Bucher des newen teſtaments", leaf [8]) names them, ſ as s. */
export const BOOKS = [
  "Euangelion Sanct Matthes",
  "Euangelion Sanct Marcus",
  "Euangelion Sanct Lucas",
  "Euangelion Sanct Johannis",
  "Der Apostel geschicht beschꝛieben von Sanct Lucas",
  "Epistel Sanct Paulus zu den Romern",
  "Die erste Epistel Sanct Paulus zu den Coꝛinthern",
  "Die ander Epistel Sanct Paulus zu den Coꝛinthern",
  "Epistel Sanct Paulus zu den Galatern",
  "Epistel Sanct Paulus zu den Ephesern",
  "Epistel Sanct Paulus zu den Philippern",
  "Epistel Sanct Paulus zu den Colossern",
  "Die erste Epistel Sanct Paulus zu den Thessalonicern",
  "Die ander Epistel Sanct Paulus zu den Thessalonicern",
  "Die erst Epistel Sanct Paulus an Timotheon",
  "Die ander Epistel Sanct Paulus an Timotheon",
  "Epistel Sanct Paulus an Titon",
  "Epistel Sanct Paulus an Philemon",
  "Die erst Epistel Sanct Peters",
  "Die ander Epistel Sanct Peters",
  "Die erste Epistel Sanct Johannis",
  "Die ander Epistel Sanct Johannis",
  "Die dꝛit Epistel Sanct Johannis",
  "Die Epistel zu den Ebꝛeern",
  "Die Epistel Jacobus",
  "Die Epistel Judas",
  "Die offinbarung Johannis",
];
/** The headings the print sets over the books, as read (checked, so that each book is the one its title names). */
export const HEADINGS = [
  "Euangelion Sanct Matthes", "Sanct Marcus", "Euangelion Sanct Lucas", "Sanct Johannes",
  "Das ander teyll des Euangelii Sanct Lucas von der Apostel geschicht", "Die Epistel sanct Pauli zu den Romern",
  "Die Erst Epistel Pauli Zu den Coꝛinthern", "Die Ander Epistel Pauli Zu den Coꝛinthern", "Die Epistel S. Pauli Zu den Galatern",
  "Die Epistel S. Pauli Zu den Ephesern", "Die Epistel sanct Pauli Zu den Philippern", "Die Epistel S. Pauli Zu den Colossern",
  "Die Erst Epistel sanct Pauli zu den Thessalonichern", "Die Ander Epistel sanct Pauli zu den Thessalonichern",
  "Die Erst Epistel sanct Pauli An Timotheon", "Die Ander Epistel sanct Pauli An Timotheon", "Die Epistel sanct Pauli An Titon",
  "Die Epistel sanct Pauli An Philemon", "Die Erst Epistel sanct Peters", "Die Ander Epistel sanct Peters",
  "Die erst Epistel Sanct Johannis", "Die Ander Epistel sanct Johannis", "Die Dritte Epistel Sanct Johannis",
  "Die Epistel an die Ebꝛeer", "Die Epistel Sanct Jacobi", "Die Epistel Sanct Judas", "Die offinbarung Sancti Johannis des theologen",
];
/** Each book's chapters. */
export const CHAPTERS = [28, 16, 24, 21, 28, 16, 16, 13, 6, 6, 4, 4, 5, 3, 6, 4, 3, 1, 5, 3, 5, 1, 1, 13, 5, 1, 22];
/** The books Luther sets a preface before, by their index in BOOKS (the preface to John's three epistles before the first, to James and Jude before James). */
export const PREFACED = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 23, 24, 26];
/** The preface's book, which opens the work. */
export const PREFACE = "Voꝛrhede";
/** The label of Luke's first chapter, which the print sets without its heading (see the header). */
const LUKE_FIRST = "Das erst Capitel";
/** The lines the print sets after a gospel, after Acts and after the Revelation, which are left out (see the header). */
const END_LINE = /^(?:Das (?:ist das )?ende des|Ende des|End des|Finis\.$|Ende\.$)/;
export const END_LINES = 6;

/** A heading as a label or title: as read (frakturI), its blanks single, without its final full stop. */
const label = (heading) => frakturI(heading).replace(/\s+/g, " ").trim().replace(/\.$/, "");
/** The work's own spelling fixes on a text as read: the I the DTA keys as J (frakturI). */
const read = (text) => frakturI(text);

/**
 * Luke's genealogy (3:23–38), which the print sets a line to each forebear ("der war eyn ſon Matat."), with a small
 * letter after each full stop: read as running prose it would be one sentence of 2,500 characters with no clause end
 * to cut at, so its lines are kept as the print sets them, the opening sentence one line, each forebear one after it.
 */
export const GENEALOGY = { opens: "Vnd Ihesus war/ bey dꝛeyssig iaren/", lines: 75 };
function genealogy(paragraphs) {
  let found = 0;
  const out = paragraphs.map((paragraph) => {
    if (typeof paragraph === "symbol" || !paragraph.text.startsWith(GENEALOGY.opens)) return paragraph;
    found++;
    const lines = paragraph.text.split(/ (?=der w[ae]r (?:eyn son|Gottis))/);
    if (lines.length !== GENEALOGY.lines) throw new Error(`${ID}: Luke's genealogy in ${lines.length} lines, not ${GENEALOGY.lines}`);
    return { kind: "verse", text: lines.join("\n") };
  });
  if (found !== 1) throw new Error(`${ID}: ${found} paragraphs open Luke's genealogy`);
  return out;
}

/** The blocks of a division and its subdivisions, in reading order. */
const blocksOf = (div) => sections(div).flatMap((run) => run.blocks);

/**
 * The work as sections [{ book, label, paragraphs }] in reading order (see the header): the preface's two parts, then
 * each book's preface, if it has one, and its chapters, the subscription after an epistle a closing line of its last
 * chapter.
 */
export function testament(xml) {
  const doc = readTestament(xml);
  const out = [];
  const what = (section) => `${ID}: ${section}`;
  const paragraphs = (blocks, where) => blocks.map((block) => paragraphOf(block, read, what(where)));
  // The front: the title page (left out by the reader), the preface's two parts and the list of the books.
  let contents = null;
  for (const item of doc.front.items) {
    if (item.kind !== "div") throw new Error(`${ID}: text before the preface: "${item.text?.slice(0, 60)}"`);
    if (item.div.type === "contents") contents = item.div;
    else out.push({ book: PREFACE, label: label(item.div.heads.join(" ")), paragraphs: paragraphs(blocksOf(item.div), "front") });
  }
  const titles = blocksOf(contents).filter((block) => block.tag === "item").map((block) => label(block.text).replace(/^\d+ /, ""));
  if (JSON.stringify(titles) !== JSON.stringify(BOOKS)) throw new Error(`${ID}: the list of the books reads ${JSON.stringify(titles)}`);
  if (out.length !== 2 || out[0].label !== PREFACE) throw new Error(`${ID}: the preface's parts are ${out.map((s) => s.label).join(" / ")}`);
  // The body: the books, each preface before the book it opens.
  let preface = null;
  let b = 0;
  let ends = 0;
  for (const item of doc.body.items) {
    if (item.kind !== "div") throw new Error(`${ID}: text between the books: "${item.text?.slice(0, 60)}"`);
    const heading = label(item.div.heads.join(" "));
    if (/^Vo[ꝛr]r?h?ede /.test(heading)) {
      if (preface) throw new Error(`${ID}: two prefaces in a row: "${heading}"`);
      preface = { label: heading, paragraphs: paragraphs(blocksOf(item.div), heading) };
      continue;
    }
    const book = BOOKS[b];
    if (heading !== HEADINGS[b]) throw new Error(`${ID}: book ${b + 1} is headed "${heading}", not "${HEADINGS[b]}"`);
    if (PREFACED.includes(b) !== Boolean(preface)) throw new Error(`${ID}: "${book}" ${preface ? "has" : "lacks"} a preface`);
    if (preface) out.push({ book, ...preface });
    preface = null;
    const chapters = [];
    for (const part of item.div.items) {
      if (part.kind === "div") {
        const own = part.div.heads.length ? label(part.div.heads.join(" ")) : CHAPTERS[b] === 1 ? book : b === 2 && !chapters.length ? LUKE_FIRST : null;
        if (!own) throw new Error(`${ID}: a chapter of "${book}" without a heading`);
        if (chapters.some((c) => c.label === own)) throw new Error(`${ID}: "${book}" has "${own}" twice`);
        chapters.push({ book, label: own, paragraphs: paragraphs(blocksOf(part.div), `${book}, ${own}`) });
        continue;
      }
      // After the last chapter: the line that ends a book, left out, or the subscription, closing lines of the last
      // chapter, each of its sentences a line, as the print sets them ("Zu den Romern." / "Geſand von Coꝛintho …"), so
      // that no passage ends inside it and it stays with the epistle's last words.
      if (!part.within?.includes("closer") || !chapters.length) throw new Error(`${ID}: text outside the chapters of "${book}": "${part.text?.slice(0, 60)}"`);
      if (END_LINE.test(part.text)) ends++;
      else chapters.at(-1).paragraphs.push(...paragraphs([{ ...part, text: part.text.replace(/(?<=\.) (?=\p{Lu})/gu, "\n") }], book));
    }
    if (chapters.length !== CHAPTERS[b]) throw new Error(`${ID}: "${book}" has ${chapters.length} chapters, not ${CHAPTERS[b]}`);
    if (b === 2) chapters[2].paragraphs = genealogy(chapters[2].paragraphs);
    out.push(...chapters);
    b++;
  }
  if (b !== BOOKS.length || preface) throw new Error(`${ID}: ${b} books${preface ? " and a preface after them" : ""}`);
  if (ends !== END_LINES) throw new Error(`${ID}: ${ends} lines that end a book, not ${END_LINES}`);
  return out;
}

/**
 * U+E061 (private use), for a comma while the text is grouped, and the comma for the print's virgule (/), which parts
 * the clauses of its periods as a comma does now, so that groupCut may cut a period longer than a card after one, where
 * no ; or : will do. U+E062 (private use), for an opening bracket the print never closes in its paragraph, which groupCut
 * would read as a parenthesis running to the paragraph's end, where it cuts nothing. Both are set back after grouping
 * (the text has neither of its own).
 */
const COMMA = "\uE061";
const OPEN = "\uE062";
const virgules = (text) => {
  if (text.includes(COMMA) || text.includes(OPEN)) throw new Error(`${ID}: a text with U+E061 or U+E062: "${text.slice(0, 60)}"`);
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
    .replaceAll("/", ",");
};
const slashes = (text) => text.replaceAll(",", "/").replaceAll(COMMA, ",").replaceAll(OPEN, "(");

/**
 * The share of passages that may end inside a sentence (check-book's --cut-limit, the corpus tests' limit for this
 * work): the print's periods run to 1,200 characters with only virgules between their clauses, and 207 are longer than
 * a card, so 246 passages end after a virgule where groupCut cuts one, and 14 where a paragraph or a subscription ends
 * without a stop in the print (Luke 1:4, "der woꝛt/ wilcher du vnterrichtet biſt"): 260 of 3,223 passages as cut, 8.07%.
 */
export const CUT_LIMIT = 0.085;
/**
 * The share of passages that may open in lower case (the corpus tests' limit for this work): a passage after a cut at a
 * virgule opens on the next clause as the print writes it, mostly in lower case ("vnd …"), and three in Luke's
 * genealogy open on its lines ("der war eyn ſon Johanna."): 122 of 3,223 (3.79%).
 */
export const START_LIMIT = 0.04;

/**
 * The books' names shortened before the figure of a chapter, in the prefaces and Luther's references in the text ("Ro.
 * 4.", "Geñ. 15.", "Act. 2."): as German reads a full stop before a figure, each would end a sentence and part the
 * reference (`abbreviations`, scripts/lib/chunker.mjs).
 */
export const ABBREVIATIONS = new Set(["ro", "geñ", "johan", "gal", "gala", "act", "psal", "coꝛ", "coꝛi", "cap"]);

export default {
  id: ID,
  title: "Das Newe Testament Deutzsch (Septembertestament)",
  englishTitle: "Luther's September Testament",
  language: "de",
  author: "Martin Luther",
  category: "series-canons",
  yearLabel: "1522",
  description: "Vom Matthäusevangelium bis zur Offenbarung die 27 Bücher des Neuen Testaments in Luthers erster Übersetzung aus dem Griechischen, auf der Wartburg entstanden und im September 1522 in Wittenberg gedruckt, mit seinen Vorreden.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DIR_NAME}` },
  books: [
    {
      title: "Das Newe Testament Deutzsch",
      load: () => loadTei(),
      units: (xml, helpers) => {
        const units = testament(xml).flatMap(({ book, label: section, paragraphs }) =>
          sceneUnits(scenesOf(paragraphs, `${ID}: ${book}, ${section}`), helpers, { what: `${ID}: ${book}, ${section}`, quoteStyle: "low", prepare: virgules, restore: slashes, sentences: { abbreviations: ABBREVIATIONS } })
            .map((unit) => ({ book, section, ...unit })),
        );
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
