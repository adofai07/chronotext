// Siebenkäs, Jean Paul (Johann Paul Friedrich Richter, 1763–1825): "Blumen-, Frucht- und Dornenstücke oder Ehestand, Tod
// und Hochzeit des Armenadvokaten F. St. Siebenkäs im Reichsmarktflecken Kuhschnappel", first printed in three volumes
// (Berlin: Matzdorff, 1796–1797), in the text of the second edition, which Jean Paul revised throughout and enlarged
// (Berlin: Reimer, 1818, four "Bändchen"), the last he saw through the press.
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed text "Blumen-, Frucht- und Dornenstücke"
// (textgrid:qmrw.0, in the edition textgrid:qmrz.0), fetched once from TextGrid's public tgcrud endpoint and pinned by
// SHA-256 (scripts/works/de/_textgrid.mjs). Its header names the printing it was keyed from, Jean Paul, Werke, edited
// by Norbert Miller and Gustav Lohmann, Band 1–6, München: Hanser, 1959–1963, an edition of the author's text
// published before 2002, which the German works may take (editionCheck); its markup is CC BY 3.0 DE, credited
// (`credit`), the text itself in the public domain. Edition: neither the Deutsches Textarchiv nor Gutenberg nor
// de.wikisource has the novel, and its old printings are in Fraktur, so the modern printing is the source. Miller's
// edition prints the 1818 text with its "Vorrede zur zweiten Auflage" in the spelling of its day ("tat", "Teil",
// "Rat"), keeping Jean Paul's forms ("Dinte", "funfzehn", "hienieden", "gestorbnen", "Lebenflüßchen") and, but for a
// comma here and there, his punctuation; it spells out the print's figures ("zum zweitenmal", "mit zwei Händen"),
// writes out its "H." as "Hr." and "Hrn.", and in places reads otherwise than the 1818 print ("Am 12ten April", where
// the print has "Am ersten April"). All that is the edition's, and stays.
//
// Measurement: ten passages drawn at random (about 1,100 words) were read against the page images of the 1818 print
// (the Bayerische Staatsbibliothek's copy, digitale-sammlungen.de bsb11722186 to bsb11722189), found through the
// library's OCR of those pages, which served only to locate them. Leaving aside what is the edition's (above), they
// showed one slip of the keyed text, "vor einem unangebotene Kusse" for "unangebotenen", about one in a thousand
// words. The keyed text was also searched for its own kinds of slip, each place found looked up in the 1818 print and
// put right (ERRATA), in the edition's spelling: a word broken by a space ("abfoder te") or keyed as no word at all, a
// space in the wrong place ("zum Hassendes Nächsten"), a full stop left out before the capital of the next sentence
// ("glänzen sieht Die größten Heldentaten"), a capital for a small letter ("als Über ihn"), the dash keyed as a hyphen
// run into the word before it ("Kopf- schlug die Werke", eleven times, where the 1818 print sets its long dash), and a
// space after a compound's hyphen ("Licht- Schneuzen", six times). None needs a caution.
//
// Cleaning (keyedTypography): the straight apostrophe as the curved one (’), as the German works set it; the en dash
// the keying sets for the hyphen of a word whose second half follows after "und" or "oder" ("Lese– und", "Senf– und")
// as the hyphen the edition sets elsewhere ("Weiber- und Kinderbevölkerung"); and the spacing a footnote's anchor
// left behind when it was taken out: a space before a comma, semicolon or colon goes, and a dash run into the word
// before it ("ist– ja") gets its space. The edition's dash (–), which the 1818 print sets as a long one, is set as the
// long dash (—) the German works use for a dash, after which a sentence may end; its guillemets (»…«, ›…‹) and dots
// stay, as printed.
//
// Left out: the title and the author's name over the novel, the half-title before the first chapter ("Ehestand, Tod
// und Hochzeit des Armenadvokaten F. St. Siebenkäs im Reichsmarktflecken Kuhschnappel. Ein treues Dornenstück"), the
// edition's page numbers, Directmedia's line on the first printing ("Erstdruck: Berlin 1796/97"), and Jean Paul's 181
// footnotes, as every footnote goes (the README's "Only the work itself"). The prefaces of both editions, the
// "Vorrede vom Verfasser des Hesperus", the two Blumenstücke, the Fruchtstück, the "Intelligenzblatt" and the end of
// the frame story ("Ende der Vorrede und des ersten Bändchens") are Jean Paul's, and stay.
//
// Books and sections: the four Bändchen of the 1818 edition, as the keyed text divides them, are the four books; each
// chapter and piece is a section, labelled with its heading as the edition prints it ("Erstes Kapitel", "Fortsetzung
// und Beendigung des sechsten Kapitels", "Funfzehntes Kapitel", "Erstes Blumenstück"). Natalie's letter in the 23rd
// chapter, which the keyed text heads with its salutation ("Teurer Leibgeber!"), belongs to that chapter, the
// salutation a line of its own. The summary under a chapter's heading ("Hochzeittag nach dem Respittage – die beiden
// Ebenbilder – …") and a piece's title under its heading ("Rede des toten Christus vom Weltgebäude herab, daß kein
// Gott sei") open the section, each line on a line of its own, and so are the signatures and datelines of the
// prefaces and letters, the items of the two lists in chapters 1 and 3, the prescription in chapter 20 (verse, each
// line a line) and the signature of Natalie's letter. The blank lines the edition leaves inside a chapter are scene
// breaks where the narrative goes on after them (SCENE_BREAKS), as are the asterisk after Natalie's letter and the
// seven centred asterisks the edition sets as a paragraph of their own between a letter, a preface or another piece
// and the narrative that takes up after it (STARS), which go: the passage after one opens after a hard break
// (`breakBefore`), which no merge crosses; the other blank lines set a quoted letter or document apart, which needs no
// break.
//
// Passages: grouped by keyedUnits, which works as guillemetUnits does (der-untertan.mjs: groupBlocks, which cuts a
// sentence longer than a card at its clauses, after a comma where no ; or : will do, joins a fragment too short for a
// passage to a neighbour, closes and reopens a quotation a passage cuts, a ›…‹ inside one too, and reads every passage
// back against the text, so that nothing is left out), with the abbreviations the text uses after which no sentence
// ends (ABBREVIATIONS). Two things are its own. A speech that runs on over paragraphs without opening each with », as
// Adam's sermon in the 23rd chapter does, is closed at the end of a passage and opened again at the start of the next
// (carriedSpeech), so that every passage pairs its marks. And a dash inside a period may end a clause for grouping, as
// flegeljahre.mjs lets it (`pauses`): Jean Paul's periods run to a page with no ; or : in them, and grouping can then
// cut them at a dash before it has to at a comma. The passages that still end inside a sentence are allowed for
// (CUT_LIMIT).
//
// The reader of these keyed texts (prepareKeyed, keyedDocument, keyedTypography, keyedUnits) is shared with
// der-arme-spielmann and die-aufzeichnungen-des-malte-laurids-brigge.

import { BREAK, errataFor, fixTei, scenesOf } from "./die-elixiere-des-teufels.mjs";
import { sections } from "./_dta.mjs";
import { editionCheck, textgridData, textgridDocument } from "./_textgrid.mjs";
import { quotesUnpaired } from "../../lib/corpus-rules.mjs";
import { groupBlocks } from "../../lib/sources/prose-verse.mjs";
import { withAbbreviations } from "./der-untertan.mjs";

// ── Shared: Directmedia's keyed texts of modern printings in the TextGrid Repository ────────────────────────────

/** U+2042 ASTERISM: the paragraph that stands, while a text is read, for a blank line the edition leaves between two. */
export const BLANK = "\u2042";

/**
 * A keyed text's TEI made ready for reading: its `fixes` made (fixTei), the summary Directmedia marks between two
 * milestones under a heading ("head_start", "head_end") put in an <argument>, which teiDocument (scripts/works/de/
 * _dta.mjs) reports as the container of its paragraphs (`within`), and each blank line the edition leaves between two
 * paragraphs (an <lb/> there) a paragraph of its own holding BLANK.
 */
export function prepareKeyed(tei, { what, fixes = [] }) {
  return fixTei(tei, fixes, what)
    .replace(/<milestone unit="head_start"\/>/g, "<argument>")
    .replace(/<milestone unit="head_end"\/>/g, "</argument>")
    .replace(/<\/p>(\s*)<lb\b[^>]*\/>(?=\s*<p\b)/g, `</p>$1<p>${BLANK}</p>`);
}

/**
 * The keyed text read (textgridDocument, after prepareKeyed), throwing unless its header names a printing of `year`
 * that may be the source (editionCheck).
 */
export function keyedDocument(tei, { what, year, fixes = [] }) {
  const doc = textgridDocument(prepareKeyed(tei, { what, fixes }));
  const check = editionCheck(doc.edition);
  if (!check.passes || doc.edition.year !== year) throw new Error(`${what}: the keyed text's printing is ${JSON.stringify(doc.edition)}`);
  return doc;
}

/**
 * The keyed text's typography as these works set it (see the header), each change counted in `counts`: the straight
 * apostrophe as the curved one; an en dash keyed for the hyphen of a word whose second half follows after und, oder,
 * bis … as the hyphen; a space before a comma, semicolon or colon, which a footnote's anchor left behind, gone; and a
 * dash run into the word before it, where an anchor stood, given its space.
 */
export function keyedTypography(text, counts) {
  const count = (key) => () => {
    counts[key] = (counts[key] ?? 0) + 1;
  };
  const apostrophes = count("apostrophes");
  const hyphens = count("hyphens");
  const spaces = count("spaces");
  const dashes = count("dashes");
  const long = count("long");
  return text
    .replace(/'/g, () => (apostrophes(), "’"))
    .replace(/(?<=\p{L})–(?= (?:und|oder|bis|noch|als|wie|zu)\s)/gu, () => (hyphens(), "-"))
    .replace(/(?<=\p{L})–(?= )/gu, () => (dashes(), " –"))
    .replace(/(?<=[\p{L}\p{N}.!?»«‹›)]) (?=[,;:](?:\s|$))/gu, () => (spaces(), ""))
    .replace(/(?<!\d)–(?!\d)/g, () => (long(), "—"));
}

/** Throws unless each typographic change was made as often as `expected` says ({ apostrophes, hyphens, … }). */
export function checkCounts(counts, expected, what) {
  for (const key of new Set([...Object.keys(counts), ...Object.keys(expected)])) {
    if ((counts[key] ?? 0) !== (expected[key] ?? 0)) throw new Error(`${what}: typography "${key}" made ${counts[key] ?? 0} times, not ${expected[key] ?? 0}`);
  }
}

/** A block's text, whitespace collapsed. */
const textOf = (block) => (block.text ?? "").replace(/\s+/g, " ").trim();

/**
 * U+2015 HORIZONTAL BAR, for a dash inside a sentence while the text is grouped, as flegeljahre.mjs does for Jean
 * Paul's dashes: he sets one for a pause as often as a comma, and runs clause after clause between dashes, seldom two
 * that set an aside apart, as groupCut reads a German dash inside a sentence; so where a period longer than a card
 * holds them, it may be cut after one, as after a comma (CLAUSE: the dash followed by U+2063 INVISIBLE SEPARATOR and a
 * comma, which groupCut cuts after, where a space follows the dash). A dash that opens a sentence (after a stop, or at
 * a paragraph's start) stays, as the sentence rules read it. Both are set back to the dash after grouping.
 */
const PAUSE = "\u2015";
const CLAUSE = "\u2015\u2063,";
const pauses = (text, what) => {
  if (/[\u2015\u2063]/.test(text)) throw new Error(`${what}: a text with U+2015 or U+2063: "${text.slice(0, 60)}"`);
  return text.replace(/—( ?)/g, (dash, space, i) => (i === 0 || /[.!?…»«›‹][\s]*$/.test(text.slice(Math.max(0, i - 4), i)) ? dash : space ? `${CLAUSE}${space}` : PAUSE));
};
const dashesBack = (text) => text.replaceAll(CLAUSE, "—").replaceAll(PAUSE, "—");

/**
 * The marks a single quotation inside a »…« quotation is set in (›…‹) while a scene is grouped: the white corner marks
 * 『』, an inner style groupBlocks closes and reopens where a passage cuts one (no German text has them), as
 * guillemetUnits (der-untertan.mjs) sets them.
 */
const SINGLE = { "›": "『", "‹": "』" };
const SINGLE_BACK = { "『": "›", "』": "‹" };

/**
 * A unit that ends inside a speech carried on over paragraphs that set no mark of their own (Adam's wedding sermon in
 * Siebenkäs, opened in one paragraph and closed in another after several): groupProse reads each paragraph as opening
 * outside any quotation, so a passage that runs on from such a paragraph into the one that closes the speech gets the
 * closing mark at its end and none at its start. The mark grouping would have opened it with is set (`opens`), as it is
 * for a passage that starts inside the closing paragraph; and a passage left open is closed (`closes`).
 */
function carriedSpeech(unit) {
  let depth = 0;
  let low = 0;
  for (const mark of unit.text.match(/[»«]/g) ?? []) {
    depth += mark === "»" ? 1 : -1;
    low = Math.min(low, depth);
  }
  let out = unit;
  if (low < 0 && unit.opens === undefined) out = { ...out, text: `»${out.text}`, opens: "»" };
  if (depth - low > 0 && unit.closes === undefined) out = { ...out, text: `${out.text}«`, closes: "«" };
  return out;
}

/**
 * Sections [{ label, scenes }] as units { section, text, joinBefore?, opens?, closes?, breakBefore? }, grouped as
 * guillemetUnits (der-untertan.mjs) groups them: each scene apart with groupBlocks, which cuts a sentence longer than a
 * card at its clauses (after a comma where no ; or : will do), joins a fragment too short for a passage to a
 * neighbour, closes and reopens a quotation a passage cuts (a ›…‹ inside one too), reads every passage back against
 * the text and throws if anything would be left out; the first unit of each scene after the first opens after a hard
 * break (`breakBefore`). The work's abbreviations join the sentence rules (withAbbreviations); a speech carried on over
 * unmarked paragraphs is opened where a passage starts inside it (carriedSpeech); with `pauses`, a long period may be
 * cut after a dash inside it (see PAUSE). Every passage keeps its guillemets paired, the single ones too.
 */
export function keyedUnits(sectionList, helpers, { what, abbreviations = new Set(), pauses: withPauses = false }) {
  const bound = withAbbreviations(helpers, abbreviations);
  const prepare = withPauses ? (text) => pauses(text, what) : (text) => text;
  const restore = withPauses ? dashesBack : (text) => text;
  return sectionList.flatMap(({ label, scenes }) =>
    scenes.flatMap((scene, k) => {
      const where = `${what}: ${label}`;
      const blocks = scene.map((block) => {
        if (/[『』„“”]/.test(block.text)) throw new Error(`${where}: a text with 『 』 „ “ or ”: "${block.text.slice(0, 60)}"`);
        return { ...block, text: prepare(block.text).replace(/[›‹]/g, (mark) => SINGLE[mark]) };
      });
      const back = (text) => restore(text.replace(/[『』]/g, (mark) => SINGLE_BACK[mark]));
      const units = groupBlocks(blocks, bound, { what: where, quoteStyle: "reversed", inner: ["whiteCorner"], commas: true, fragments: "before" });
      return units.map((grouped, i) => {
        const unit = carriedSpeech(grouped);
        const text = back(unit.text);
        if (quotesUnpaired(text, "de") || (text.match(/›/g) ?? []).length !== (text.match(/‹/g) ?? []).length) {
          throw new Error(`${where}: a passage with its quotation marks unpaired: "${text.slice(0, 80)}"`);
        }
        return {
          section: label,
          ...unit,
          text,
          ...(unit.opens !== undefined ? { opens: back(unit.opens) } : {}),
          ...(unit.closes !== undefined ? { closes: back(unit.closes) } : {}),
          ...(k > 0 && i === 0 ? { breakBefore: true } : {}),
        };
      });
    }),
  );
}

// ── Siebenkäs ────────────────────────────────────────────────────────────────────────────────────────────────────

const ID = "siebenkaes";

/** The keyed text in the TextGrid Repository, and the SHA-256 of its TEI as served. */
export const TEXTGRID = { uri: "textgrid:qmrw.0", sha256: "587ad701162418482a1d3284d39cb4997c36ddd8b0a20c5160675d908bc3b945" };

/** The four Bändchen of 1818 and the sections each holds, by their headings as the edition prints them. */
export const BOOKS = [
  { title: "Erstes Bändchen", sections: ["Vorrede zur zweiten Auflage", "Vorrede", "Erstes Kapitel", "Zweites Kapitel", "Drittes Kapitel", "Viertes Kapitel", "Ende der Vorrede und des ersten Bändchens"] },
  {
    title: "Zweites Bändchen",
    sections: ["Vorrede zum zweiten, dritten und vierten Bändchen", "Vorrede vom Verfasser des Hesperus", "Fünftes Kapitel", "Sechstes Kapitel", "Fortsetzung und Beendigung des sechsten Kapitels", "Siebentes Kapitel", "Achtes Kapitel", "Erstes Blumenstück", "Zweites Blumenstück"],
  },
  { title: "Drittes Bändchen", sections: ["Neuntes Kapitel", "Zehntes Kapitel", "Elftes Kapitel", "Zwölftes Kapitel", "Dreizehntes Kapitel", "Vierzehntes Kapitel", "Erstes Fruchtstück"] },
  {
    title: "Viertes Bändchen",
    sections: [
      "Intelligenzblatt der Blumenstücke",
      "Funfzehntes Kapitel",
      "Sechzehntes Kapitel",
      "Siebenzehntes Kapitel",
      "Achtzehntes Kapitel",
      "Neunzehntes Kapitel",
      "Zwanzigstes Kapitel",
      "Einundzwanzigstes Kapitel",
      "Zweiundzwanzigstes Kapitel",
      "Dreiundzwanzigstes Kapitel",
      "Vierundzwanzigstes Kapitel",
      "Fünfundzwanzigstes und letztes Kapitel",
    ],
  },
];

/** The half-title before the first chapter (see the header), left out with the line under it. */
export const HALF_TITLE = "Ehestand, Tod und Hochzeit des Armenadvokaten F. St. Siebenkäs im Reichsmarktflecken Kuhschnappel";
/** The salutation the keyed text heads Natalie's letter with, a line of the 23rd chapter. */
export const LETTER = "Teurer Leibgeber!";

/** The paragraphs set on a line of their own, as the edition sets them: datelines and the like (see the header). */
export const LINES = ["Baireuth, im Sept. 1817.", "Hof, den 7. Nov. 1795", "Flachsenfingen, den 1ten April 1795", "Hof im Voigtland, den 5. Jul. 1796.", "Baireuth, den 7ten März 1818.", "I. Pars"];

/**
 * The heading the edition sets inside a sentence of Adam's wedding sermon ("… zur" / "II. Pars" / "zu schreiten …"),
 * read inline with the two paragraphs it parts, so that the sentence stays one: [the end of the paragraph before, the
 * heading, the opening of the paragraph after].
 */
export const JOINS = [["andächtigste Zuhörerin, zur", "II. Pars", "zu schreiten und miteinander"]];

/** The opening words of the paragraphs after a blank line that parts two scenes (see the header). */
export const SCENE_BREAKS = ["Es hatte nämlich ein oder der andere böse Geist", "Armut ist die einzige Last, die schwerer wird", "Glücklicher Firmian, ungeachtet deiner Bedrängnisse!", "Er stellte sich an das offne Grab und hielt diese Rede"];

/** The paragraph of a centred asterisk, which the edition sets between a piece and the narrative after it. */
export const STAR = "*";
/** How many paragraphs of an asterisk the keyed text has: each a scene break (see the header). */
export const STARS = 7;

/** Fixes made in the TEI before it is read, [as served, as read]: the full stop of chapter 8 keyed as a paragraph. */
export const FIXES = [['von freudigen oder von trüben</p>\n                                 <p xml:id="tg175.2.32">. </p>', "von freudigen oder von trüben.</p>"]];

/** Errata, [as keyed, as the edition reads, how many times (1 if not given)]: the keyed text's slips (see the header). */
export const ERRATA = [
  // A letter left out, found by the measurement (Drittes Bändchen, p. 72 of the 1818 print).
  ["vor einem unangebotene Kusse", "vor einem unangebotenen Kusse"],
  // Words broken by a space.
  ["abfoder te?", "abfoderte?"],
  ["auf eine wahr scheinlich von Schloßen", "auf eine wahrscheinlich von Schloßen"],
  ["für eingan zes Land", "für ein ganzes Land"],
  ["ihre Blumen-Sä merei", "ihre Blumen-Sämerei"],
  ["Seelen-Unsterblich keit verleiht", "Seelen-Unsterblichkeit verleiht"],
  // The hyphen before the second half of a word whose first half the sentence has already given ("Landesvätern und
  // -müttern"), keyed as a spaced dash.
  ["Landesvätern und – müttern", "Landesvätern und -müttern"],
  ["Kaffeetrommel und – mühle", "Kaffeetrommel und -mühle"],
  ["Kontrabaßtaste oder – stufe", "Kontrabaßtaste oder -stufe"],
  ["Geisterseher und – seherinnen", "Geisterseher und -seherinnen"],
  // A space in the wrong place.
  ["als zum Hassendes Nächsten", "als zum Hassen des Nächsten"], // Erstes Bändchen, p. 216
  // A full stop left out before the next sentence (the 1818 print's page in the Bayerische Staatsbibliothek's scan).
  ["glänzen sieht Die größten Heldentaten", "glänzen sieht. Die größten Heldentaten"], // Zweites Bändchen, scan 13
  ["ich halte Wort Dann reiße ich mich", "ich halte Wort. Dann reiße ich mich"], // Drittes Bändchen, scan 207
  ["auf dem Grabe eines Säuglings Plötzlich ergriffen", "auf dem Grabe eines Säuglings. Plötzlich ergriffen"], // scan 252
  ["der Ewigkeit vorgewogen werden Aber die Waage", "der Ewigkeit vorgewogen werden. Aber die Waage"], // scan 292
  ["Ixions und Sisyphus miteinander Es kam", "Ixions und Sisyphus miteinander. Es kam"], // Viertes Bändchen, scan 142
  // A capital for a small letter.
  ["nicht sowohl nach als Über ihn warf", "nicht sowohl nach als über ihn warf"], // Drittes Bändchen, scan 160
  ["wie etwan zuweilen Über den blauen Himmel", "wie etwan zuweilen über den blauen Himmel"], // Viertes Bändchen, scan 75
  ["zumal da sie Über die Großmut", "zumal da sie über die Großmut"], // Viertes Bändchen, scan 214
  // The dash keyed as a hyphen run into the word before it ("Kopf- schlug"; the 1818 print sets a long dash).
  ["Tochter auf- dann brach", "Tochter auf – dann brach"],
  ["Höfer – Dubliner- Kuhschnappler", "Höfer – Dubliner – Kuhschnappler"], // Erstes Bändchen, scan 214
  ["mäßigen Kopf- schlug die Werke", "mäßigen Kopf – schlug die Werke"],
  ["Stadt Hof- die Hoffnung", "Stadt Hof – die Hoffnung"],
  ["Barbierbecken bestehen?- Die Menschen", "Barbierbecken bestehen? – Die Menschen"],
  ["historische Pflicht- da so viele", "historische Pflicht – da so viele"],
  ["ausgemacht- dreimal mit", "ausgemacht – dreimal mit"],
  ["werfen lassen?- Du aber", "werfen lassen? – Du aber"],
  ["Es ist vorüber- das Schicksal", "Es ist vorüber – das Schicksal"],
  ["Liebe noch fortdauert- oft sogar", "Liebe noch fortdauert – oft sogar"],
  ["Liebe aufgeblättert- Sehnsucht", "Liebe aufgeblättert – Sehnsucht"],
  // A space after the hyphen of a compound, where the edition broke it at a line's end (the 1818 print: "Licht=
  // Schnäuzen", Zweites Bändchen, scan 59).
  ["unaussprechlich- süße Tränen", "unaussprechlich-süße Tränen"],
  ["hundert Haushalt- Entwürfe", "hundert Haushalt-Entwürfe"],
  ["auf einem Triumph- Karren", "auf einem Triumph-Karren"],
  ["an ein Licht- Schneuzen", "an ein Licht-Schneuzen"],
  ["zersplitterte Kugeln- Gehäuse", "zersplitterte Kugeln-Gehäuse"],
  ["der langen Näh- Bestie", "der langen Näh-Bestie"],
  // A word broken by a hyphen and a space.
  ["ein an- scheinender Ernst", "ein anscheinender Ernst"],
];

/** The typographic changes keyedTypography makes over the whole work. */
export const EXPECTED = { apostrophes: 989, hyphens: 6, dashes: 3, spaces: 3, long: 3515 };

/** Abbreviations after which no sentence ends (scripts/lib/chunker.mjs's `abbreviations`), lower-cased. */
export const ABBREVIATIONS = new Set(["hl", "königl", "rhnl", "ew", "hochwohlgeb", "exz", "sel", "wohlsel", "geh", "jul", "ii", "xr", "röm", "auct", "gr", "joh"]);

/**
 * The share of passages that may end inside a sentence (check-book's --cut-limit, the corpus tests' limit): Jean
 * Paul's periods run to a page with no ; or : in them, and grouping cuts them at a comma.
 */
export const CUT_LIMIT = 0.01;

/**
 * The novel as books [{ title, sections: [{ label, scenes }] }] (see the header for what each block is read as).
 * `made` applies the errata, `counts` gathers the typographic changes.
 */
export function readSiebenkaes(tei, { made, counts }) {
  const doc = keyedDocument(tei, { what: ID, year: 1963, fixes: FIXES });
  const runs = sections(doc.body);
  const labels = BOOKS.flatMap((book) => book.sections);
  const out = new Map(labels.map((label) => [label, []]));
  const read = (text) => keyedTypography(made.apply(text), counts);
  const lines = new Set(LINES);
  const breaks = SCENE_BREAKS.map(() => 0);
  const joined = JOINS.map(() => 0);
  const found = new Set();
  let stars = 0;
  let pending = null;
  let current = null;
  for (const run of runs) {
    const heading = run.path.join(" / ");
    if (heading === HALF_TITLE) {
      if (run.blocks.length !== 1 || textOf(run.blocks[0]) !== "Ein treues Dornenstück") throw new Error(`${ID}: the half-title reads ${JSON.stringify(run.blocks)}`);
      continue;
    }
    let blocks = run.blocks;
    if (heading === LETTER) {
      if (current !== "Dreiundzwanzigstes Kapitel") throw new Error(`${ID}: the letter after "${current}"`);
      blocks = [{ kind: "p", tag: "p", text: LETTER, within: ["salute"] }, ...blocks];
    } else {
      if (!out.has(heading)) throw new Error(`${ID}: a section "${heading}"`);
      current = heading;
    }
    const list = out.get(current);
    let blank = false;
    for (const block of blocks) {
      const text = textOf(block);
      if (block.kind === "p" && text === BLANK) {
        blank = true;
        continue;
      }
      const after = blank;
      blank = false;
      if (block.kind === "p" && text === STAR) {
        // The centred asterisk the edition sets between a piece and the narrative after it: a scene break.
        list.push(BREAK);
        stars += 1;
        continue;
      }
      if (block.kind === "lg") {
        list.push({ lines: block.lines.map(read) });
        continue;
      }
      if (block.kind === "sp") {
        // Natalie's signature ("Ihre / Freundin / Natalie A."), and the asterisk before the narrator's words on her
        // poem: a scene break, then each line a line.
        const parts = (block.parts ?? []).flatMap((part) => part.lines ?? (part.text ? [part.text] : []));
        if (block.speaker === "*") list.push(BREAK);
        else list.push({ text: read(block.speaker), line: true });
        for (const line of parts) list.push({ text: read(line), line: true });
        continue;
      }
      if (block.kind !== "p" || !text) throw new Error(`${ID}: a ${block.kind} block in ${current}: ${JSON.stringify(block).slice(0, 120)}`);
      const k = SCENE_BREAKS.findIndex((opening) => text.startsWith(opening));
      if (k >= 0) {
        if (!after) throw new Error(`${ID}: no blank line before "${SCENE_BREAKS[k]}"`);
        breaks[k] += 1;
        list.push(BREAK);
      }
      const within = block.within ?? [];
      const line = within.includes("argument") || within.includes("closer") || within.includes("list") || within.includes("salute") || lines.has(text);
      if (lines.has(text)) found.add(text);
      const join = JOINS.findIndex(([, heading]) => heading === text);
      if (join >= 0) {
        const [end, , opening] = JOINS[join];
        const previous = list.at(-1);
        if (!previous?.text?.endsWith(end)) throw new Error(`${ID}: "${text}" not after "${end}"`);
        pending = previous;
        previous.text += ` ${read(text)}`;
        joined[join] += 1;
        continue;
      }
      if (pending) {
        if (!text.startsWith(JOINS.find(([, heading]) => pending.text.endsWith(heading))[2])) throw new Error(`${ID}: "${text.slice(0, 40)}" after a joined heading`);
        pending.text += ` ${read(text)}`;
        pending = null;
        continue;
      }
      list.push({ text: read(text), line });
    }
  }
  if (found.size !== lines.size) throw new Error(`${ID}: lines not found: ${[...lines].filter((line) => !found.has(line)).join(" | ")}`);
  joined.forEach((n, k) => {
    if (n !== 1) throw new Error(`${ID}: the heading "${JOINS[k][1]}" joined ${n} times`);
  });
  breaks.forEach((n, k) => {
    if (n !== 1) throw new Error(`${ID}: the scene break before "${SCENE_BREAKS[k]}" found ${n} times`);
  });
  if (stars !== STARS) throw new Error(`${ID}: ${stars} asterisks between paragraphs, not ${STARS}`);
  return BOOKS.map((book) => ({
    title: book.title,
    sections: book.sections.map((label) => ({ label, scenes: scenesOf(out.get(label), (reading) => reading, `${ID}: ${label}`) })),
  }));
}

/** The units of book `b` (0 to 3), each errata and typographic count checked over the whole novel. */
export function bookUnits(tei, helpers, b) {
  const made = errataFor(ERRATA, ID);
  const counts = {};
  const books = readSiebenkaes(tei, { made, counts });
  made.check();
  checkCounts(counts, EXPECTED, ID);
  return keyedUnits(books[b].sections, helpers, { what: `${ID}: ${books[b].title}`, abbreviations: ABBREVIATIONS, pauses: true });
}

export default {
  id: ID,
  title: "Siebenkäs",
  englishTitle: "Siebenkäs (Flower, Fruit and Thorn Pieces)",
  language: "de",
  author: "Jean Paul",
  category: "novels",
  yearLabel: "1796–1797",
  description:
    "Der Armenadvokat Firmian Stanislaus Siebenkäs gerät mit seiner Frau Lenette in Armut und Ehezank, stellt sich auf den Rat seines Doppelgängers Leibgeber tot und beginnt unter dessen Namen ein neues Leben, an dem ihn Natalie wiederfindet; dazwischen steht die „Rede des toten Christus vom Weltgebäude herab, daß kein Gott sei“.",
  credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:qmrw.0" },
  books: BOOKS.map((book, b) => ({
    title: book.title,
    load: () => textgridData(TEXTGRID.uri, { sha256: TEXTGRID.sha256 }),
    units: (tei, helpers) => {
      const units = bookUnits(tei, helpers, b);
      console.log(`${ID}: ${book.title}, ${units.length} passages`);
      return units;
    },
  })),
};
