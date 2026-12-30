// Journal de Eugène Delacroix (1822–1863), published after his death by Paul Flat and René Piot (Paris, Plon, Nourrit
// et Cie, 1893–1895, three volumes).
//
// Source: Project Gutenberg #54020 (tome premier, 1822–1850, released 19 January 2017), #54421 (tome deuxième,
// 1850–1854, released 25 March 2017) and #54600 (tome troisième, 1855–1863, released 24 April 2017), produced by Laura
// Natal Rodriguez and Marc D'Hooghe from page images of the printing, the files fetchText caches as
// .cache/gutenberg/<id>.txt, each pinned by its SHA-256 (VOLUMES; gutenbergText in scripts/lib/sources/gutenberg.mjs),
// with each ebook's HTML, pinned too, which marks the editors' footnotes off (below). The title pages read "Journal de
// Eugène Delacroix … Notes et éclaircissements par MM. Paul Flat et René Piot … Paris, Librairie Plon, E. Plon,
// Nourrit et Cie, imprimeurs-éditeurs" (1893, 1893, 1895). Edition: the first edition of the journal, the only one
// published before 1931; Joubin's edition of 1932, which restores passages Flat and Piot left out, is protected in the
// United States and is not used. The transcription is proofread, and keeps the print's spelling (œ included); it sets
// the accents on capitals the print leaves off ("Édouard", "À"), which is typography.
//
// What is taken: the journal, from its first entry ("Louroux, mardi 3 septembre 1822") to its last (22 juin 1863),
// with the two travel notebooks the first volume sets among the years ("Voyage au Maroc", "Voyage en Espagne", 1832).
// Left out, as the editors' and not Delacroix's: Paul Flat's "Étude sur le maître" before the journal; the editors'
// footnotes ("Notes et éclaircissements"), which the transcription gathers after the entries that call them, with
// their calls ("[12]"), each known by the HTML's footnote (dropFootnotes; the few the .txt lacks, garbles or runs into
// the text are listed in VOLUMES); the title pages, the portrait and facsimile captions, the closing lines of each
// volume ("FIN DU TOME PREMIER."), and the tables (the alphabetical index and the chronological table of the three
// volumes).
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—); French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash). The mark an account sets in a column of figures where it has no figure to give (« 200 » », "6 fr. "") is table
// layout, not a quotation mark, and goes (COLUMN_MARK); so do the brace that gathers four pictures under one sum, and
// the ditto marks under "Travaillé" in a list of 1849. Each volume's ERRATA, applied to the text with its footnotes
// gone, put right the transcription's slips: its misreadings ("une antre porte", "Chez Bossini", "le ton laud"), each
// where the OCR of two scans of this printing on archive.org agrees on the word the sense calls for, the dash it types
// as a hyphen after two dates and before a note, a stray ">" after a date's dash, the dash it types with a hyphen too
// many five times ("---Ce matin"), and the closing marks it adds; and the print's own unpaired marks, read on the
// scans.
//
// Lines set apart, as the print sets them: every block the transcription indents and sets in short lines (Delacroix's
// accounts, with their columns of sums; lists of subjects and colours; verse he copies; an address), every block that
// runs a line of the journal on into such lines ("--Weill a emporté ce matin: / L'Odalisque … 200 fr."), and every
// account set flush left with its leaders of points, each line a line of its own (setApartOf). An indented block of
// long lines is a quotation the print sets in smaller type, read as prose.
//
// Quotations (pairQuotations): a paragraph or line that reopens with « a quotation the one before leaves open carries
// it on with the guillemet de suite instead (`reopened` in each volume). Where the print leaves a quotation open and
// Delacroix's own text takes up again (a paragraph that opens with neither a guillemet nor a dash), or where an entry
// ends inside one, the quotation is closed at the end of the paragraph before (`closed`), unless the paragraph goes on
// with a letter he copies, paragraph by paragraph, with no mark of its own (`continues`); and a closing mark the print
// sets with none open is given its opening mark at the start of its paragraph (`opened`).
//
// Sections: the books are the three volumes ("Tome premier", "Tome deuxième", "Tome troisième"), and the sections the
// years the print sets as headings ("1822" … "1863"), with the two notebooks of 1832 under their own headings ("Voyage
// au Maroc", "Voyage en Espagne"). 1850 runs over the first two volumes, as printed.
//
// Grouping: per year, and per entry inside it (groupSection): the print parts two entries with a row of asterisks or a
// single one (the transcription's "* * * * *" and "*"), and with the two rows of points where the editors leave a page
// out; no passage runs across one, and the passage after it opens after a hard break (`breakBefore`), which no merge
// crosses. Each entry's date opens its first passage with the sentence after it. groupSection groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour.
// Nothing of the journal is left out: the module throws if anything would be, and each passage is read back against
// the text, character by character, which proves that nothing is lost, repeated or changed. The only characters a
// passage may add are the guillemets grouping sets where it cuts a quotation, with their narrow no-break space,
// recorded as its `opens` and `closes`.
//
// The journal reader (readJournal, footnotesOf, dropFootnotes, setApartOf, pairQuotations, journalUnits, applyErrata)
// is exported for scripts/works/fr/journal-des-goncourt.mjs, whose transcriptions are laid out alike. Its grouping and
// reading back are madame-bovary.mjs's (groupSection, readBack), with what journals need: an entry's date kept with its
// first sentence, and a sentence just short of a card inside a quotation cut at its clauses (splitNearCard).

import { continuesAngle } from "../../lib/chunker.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { clausePoints, cutLimits, groupCut } from "../../lib/sources/long-sentences.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { BREAK, carriedSections, readWork } from "./madame-bovary.mjs";

const ID = "journal-de-delacroix";
const TITLE = "Journal de Eugène Delacroix";

// ── The journal reader ──────────────────────────────────────────────────────────────────────────────────────────

/**
 * U+2060 WORD JOINER, between a stop and the space after it inside a line set apart, or inside a quotation that stands
 * inside another, while the text is grouped, so that the sentence rules see no sentence end there. Taken out again
 * after grouping.
 */
const GLUE = "\u2060";
/** U+001F UNIT SEPARATOR, where two paragraphs meet in the text the passages are read back against. */
const SEAM = "\u001F";
/** A stop with any closing marks, before the space or line break and the rest of the text. */
const STOP = /([.!?…]+(?:[\u00A0\u202F]?[»”’)\]])*)([ \n])(?=\S)/g;
/** A text that ends a sentence: a stop and any closing marks. */
const ENDS = /[.!?…](?:[\u00A0\u202F]?[»”’)\]])*$/;
/** The kinds of paragraph whose lines are kept: lines set apart, and verse. */
const LINE_KINDS = new Set(["lines", "verse"]);
/**
 * U+2015 HORIZONTAL BAR, for the dash after an entry's date while the text is grouped: it opens the entry, and sets
 * no aside apart that a later dash would close, as groupCut reads a French dash inside a sentence; so where the
 * entry's first period is longer than a card, it may still be cut at its clauses. Set back to the dash after grouping
 * (the texts have no U+2015 of their own: readJournal checks).
 */
const BAR = "\u2015";
/**
 * U+02BF MODIFIER LETTER LEFT HALF RING, put after the space of a guillemet de suite the print sets before the dots of
 * words left out ("» ... Maintenant") while the text is grouped: groupCut knows a guillemet de suite by the word or
 * opening mark after it (continuesAngle in scripts/lib/chunker.mjs), and would read this one as closing the quotation
 * and reopen it before it. Taken out again after grouping.
 */
const SUITE = "\u02BF";
/** A guillemet de suite before dots: at a paragraph's or a line's start, or after the space lines are joined with. */
const SUITE_BEFORE_DOTS = /(^|[\n ])»([\u00A0\u202F])(?=[.…])/g;
/**
 * What opens an entry: its date (a place, a day, a month, a year), its full stop and the dash after it, and a short
 * sentence after it, which grouping could not leave alone before a long one ("Lundi 6 Juillet. — Au Musée Guimet.").
 */
const DATE = /^([^.!?…\n]{1,80}\.)( —\u00A0)(?:([^.!?…\n]{1,60}[.!?…])( ))?/;

/**
 * The quotations of a French passage: how many are open at its end (`depth`), and how many it closes that it never
 * opened (`unopened`), a guillemet de suite carrying one on (continuesAngle). So is a » at an index in `suites`, whatever
 * follows it: the text has it at the start of a paragraph or a line, as before the dots of words left out ("» ...
 * Maintenant"), where continuesAngle looks for a word.
 */
function quoteState(text, suites = new Set()) {
  let depth = 0;
  let unopened = 0;
  for (const { 0: mark, index } of text.matchAll(/[«»]/g)) {
    if (mark === "«") depth++;
    else if (continuesAngle(text, index, "fr") || suites.has(index)) depth = Math.max(depth, 1);
    else if (depth > 0) depth--;
    else unopened++;
  }
  return { depth, unopened };
}

/**
 * The passages of one section read back against its paragraphs, character by character, whitespace aside: every
 * character of the text must arrive, in order, once, or it throws. Each passage gets the text's own whitespace between
 * its characters (a paragraph's `before` where two meet, and inside a paragraph its own spaces and line breaks), and
 * the whitespace before it as `joinBefore` where that is not a space. The only characters a passage may add are the
 * guillemets grouping sets where it cuts a quotation: a « at its start and a » at its end, given the narrow no-break
 * space French sets inside them and recorded as `opens` and `closes`. A passage that opens on a guillemet de suite
 * takes no « before it, even before the dots of words left out (» ... Maintenant), which the corpus checks read as a
 * closing mark.
 */
function readBack(passages, paragraphs, { id, section, first }) {
  const source = paragraphs.map(({ text }) => text).join(SEAM);
  const befores = paragraphs.map(({ before }) => before);
  let s = 0; // where the rest of the text starts in `source`
  let seams = 0; // paragraphs met so far
  /** The text's whitespace from `s` to its next character (a paragraph's `before` where two meet), and that character's place. */
  const gap = () => {
    let i = s;
    let space = "";
    let met = 0;
    for (; i < source.length && (source[i] === SEAM || /\s/.test(source[i])); i++) {
      if (source[i] === SEAM) {
        met += 1;
        space = befores[seams + met];
      } else if (!met) space += source[i];
    }
    return { space, next: i, met };
  };
  /** Whether the character `gap` found opens a paragraph or a line of the text. */
  const opensLine = ({ next, met }) => met > 0 || next === 0 || source[next - 1] === "\n";
  const units = passages.map((passage, p) => {
    let text = "";
    // A scene after a break follows the one before as its first paragraph follows the paragraph before it.
    let joinBefore = p === 0 && !first ? paragraphs[0].before : " ";
    let started = false;
    let opens = "";
    let closes = "";
    /** Where the passage has a guillemet de suite: a » at the start of a paragraph or a line of the text. */
    const suites = new Set();
    const chars = [...passage];
    const last = chars.findLastIndex((ch) => !/\s/.test(ch));
    for (const [k, ch] of chars.entries()) {
      if (/\s/.test(ch)) continue;
      const found = gap();
      // A guillemet de suite opens a paragraph or a line, whose text follows it in the same passage: a » that ends a
      // passage is the one grouping closed the quotation with.
      const suite = ch === "»" && source[found.next] === "»" && (found.met > 0 || source[found.next - 1] === "\n");
      // Grouping closes a quotation where a passage ends inside it and reopens it in the next, and may then join a
      // fragment to the passage after all (a short reply): the » it closed with and the « it reopened with go there,
      // since the quotation runs on as in the text (where the next paragraph opens with a guillemet de suite, that
      // carries it on).
      if (started && k < last && source[found.next] !== ch && (ch === "»" || ch === "«")) continue;
      if (suite && started && k < last && chars.slice(k + 1).find((c) => !/\s/.test(c)) === "»") continue;
      if (source[found.next] === ch && !closes && !(suite && k === last && started)) {
        if (started) text += found.space;
        else if (p > 0) joinBefore = found.space;
        if (ch === "»" && opensLine(found)) suites.add(text.length);
        text += ch;
        s = found.next + 1;
        seams += found.met;
        started = true;
      } else if (ch === "«" && !started && !opens) {
        // Grouping reopens a quotation at a passage's start where the passage opens on a guillemet de suite, which
        // reopens it itself: the de suite does, alone.
        if (source[found.next] === "»" && opensLine(found) && chars.slice(k + 1).find((c) => !/\s/.test(c)) === "»") continue;
        opens = "«\u202F";
        text += opens;
      } else if (ch === "»" && started && !closes) {
        closes = "\u202F»";
        text += closes;
      } else {
        throw new Error(`${id}: a passage of ${section} does not follow the text at "${passage.slice(Math.max(0, k - 30), k + 10)}" (the text goes on "${source.slice(found.next, found.next + 30)}")`);
      }
    }
    if (!started) throw new Error(`${id}: a passage of ${section} holds none of the text: "${passage}"`);
    // A fragment joined after the » grouping closed a passage with leaves the quotation open at the passage's end
    // (the » went, above): it closes there. And a passage that opens on a reply inside an exchange (which grouping
    // takes to stand outside any quotation, as a paragraph opened by a dash) and runs on to the exchange's closing mark
    // opens the quotation at its start.
    const state = quoteState(text, suites);
    if (state.unopened > 1 || (state.unopened && opens)) throw new Error(`${id}: a passage of ${section} closes quotations it never opens: ${JSON.stringify(text.slice(0, 400))}`);
    if (state.unopened) {
      opens = "«\u202F";
      text = `${opens}${text}`;
    }
    if (!closes && quoteState(text, new Set([...suites].map((at) => at + (state.unopened ? opens.length : 0)))).depth > 0) {
      closes = "\u202F»";
      text += closes;
    }
    return { text, ...(joinBefore !== " " ? { joinBefore } : {}), ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) };
  });
  const rest = source.slice(s).replace(/[\s\u001F]/g, "");
  if (rest) throw new Error(`${id}: the passages of ${section} leave out "${rest.slice(0, 60)}…"`);
  return units;
}

/**
 * One section's paragraphs (with their quotations carried: carryQuotations) as units (groupSection in
 * scripts/works/fr/madame-bovary.mjs, whose reading back this follows: a passage opening on a guillemet de suite takes
 * no « before it) { section, text, joinBefore?, opens?, closes?, breakBefore? }, scene by scene (no passage runs across
 * a BREAK): each sentence longer than a card cut at its clauses (after a comma where no ; or : will do) and each
 * fragment joined to a neighbour; throws if anything would be left out, and reads the passages back against the text. The first unit of each scene after the first opens
 * after a hard break (`breakBefore`), which no merge crosses (reviewable in scripts/lib/review.mjs).
 */
export function groupSection(paragraphs, helpers, { id, section }) {
  const scenes = [[]];
  for (const paragraph of paragraphs) {
    if (paragraph === BREAK) scenes.push([]);
    else scenes.at(-1).push(paragraph);
  }
  if (scenes.some((scene) => !scene.length)) throw new Error(`${id}: an empty scene in ${section}`);
  return scenes.flatMap((scene, k) =>
    groupScene(scene, helpers, { id, section, first: k === 0 }).map((unit, i) => (k > 0 && i === 0 ? { ...unit, breakBefore: true } : unit)),
  );
}

/** One scene's paragraphs as units (see groupSection). */
function groupScene(paragraphs, helpers, { id, section, first }) {
  const onDrop = (text) => {
    throw new Error(`${id}: "${text.slice(0, 80)}…" in ${section} would be left out`);
  };
  // No sentence ends inside a line set apart, nor inside a quotation inside another (GLUE). Lines set apart are grouped
  // with the lines set apart after them (a letter's closing lines and signature), and those that end no sentence (a
  // salutation, "Je suis, avec bien des compliments,") with the paragraph after them too, so that no passage ends on
  // them; so is a paragraph that ends inside a quotation inside another.
  const texts = [];
  let pending = null;
  for (const [i, { glued, kind, text, endsNested }] of paragraphs.entries()) {
    // An entry's date ends no sentence, nor a short one after it: they open the entry's first passage ("Mercredi 11
    // avril. — On racontait…").
    let grouped = LINE_KINDS.has(kind) ? glued.replace(STOP, `$1${GLUE}$2`) : glued.replace(DATE, (whole, date, dash, short, space) => `${date}${GLUE}${dash.replace("—", BAR)}${short ? `${short}${GLUE}${space}` : ""}`);
    if (pending !== null) grouped = `${pending}${ENDS.test(paragraphs[i - 1].text) ? GLUE : ""} ${grouped}`;
    const next = paragraphs[i + 1];
    pending = (LINE_KINDS.has(kind) && (!ENDS.test(text) || (next && LINE_KINDS.has(next.kind)))) || (endsNested && next) ? grouped : null;
    if (pending === null) texts.push(grouped);
  }
  if (pending !== null) texts.push(pending);
  const marked = texts.map((text) => text.replace(SUITE_BEFORE_DOTS, `$1»$2${SUITE}`));
  const passages = groupCut(marked, helpers, { quoteStyle: "frenchAngle", commas: true, fragments: "before", onDrop });
  return readBack(
    passages.map((passage) => passage.replaceAll(GLUE, "").replaceAll(BAR, "—").replaceAll(SUITE, "")),
    paragraphs,
    { id, section, first },
  ).map((unit) => ({ section, ...unit }));
}


/** A row the print sets between two entries: asterisks (one or more), or the points where a page is left out. */
export const SEPARATOR = /^[ \t]*(?:\*(?:[ \t]+\*)*|\.(?:[ \t]*\.){5,})[ \t]*$/;
/** What a section's text ends before: a line set after it, so that the last heading has an end to look for. */
export const END = "\u0000END";
/** A text's letters and figures alone. */
export const lettersOf = (text) => text.replace(/[^\p{L}\p{N}]/gu, "");

/** `text` with each erratum [found, read, times] applied; throws unless each is found `times` times. */
export function applyErrata(text, errata, what) {
  let out = text;
  for (const [found, read, times] of errata) {
    const n = out.split(found).length - 1;
    if (n !== times) throw new Error(`${what}: the erratum "${found}" is found ${n} times, not ${times}`);
    out = out.replaceAll(found, read);
  }
  return out;
}

/** A footnote's letters as matched: œ as oe, in lower case, letters and figures alone. */
const noteLetters = (text) => lettersOf(text.replace(/œ/g, "oe").replace(/Œ/g, "OE").replace(/æ/g, "ae").replace(/Æ/g, "AE")).toLowerCase();

/** The edit distance between two strings, or more than `max` where it is more (a band of `max` around the diagonal). */
function distance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = new Array(b.length + 1).fill(max + 1);
    next[0] = i;
    for (let j = Math.max(1, i - max); j <= Math.min(b.length, i + max); j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

/**
 * The footnotes of a Gutenberg HTML file, by their label: the letters of each (`<div class="footnote">`, its label
 * left out), so that a footnote the .txt sets over several blocks (a quotation, a second paragraph) is known whole. A
 * label the print gives two footnotes (tome troisième's [426]) has both, in order.
 */
export function footnotesOf(html) {
  const notes = new Map();
  for (const part of html.split('<div class="footnote">').slice(1)) {
    let depth = 1;
    let end = part.length;
    for (const m of part.matchAll(/<(\/?)div\b[^>]*>/g)) {
      depth += m[1] ? -1 : 1;
      if (depth === 0) {
        end = m.index;
        break;
      }
    }
    // A footnote ends at its div, or before a rule or an illustration the HTML sets inside it after its text.
    const cut = part.slice(0, end).search(/<hr\b|<div class="figcenter"/);
    const body = part.slice(0, cut < 0 ? end : cut).replace(/<span class="pagenum">[\s\S]*?<\/span>/g, "");
    const label = /\[(\d+)\]/.exec(body)?.[1];
    if (!label) throw new Error(`a footnote without a label: ${body.slice(0, 80)}`);
    if (!notes.has(label)) notes.set(label, []);
    notes.get(label).push(noteLetters(decodeEntities(body.replace(/<[^>]+>/g, " ")).normalize("NFC").replace(`[${label}]`, "")));
  }
  return notes;
}

/**
 * `text` without its footnotes and their calls: each footnote is the block that opens with its label ("[12] …") and
 * the blocks after it that `notes` (footnotesOf) sets in the same footnote, matched letter by letter (a letter here
 * and there may differ: the .txt's "Chastes" for the HTML's "Chasles", in a note left out anyway). A call goes with the
 * space or line break before it ("Lisette[2]", "Félix [3],", "1822 [1].--"). `absent` names the footnotes the .txt
 * leaves out (the HTML has them), whose calls go too, `overrun` those whose HTML runs on past their end, and `lost`
 * the calls whose footnotes neither file has (a page of notes the transcription lost), which go. Throws where a
 * footnote's blocks do not end as the HTML's, where one is missing, and where a call is left whose footnote is not
 * found. Returns the text and how many footnotes went.
 */
export function dropFootnotes(text, notes, what, { absent = [], overrun = [], lost = [] } = {}) {
  const blocks = text.split(/(\n(?:[ \t]*\n)+)/);
  const kept = [];
  const left = new Map([...notes].map(([label, list]) => [label, [...list]]));
  let dropped = 0;
  for (let i = 0; i < blocks.length; i += 2) {
    const block = blocks[i];
    const label = /^\[(\d+)\](?:\s|$)/.exec(block)?.[1];
    if (!label || !left.get(label)?.length) {
      kept.push(block, blocks[i + 1] ?? "");
      continue;
    }
    const want = left.get(label).shift();
    let got = noteLetters(block.replace(`[${label}]`, ""));
    const slack = Math.max(2, Math.floor(want.length / 100));
    while (got.length < want.length - slack && i + 2 < blocks.length && !/^\[\d+\](?:\s|$)/.test(blocks[i + 2])) {
      i += 2;
      got += noteLetters(blocks[i]);
    }
    // A footnote whose HTML runs on past its end into the journal (`overrun`) is matched by its beginning.
    const whole = overrun.includes(Number(label)) ? want.slice(0, got.length) : want;
    if (distance(got, whole, slack) > slack) {
      throw new Error(`${what}: the footnote [${label}] does not end as the HTML's: "${block.slice(0, 60)}"`);
    }
    dropped++;
  }
  for (const [label, list] of left) {
    if (absent.includes(Number(label))) {
      if (list.length !== 1) throw new Error(`${what}: the footnote [${label}], said to be absent, is there`);
    } else if (list.length) throw new Error(`${what}: the footnote [${label}] is not found`);
  }
  const body = kept.join("").replace(/[ \t]*\n?[ \t]*\[(\d+)\]/g, (call, label) => {
    if (!notes.has(label) && !lost.includes(Number(label))) throw new Error(`${what}: a call [${label}] whose footnote is not found`);
    return "";
  });
  return { text: body, notes: dropped };
}

/**
 * The text with each row of asterisks or points (SEPARATOR) made the wider space readWork reads as a scene break (two
 * blank lines), and every other run of blank lines one, so that only the rows part scenes. Returns the text and how
 * many rows it had.
 */
export function markBreaks(text) {
  let rows = 0;
  const lines = text.split("\n").map((line) => {
    if (!SEPARATOR.test(line)) return line;
    rows++;
    return "\u0001";
  });
  const out = lines
    .join("\n")
    .replace(/\n(?:[ \t]*\n)+/g, "\n\n")
    .replace(/\n+\u0001(?:\n+\u0001)*\n+/g, "\n\n\n")
    .replace(/^\u0001\n\n/, "");
  if (out.includes("\u0001")) throw new Error(`a row of asterisks not between blank lines: ${JSON.stringify(out.slice(out.indexOf("\u0001") - 60, out.indexOf("\u0001") + 20))}`);
  return { text: out, rows };
}

/**
 * How readWork is to read each block that is not running prose, by its first line (its `setApart`): "lines", each line
 * a line of its own, for a block indented and set in short lines (an account, a list, verse), a block that runs a
 * line on into indented short ones, a short block with no lower-case letter (a title in capitals the text sets on a
 * line of its own), and an account set flush left with its leaders of points; "prose" for an indented block of long
 * lines, a quotation in smaller type, and for a block of long lines the transcription indents in part by a stray
 * space. `headings` are skipped.
 */
export function setApartOf(text, headings) {
  const setApart = new Map();
  for (const block of text.split(/\n[ \t]*\n/)) {
    const lines = block.split("\n").filter((line) => line.trim());
    if (!lines.length || headings.has(lines[0].trim())) continue;
    const first = lines[0].trim();
    const indented = lines.map((line) => /^\s/.test(line));
    // Short lines, or the columns of an account (a run of spaces or of points before a figure).
    const short = lines.every((line) => line.trim().length < 45) || lines.some((line) => /\S {3,}\S|\.{4,} *\d/.test(line.trim()));
    // An account set flush left: its leaders of points before the sums.
    const leaders = lines.some((line) => /\.{8,}/.test(line) || /\.{3,}[ \t]+\d[\d.,]*[ \t]*$/.test(line));
    let kind = null;
    if (indented.every(Boolean)) kind = short ? "lines" : "prose";
    else if (indented.some(Boolean)) {
      // A line run on into short or ruled lines; a block of long lines where the transcription indents one or two by a
      // stray space is prose.
      const runOn = lines.filter((line) => /^\s/.test(line));
      kind = runOn.every((line) => line.trim().length < 45) || runOn.some((line) => /\S {3,}\S|\.{4,} *\d/.test(line.trim())) ? "lines" : "prose";
    }
    else if (lines.length <= 4 && /\p{Lu}/u.test(block) && !/\p{Ll}/u.test(block)) kind = "lines";
    else if (leaders) kind = "lines";
    if (!kind) continue;
    const known = setApart.get(first);
    if (known && known !== kind) throw new Error(`two blocks open with "${first}", read as ${known} and as ${kind}`);
    setApart.set(first, kind);
  }
  return setApart;
}

/**
 * Pairs the quotation marks the print leaves unpaired (see carryQuotations in scripts/works/fr/madame-bovary.mjs, whose
 * reading this follows). A quotation the print leaves open is closed where the journal's own text takes up again: a
 * paragraph of prose that opens with neither a guillemet nor a dash while a quotation is open, an entry's end (BREAK)
 * and the section's end close every quotation open, with a closing mark and its narrow no-break space at the end of the
 * paragraph before for each (`closed`). A paragraph or line that opens with « inside an open quotation, or with a dash
 * and «, carries it on, as carryQuotations reads it, and so does a paragraph `continues` names by its opening words
 * (the next paragraph of a letter the print quotes whole, which it sets with no mark), each one added to `used`. And a
 * closing mark the print sets with none open (the end of a reply it opens with the dash alone, "— Mettez votre lorgnon
 * … Voilà mon mari ! »") is given its opening mark at the start of its paragraph or line (`opened`). Returns the places
 * closed and opened, for the module to count.
 */
export function pairQuotations(paragraphs, { continues = [], used = new Set() } = {}) {
  let depth = 0;
  let previous = null;
  const closed = [];
  const opened = [];
  const close = (where) => {
    if (depth > 0 && previous) {
      closed.push(where);
      previous.text += "\u202F»".repeat(depth);
    }
    depth = 0;
  };
  for (const paragraph of paragraphs) {
    if (paragraph === BREAK) {
      close(`(an entry's end) ${previous?.text.slice(-40)}`);
      previous = null;
      continue;
    }
    const lines = paragraph.text.split("\n").map((line, i) => {
      if (depth > 0 && i === 0 && paragraph.kind === "prose" && !/^[«»—]/.test(line)) {
        const carried = continues.find((words) => line.startsWith(words));
        if (carried) used.add(carried);
        else close(`${previous?.text.slice(-50)} ‖ ${line.slice(0, 50)}`);
      }
      const marks = (text) => {
        let d = depth;
        let unopened = 0;
        let start = 0;
        if (d > 0 && text.startsWith("«\u202F")) start = 1;
        else if (d > 0 && text.startsWith("—\u00A0«\u202F")) start = 4;
        for (const [k, ch] of [...text].entries()) {
          if (k < start) continue;
          if (ch === "«") d++;
          else if (ch === "»" && k === 0) {
            if (d === 0) throw new Error(`a guillemet de suite with no quotation open: "${text.slice(0, 60)}"`);
          } else if (ch === "»") {
            if (d === 0) unopened++;
            else d--;
          }
        }
        return { d, unopened };
      };
      let state = marks(line);
      let text = line;
      if (state.unopened) {
        opened.push(`${text.slice(0, 50)} … ${text.slice(-30)}`);
        text = `${"«\u202F".repeat(state.unopened)}${text}`;
        state = marks(text);
      }
      depth = state.d;
      return text;
    });
    paragraph.text = lines.join("\n");
    previous = paragraph;
  }
  close(`(the section's end) ${previous?.text.slice(-40)}`);
  return { closed, opened };
}

/**
 * One volume's journal as sections [{ label, book, paragraphs }] (readWork in scripts/works/fr/madame-bovary.mjs),
 * its quotation marks paired (pairQuotations). `body` is the journal's text alone, from its first heading, its
 * footnotes gone; `headings` [{ line, label }] the headings it is cut at, in order, each a line of its own; `book` the
 * volume's title; `setApart` [first line, kind] adds to or overrides what setApartOf finds. Throws unless the volume
 * has `breaks` scene breaks, `closed` quotations closed and `opened` opened.
 */
export function readJournal(body, { id, volume, book, headings, breaks, closed, opened = 0, continues = [], setApart: extra = [] }) {
  if (/[\u2015\u2060\u001F]/.test(body)) throw new Error(`${id}: ${volume} holds a character grouping uses`);
  const marked = markBreaks(body);
  const lines = new Set(headings.map(({ line }) => line));
  const setApart = new Map([...setApartOf(marked.text, lines), ...extra]);
  const sections = readWork(`${marked.text.trimEnd()}\n\n${END}\n`, {
    id,
    volume,
    headings: headings.map(({ line, label }) => ({ lines: [line], label, book })),
    end: [END],
    setApart,
    breaks,
  });
  const used = new Set();
  const paired = sections.map(({ paragraphs }) => pairQuotations(paragraphs, { continues, used }));
  for (const words of continues) if (!used.has(words)) throw new Error(`${id}: no quotation is carried on by "${words}" in ${volume}`);
  const shut = paired.flatMap((p) => p.closed);
  const opens = paired.flatMap((p) => p.opened);
  if (shut.length !== closed) throw new Error(`${id}: ${shut.length} quotations left open in ${volume}, not ${closed}:\n${shut.join("\n")}`);
  if (opens.length !== opened) throw new Error(`${id}: ${opens.length} quotations opened in ${volume}, not ${opened}:\n${opens.join("\n")}`);
  return sections;
}

/** The headings of a journal's body: each line `isHeading` accepts that stands alone between blank lines, with its label. */
export function headingsOf(body, isHeading) {
  const headings = [];
  for (const block of body.split(/\n[ \t]*\n/)) {
    const line = block.trim();
    if (line.includes("\n")) continue;
    const label = isHeading(line);
    if (label) headings.push({ line, label });
  }
  return headings;
}

/**
 * A section's paragraphs with each sentence that groupCut would keep whole but groupProse leave out cut in two:
 * groupCut cuts a sentence longer than its card (cutLimits), which leaves room for the two marks a cut inside a
 * quotation adds, but a French passage that opens and closes one adds four characters (each guillemet with its narrow
 * no-break space), so a sentence a little shorter than the card, inside a quotation, would not fit. Such a sentence
 * is cut at the clause point nearest its middle (a ; or : before a comma), the paragraph made two, the second parted
 * from the first by the space the text has there, so that grouping may end a passage between them.
 */
export function splitNearCard(paragraphs, helpers) {
  const { card } = cutLimits(helpers.lang);
  const out = [];
  for (const paragraph of paragraphs) {
    if (paragraph === BREAK || paragraph.kind !== "prose") {
      out.push(paragraph);
      continue;
    }
    let rest = paragraph;
    for (const sentence of helpers.splitSentences(paragraph.glued)) {
      if (sentence.length <= card - 4 || sentence.length > card) continue;
      const points = clausePoints(sentence, { commas: true, lang: helpers.lang });
      const best = (list) => list.sort((a, b) => Math.abs(a.end - sentence.length / 2) - Math.abs(b.end - sentence.length / 2))[0];
      const point = best(points.filter((p) => !p.weak)) ?? best(points);
      const at = rest.glued.indexOf(sentence);
      if (!point || at < 0) throw new Error(`no clause point to cut "${sentence.slice(0, 60)}…" at`);
      const plain = (glued) => glued.replaceAll("\u2060", "").length;
      const [end, next] = [at + point.end, at + point.next];
      out.push({ ...rest, text: rest.text.slice(0, plain(rest.glued.slice(0, end))), glued: rest.glued.slice(0, end), endsNested: false });
      rest = { ...rest, text: rest.text.slice(plain(rest.glued.slice(0, next))), glued: rest.glued.slice(next), before: " " };
    }
    out.push(rest);
  }
  return out;
}

/**
 * The units of a journal's sections [{ label, book, paragraphs }], their quotations carried (carriedSections), each
 * section grouped scene by scene (groupSection): `book` is each unit's book index, from `books` (the books' titles).
 */
export function journalUnits(sections, helpers, { id, reopened, dashReopened = 0, books, continues = [] }) {
  return carriedSections(sections, { id, reopened, dashReopened, continues }).flatMap(({ label, book, paragraphs }) => {
    const index = books.indexOf(book);
    if (index < 0) throw new Error(`${id}: the book "${book}" is not known`);
    return groupSection(splitNearCard(paragraphs, helpers), helpers, { id, section: `${book}, ${label}` }).map(({ section, ...unit }) => ({ ...unit, book: index, section: label }));
  });
}

// ── Delacroix's journal ─────────────────────────────────────────────────────────────────────────────────────────

/**
 * The three volumes: the Gutenberg file and its HTML, the journal's first heading and the line that closes it, and
 * how many footnotes, scene breaks, guillemets de suite and quotations left open each has.
 */
export const VOLUMES = [
  {
    title: "Tome premier",
    gutenberg: 54020,
    sha256: "edb833437ee16035090f55b737590902fd1956119d45bdfb85ad55a8fdb6d1a9",
    html: { url: "https://gutenberg.pglaf.org/cache/epub/54020/pg54020-images.html", name: "fr/gutenberg/pg54020-images.html", sha256: "aa074ef631ef6c7e56b90127af75eceead88538b24b058e3312145b21ab2a0ec" },
    start: "\nJOURNAL DE EUGÈNE DELACROIX\n",
    end: "\nFIN DU TOME PREMIER.\n",
    notes: 503,
    columnMarks: 23,
    plates: 1,
    // The footnotes the .txt leaves out (the HTML has them): their calls go.
    absent: [392, 393, 394],
    // A line of the transcribers' among the footnotes of 1824, a footnote's text set as their own note.
    noteErrata: [["\n(Footnote 81: Voir _Catalogue Robaut_, n° 75.)\n", "\n", 1]],
    breaks: 471,
    reopened: 9,
    closed: 0,
    opened: 0,
    errata: [
      // The transcription's misreadings, each where the OCR of two scans of this printing (archive.org
      // journaldeeugnede01dela and journaleugnede01dela) reads the word the sense calls for.
      ["à des dois\nsublimes", "à des dons\nsublimes", 1],
      ["Mis au trahies deux", "Mis au trait les deux", 1],
      ["agréments brans, bleu", "agréments bruns, bleu", 1],
      ["dans une antre\nporte", "dans une autre\nporte", 1],
      ["peuple noua\naccompagnent", "peuple nous\naccompagnent", 1],
      ["des fleura au bout", "des fleurs au bout", 1],
      ["Chez Bossini, l'Italien", "Chez Rossini, l'Italien", 1],
      ["en pariant\ndu juste", "en parlant\ndu juste", 1],
      ["les musses de verdure", "les masses de verdure", 1],
      ["dans sou bois au-dessus", "dans son bois au-dessus", 1],
      ["Bien n'est plus facile cependant", "Rien n'est plus facile cependant", 1],
      ["les bouchers détachés", "les boucliers détachés", 1],
      ["ce soir, eu sortant", "ce soir, en sortant", 1],
      ["fond qui transparait toujours", "fond qui transparaît toujours", 1],
      // The dash after two entries' dates, which the transcription types as a hyphen (1822, 1823).
      ["_Mardi_ 8 _octobre._-Édouard", "_Mardi_ 8 _octobre._--Édouard", 1],
      ["_Sans date_.-La question", "_Sans date_.--La question", 1],
      // A stray mark after the dash of an entry's date (1824), the dash that opens a note of the Voyage au Maroc typed
      // as a hyphen, as the note before it has it, and a dash typed with a hyphen too many (1824).
      ["_Dimanche_ 9 _mai._-->Déjà le 9!", "_Dimanche_ 9 _mai._--Déjà le 9!", 1],
      ["_janvier._---Ce matin", "_janvier._--Ce matin", 1],
      ["\n-Homme qui raccommodait", "\n--Homme qui raccommodait", 1],
      // The print's own slip: a guillemet that opens no quotation inside the officer's retort (1824).
      ["mouché «la chandelle avec vos doigts!»", "mouché la chandelle avec vos doigts!»", 1],
      // Chopin's words, which the print closes with the one mark of the quotation inside them (1849).
      ["«_punto contrapunto._» Il m'a dit", "«_punto contrapunto._» » Il m'a dit", 1],
      // A closing mark the transcription adds after Cochin's title (1844, p. 203).
      ["français et étrangers».", "français et étrangers.", 1],
      // Two slips of the transcription (Voyage au Maroc; 1847).
      ["5 _mars_1832.--1er jour.", "5 _mars_ 1832.--1er jour.", 1],
      ["La _Femme gui\nse lave les pieds", "La _Femme qui\nse lave les pieds", 1],
      // The print's ditto marks under "Travaillé" in a list of the pictures in hand (1849): marks of layout,
      // not of quotation.
      ["\n»à l'_Ugolin._", "\nà l'_Ugolin._", 1],
      ["\n»à la _Desdémone._", "\nà la _Desdémone._", 1],
      ["\n»à _Lady Macbeth._", "\nà _Lady Macbeth._", 1],
    ],
    // The lines of that list that the ditto marks stood under, each on a line of its own as the print sets them.
    setApart: [
      ["Travaillé à la petite _Fiancée d'Abydos._", "lines"],
      ["à l'_Ugolin._", "lines"],
      ["à la _Desdémone._", "lines"],
      ["à _Lady Macbeth._", "lines"],
    ],
  },
  {
    title: "Tome deuxième",
    gutenberg: 54421,
    sha256: "9844ad2c71c0182d574652fe99568708dc6675d877af28c0db6536c2ef9f2e5a",
    html: { url: "https://gutenberg.pglaf.org/cache/epub/54421/pg54421-images.html", name: "fr/gutenberg/pg54421-images.html", sha256: "aa68051b2c91cd010bcfa563183490cbab79d14309714269e9504e061d4864b1" },
    start: "\nJOURNAL\n\nde\n\nEUGÈNE DELACROIX\n",
    end: "\nFIN DU TOME SECOND.",
    notes: 410,
    columnMarks: 0,
    plates: 1,
    breaks: 438,
    reopened: 11,
    closed: 0,
    opened: 0,
    errata: [
      // The transcription's misreadings, each where the OCR of two scans of this printing (archive.org
      // journaldeeugnede02dela and journaleugnede02dela) reads the word the sense calls for.
      ["me remettre, bar un temps", "me remettre, par un temps", 1],
      ["est gaiement une qualité", "est également une qualité", 1],
      ["l'âne manquai autour", "l'âne manquent autour", 1],
      ["effet qui\ncompile la perspective", "effet qui\ncomporte la perspective", 1],
      ["Celte salle est", "Cette salle est", 1],
      ["Mis le ton laud", "Mis le ton chaud", 1],
      ["amitié d'un Péricles", "amitié d'un Périclès", 1],
      // The dash after an entry's date, or between two notes, that the transcription types with a hyphen too many.
      ["9 _avril._---Détestable", "9 _avril._--Détestable", 1],
      ["12 _septembre._---Le matin", "12 _septembre._--Le matin", 1],
      ["d'autres à coté qui", "d'autres à côté qui", 1],
      ["quelques pis de ma connaissance", "quelques gens de ma connaissance", 1],
      ["chez Mine Barbier", "chez Mme Barbier", 1],
      ["quelque chose déplus arrêté", "quelque chose de plus arrêté", 1],
      ["monté la tète", "monté la tête", 1],
      ["cette visite pie j'ai faite", "cette visite que j'ai faite", 1],
      ["quand mous leur prêtons", "quand nous leur prêtons", 1],
      ["plusieurs morcaux de Mozart", "plusieurs morceaux de Mozart", 1],
      ["ou su\nla tapisserie", "ou sur\nla tapisserie", 1],
      ["le dernier démon espèce", "le dernier de mon espèce", 1],
      ["en lisant le tour des\nbassins", "en faisant le tour des\nbassins", 1],
      ["une espèce de caillot", "une espèce de Callot", 1],
      ["bon sens clans son esprit", "bon sens dans son esprit", 1],
      ["que des muselés", "que des muscles", 1],
      ["ne pouvais nie garantir", "ne pouvais me garantir", 1],
      ["nous parie de Beugnot", "nous parle de Beugnot", 1],
      ["Diné chez Mme de la Grange", "Dîné chez Mme de la Grange", 1],
      ["sur la plage, rencontra Chenavard", "sur la plage, rencontré Chenavard", 1],
      // The transcription's slips in one line (1852): the title's capital, and a closing mark
      // the print does not have.
      ["_le petit samaritain_ pour\nBeugniet", "_le petit Samaritain_ pour\nBeugniet", 1],
      ["du plafond de l'Hôtel de ville.»", "du plafond de l'Hôtel de ville.", 1],
      // The brace that gathers four pictures under one sum in the account of 1853 (marché avec Weill): layout.
      ["_Vue de Tanger_..........................................}\n", "_Vue de Tanger_..........................................\n", 1],
      ["_Marchand d'oranges_.....................................}1.500\n", "_Marchand d'oranges_..................................... 1.500\n", 1],
      ["_Saint Thomas_...........................................}\n", "_Saint Thomas_...........................................\n", 1],
      ["_La Fiancée d'Abydos_...............................}\n", "_La Fiancée d'Abydos_...............................\n", 1],
    ],
  },
  {
    title: "Tome troisième",
    gutenberg: 54600,
    sha256: "2e896546d45be1fff90a33ebfa0376b3936c9a4d22c0c4959f9f4c9f7c23432c",
    html: { url: "https://gutenberg.pglaf.org/cache/epub/54600/pg54600-images.html", name: "fr/gutenberg/pg54600-images.html", sha256: "c51b596ceb84bf7cedad0c15b2dbbf7ce4ba1c66bd88e3dda1384721e50e3097" },
    start: "\nJOURNAL\n\nDE\n\nEUGÈNE DELACROIX\n",
    end: "\nFIN DU TOME TROISIÈME.",
    notes: 550,
    columnMarks: 13,
    plates: 0,
    // Three footnotes the .txt runs into the one before, garbling their labels ("[\nF3]" for [93], "[\nF08]" for
    // [108], "[\nF25]" for [425]).
    noteErrata: [
      ["secrétaire. [\nF3] _Feuillet de Couches._", "secrétaire.\n\n[93] _Feuillet de Couches._", 1],
      ["président de Cour. [\nF08] _Chartes-Auguste Schüler_", "président de Cour.\n\n[108] _Chartes-Auguste Schüler_", 1],
      ["p. 258 et suiv. [\nF25] Du livre déjà cité", "p. 258 et suiv.\n\n[425] Du livre déjà cité", 1],
      // The second paragraph of the footnote on Dr Rayer, which the .txt sets among the entries, after the one that
      // calls it: it goes back to its footnote.
      [
        "docteur[381].\n\nDelacroix, depuis longtemps déjà, était atteint d'une affection du\nlarynx, qui le condamnait fréquemment au repos et à l'isolement.\n",
        "docteur[381].\n",
        1,
      ],
      [
        "Faculté\nde médecine.\n",
        "Faculté\nde médecine.\n\nDelacroix, depuis longtemps déjà, était atteint d'une affection du\nlarynx, qui le condamnait fréquemment au repos et à l'isolement.\n",
        1,
      ],
    ],
    // The footnote whose HTML runs on into the entry after it.
    overrun: [381],
    // The calls of the twelve footnotes neither file has (1855).
    lost: [37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48],
    breaks: 499,
    reopened: 18,
    closed: 0,
    opened: 0,
    errata: [
      // The transcription's misreadings, each where the OCR of two scans of this printing (archive.org
      // journaldeeugnede03dela and journaleugnede03dela) reads the word the sense calls for.
      ["la\nvoit tons les jours", "la\nvoit tous les jours", 1],
      ["n'écrire nies impressions", "n'écrire mes impressions", 1],
      ["Rien ne nie parle", "Rien ne me parle", 1],
      ["aptes le déluge", "après le déluge", 1],
      ["en bien ou en niai", "en bien ou en mal", 1],
      ["toujours les pins\néloignées", "toujours les plus\néloignées", 1],
      ["avilissement des aines", "avilissement des âmes", 1],
      ["dans vin lieu qui", "dans un lieu qui", 1],
      ["à mie simplicité", "à une simplicité", 1],
      ["Bornéo au tombeau", "Roméo au tombeau", 1],
      ["Je lais route", "Je fais route", 1],
      ["à Ivanhoë tes chevaux", "à Ivanhoë les chevaux", 1],
      // The dash after an entry's date, or between two notes, that the transcription types with a hyphen too many.
      ["18 _mars._---Je ne puis", "18 _mars._--Je ne puis", 1],
      ["bordure noire.---L'esquisse", "bordure noire.--L'esquisse", 1],
      // The essay of Poe he copies, with a quotation inside it, which the print closes with the one mark (1857).
      ["proportions._» (Edgar Poë.)", "proportions._» » (Edgar Poë.)", 1],
    ],
    // The paragraphs of the letters he copies (to Mme de Forget, 23 septembre 1855; …), which the print sets with no
    // mark of their own.
    continues: [
      "J'ai traversé Paris en revenant du Périgord",
      "J'ai plus d'une fois envié votre calme",
      "Je vous conterai mes impressions de Baden",
      "Je n'ose vous prier de me répondre",
      // To Mme de Forget, 13 octobre 1855.
      "Nous nous raconterons tous nos accidents",
      "Je vais reprendre ma vie de Paris",
    ],
  },
];

/** The headings the journal is cut at: a year, or one of the two notebooks of 1832. */
const NOTEBOOKS = { "VOYAGE AU MAROC": "Voyage au Maroc", "VOYAGE EN ESPAGNE": "Voyage en Espagne" };
const headingLabel = (line) => (/^1[89]\d\d$/.test(line) ? line : NOTEBOOKS[line] ?? null);

/**
 * The mark an account sets in a column of figures where it has no figure to give (« 200 » », "6 fr. "", ". " fr. 15
 * sous"): table layout, not a quotation mark, so it goes, with the spaces before it.
 */
const COLUMN_MARK = /(?<=[\d.])[ \t]+[»"](?=[ \t]*(?:$|fr\.))/gm;

/** One volume's journal, its footnotes gone and its errata applied: the text from its first heading to its last line. */
export function volumeBody(text, html, volume) {
  const raw = text.replace(/\r\n?/g, "\n");
  const start = raw.indexOf(volume.start);
  const end = raw.indexOf(volume.end, start);
  if (start < 0 || end < 0) throw new Error(`${ID}: the journal's start or end is not found in Gutenberg #${volume.gutenberg}`);
  const what = `${ID}: Gutenberg #${volume.gutenberg}`;
  const noted = applyErrata(raw.slice(start + volume.start.length, end), volume.noteErrata ?? [], what);
  const { text: body, notes } = dropFootnotes(noted, footnotesOf(html), what, { absent: volume.absent, overrun: volume.overrun, lost: volume.lost });
  if (notes !== volume.notes) throw new Error(`${what} has ${notes} footnotes, not ${volume.notes}`);
  const first = body.search(/\n1[89]\d\d\n/);
  let columns = 0;
  let plates = 0;
  const out = applyErrata(body.slice(first + 1), volume.errata, what)
    .replace(COLUMN_MARK, () => {
      columns++;
      return "";
    })
    .replace(/^\[Illustration[^\]]*\]\n/gm, () => {
      plates++;
      return "";
    });
  if (plates !== volume.plates) throw new Error(`${what}: ${plates} illustrations, not ${volume.plates}`);
  if (columns !== volume.columnMarks) throw new Error(`${what}: ${columns} marks in the columns of an account, not ${volume.columnMarks}`);
  return out;
}

/** One volume's sections [{ label, book, paragraphs }], from its .txt and its HTML. */
export function volumeSections({ text, html }, volume) {
  const body = volumeBody(text, html, volume);
  return readJournal(body, {
    id: ID,
    volume: `Gutenberg #${volume.gutenberg}`,
    book: volume.title,
    headings: headingsOf(body, headingLabel),
    breaks: volume.breaks,
    closed: volume.closed,
    opened: volume.opened,
    continues: volume.continues,
    setApart: volume.setApart,
  });
}

/** The journal's sections [{ label, book, paragraphs }], volume by volume. */
export const sectionsOf = (sources) => VOLUMES.flatMap((volume, v) => volumeSections(sources[v], volume));

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Journal of Eugène Delacroix",
  language: "fr",
  author: "Eugène Delacroix",
  category: "memoirs-letters",
  yearLabel: "1893–1895",
  description: "De 1822 à 1863, le peintre note ses journées de travail, ses tableaux et ses comptes, ses lectures, la musique de Chopin et de Mozart, ses voyages au Maroc et en Espagne, et ses pensées sur la couleur et sur le beau.",
  books: VOLUMES.map((volume, v) => ({
    title: volume.title,
    load: async (helpers) => {
      const text = await gutenbergText(helpers, volume.gutenberg, volume.sha256);
      const html = pinned(await helpers.fetchWeb(volume.html.url, volume.html.name), volume.html.sha256, `${ID}: the HTML of Gutenberg #${volume.gutenberg}`);
      return { text, html };
    },
    units: (source, helpers) => {
      const sections = volumeSections(source, volume);
      const units = journalUnits(sections, helpers, { id: ID, reopened: volume.reopened, dashReopened: volume.dashReopened, books: [volume.title], continues: volume.continues }).map(({ book, ...unit }) => unit);
      console.log(`${ID}: ${volume.title}, ${units.length} passages`);
      return units;
    },
  })),
};
