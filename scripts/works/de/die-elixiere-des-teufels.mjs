// Die Elixiere des Teufels, E. T. A. Hoffmann (1776–1822): "Die Elixiere des Teufels. Nachgelassene Papiere des
// Bruders Medardus eines Capuziners", Berlin: Duncker und Humblot, 1815 and 1816, in two volumes, the novel's first and
// only lifetime edition; its two books are the two volumes, "Erster Band" and "Zweiter Band", as the text heads them.
//
// Source: the Deutsches Textarchiv's TEI files hoffmann_elixiere01_1815 and hoffmann_elixiere02_1816 (copies: SBB-PK,
// 19 ZZ 4977-1 and -2), read from its core-corpus Belletristik ZIP of 10 February 2026, which scripts/works/de/_dta.mjs
// pins by SHA-256, each file pinned besides (VOLUMES). The DTA read them by OCR and had native speakers correct them
// against the print under its transcription rules; its XML is CC BY-SA 4.0, credited (`credit`). Edition: Hoffmann
// published the novel once; Gutenberg's #76360 is a 1908 popular edition with an editor's introduction and is not used.
//
// Cleaning: _dta.mjs applies the German works' spelling rule (ſ becomes s, the small e over a vowel ä, ö or ü, a word
// broken at a line's end joined); the print's spelling and punctuation stay ("seyn", "Capuziner", "Mahler"), and so do
// its own slips ("Riterthum", "augezogen", "schaumt"), and the print's apostrophe, keyed straight, is the curved one. The
// DTA's corrections of misprints are taken (its <corr> over its <sic>), except three that are forms of the time, kept as
// printed: "aszetischen", "Einzelnheiten" and "Urtel" (VOLUMES' `fixes`). The second volume repeats the opening „ at
// the start of every line of a long quotation (Medardus' statements to the judge, the painter's words in the prison):
// those 181 marks go (dropRepeatedMarks), as _dta.mjs takes out the ones inside a broken word; a mark that opens a
// quotation of its own at a line's start stays. Errata (VOLUMES' `errata`), each read on the DTA's page images, which
// are open to scripts at /media/images/: the first volume's own list of misprints ("Druckfehler", after the preface),
// made where it says and then left out (its fourth the DTA has already made); the transcription's slips (the words
// "frei!“" it leaves out, an ellipsis it reads as a full stop, "Doppellgänger" for the print's "Doppeltgänger", and two
// opening marks the print sets damaged, which it keys as commas); the print's space before an exclamation mark, twice;
// and the quotation marks the print leaves out where a speech ends before the narrative or another speech goes on in the
// same paragraph, or where one begins with no mark after another (17 marks), and one it sets the wrong way up, without
// which grouping would read the narrative after them as speech. The mark that ends Aurelie's letter, whose paragraphs the print never opens with
// „, stays as printed, unpaired (`orphans`).
//
// Line breaks (scripts/works/de/_line-breaks.mjs): a "ck" the print breaks at a line's end as "k-k" is spelt as it
// spells it within a line ("Entdek-" / "kung": "Entdeckung"; ckAtBreaks).
//
// Left out: the title pages; the heading over the text ("Die Elixiere des Teufels.") and the volumes' headings, which
// name the books; the list of misprints; the line that ends the first volume ("Ende des ersten Theils."); the
// publishers' advertisements after each volume. Kept: everything of the novel, its fictional editor's pieces among
// them, the "Vorwort des Herausgebers", his two notes in the second volume and Pater Spiridion's postscript.
//
// Sections: the editor's preface and each Abschnitt, labelled with its heading and the title the print sets under it
// ("Erster Abschnitt, Die Jahre der Kindheit und das Klosterleben"), and the pieces the second volume sets under an
// Abschnitt's heading of their own ("Zweiter Abschnitt, Eingeschaltete Anmerkung des Herausgebers"; "Dritter Abschnitt,
// Nachtrag des Paters Spiridion, Bibliothekar des Capuzinerklosters zu B."). The heading of the painter's parchment
// finishes the sentence of the note before it ("Es folgt nunmehr, statt der Fortsetzung der Geschichte," / "das
// Pergamentblatt des alten Mahlers."): its words end the note, and label the section after it as printed, in lower case.
//
// Passages: each section grouped by sectionUnits below (groupBlocks, which cuts a sentence longer than a card at its
// clauses, after a comma where no ; or : will do, and joins a fragment too short for a passage to a neighbour); a passage
// never runs across one of the five rules that part the parchment's pieces (`breakBefore`). The heading of Aurelie's
// letter is a line of its own. Nothing is left out: groupBlocks reads every passage back against the text and throws
// otherwise.
//
// The DTA prose reader below (fixTei … sectionUnits) is shared with der-sandmann, aus-dem-leben-eines-taugenichts,
// undine and die-schwarze-spinne.

import { groupBlocks, proseBlock, verseBlock } from "../../lib/sources/prose-verse.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { dtaTei, sections, teiDocument } from "./_dta.mjs";
import { ckAtBreaks, wordsAtBreaks } from "./_line-breaks.mjs";

// ── Prose from the DTA ───────────────────────────────────────────────────────────────────────────────────────────
// Der Sandmann, Aus dem Leben eines Taugenichts, Undine and Die schwarze Spinne read theirs with these too.

/**
 * Replacements made in a TEI file before it is read, [as the file has it, as read, how many times (1 if not given)]:
 * a paragraph the DTA ends inside a word, a correction of the DTA's that is no misprint. Throws unless each is found
 * exactly that many times, so that a changed file is read again before its fixes are.
 */
export function fixTei(xml, fixes, what) {
  let out = xml;
  for (const [from, to, times = 1] of fixes) {
    const found = out.split(from).length - 1;
    if (found !== times) throw new Error(`${what}: "${from.slice(0, 60)}" is in the TEI file ${found} times, not ${times}`);
    out = out.replaceAll(from, to);
  }
  return out;
}

/**
 * Errata to the text as read, [as read, as printed or meant, how many times (1 if not given)]: `apply(text)` makes them
 * in one paragraph or line, and `check()` throws unless each was made exactly that many times over the whole work, so
 * that none is lost when the source or the reading changes.
 */
export function errataFor(errata, what) {
  const made = errata.map(() => 0);
  return {
    apply: (text) =>
      errata.reduce((out, [from, to], i) => {
        const found = out.split(from).length - 1;
        made[i] += found;
        return found ? out.replaceAll(from, to) : out;
      }, text),
    check: () =>
      errata.forEach(([from, , times = 1], i) => {
        if (made[i] !== times) throw new Error(`${what}: the erratum "${from}" was made ${made[i]} times, not ${times}`);
      }),
  };
}

/** The print's apostrophe, which the DTA keys as a straight mark in some files: the curved one (’), as the German works set it. */
export const curlyApostrophes = (text) => text.replace(/'/g, "’");

/**
 * A heading as a label: without its final full stop ("Erster Abschnitt." → "Erster Abschnitt"), unless the stop ends
 * an initial ("zu B."), its blanks collapsed.
 */
export const headingLabel = (heading) => heading.replace(/\s+/g, " ").trim().replace(/(?<!(?:^| )\p{Lu})\s*\.$/u, "");

/**
 * Removes the „ an older print repeats at the start of each line of a long quotation (the second volume of the
 * Elixiere sets the hero's statements to the judge so): the mark that opens a printed line which carries on a
 * quotation from the line before (that line ends inside one: no closing mark follows its last „, its own repeated mark
 * or the one that opens the quotation), unless the line opens a paragraph, where a speech that runs on over several
 * paragraphs opens again. A mark that opens a quotation of its own at a line's start is kept, after a line that closes
 * its quotation ("„Ach nein,“ sagte sie …," / "„es war nur eine Rose"); _dta.mjs's `lineQuotes: "drop"` would take one
 * out where the block has a quotation the print forgot to close. Returns the TEI and how many marks went.
 */
export function dropRepeatedMarks(xml) {
  const segments = xml.split("<lb/>");
  /** A printed line's text: its words without the markup, running heads, signatures and catchwords. */
  const textOf = (segment) => segment.replace(/<fw\b[\s\S]*?<\/fw>/g, "").replace(/<[^>]+>/g, "").trim();
  let removed = 0;
  let previous = "";
  const out = segments.map((segment) => {
    const text = textOf(segment);
    if (!text) return segment;
    // The markup before the line's first word: a paragraph opened there keeps its mark.
    const lead = /^(?:\s|<fw\b[\s\S]*?<\/fw>|<[^>]+>)*/.exec(segment)[0];
    const opensParagraph = /<p\b/.test(lead);
    const i = previous.lastIndexOf("„");
    const endsInside = i >= 0 && !/[“”‟]/.test(previous.slice(i));
    let result = segment;
    if (text.startsWith("„") && !opensParagraph && endsInside && segment.slice(lead.length).startsWith("„")) {
      result = lead + segment.slice(lead.length + 1);
      removed++;
    }
    previous = text;
    return result;
  });
  return { xml: out.join("<lb/>"), removed };
}

/**
 * A DTA file read as _dta.mjs reads it (teiDocument), after its fixes (fixTei), with each printed rule a `break`
 * block, for the module to take as a scene break or an ornament. `sha256` pins the file. `ck`: the print spells "ck"
 * within its lines, so that its "k-k" at a line's end is "ck" too (ckAtBreaks in scripts/works/de/_line-breaks.mjs; not
 * Bunte Steine, which breaks "Rük-" / "kunft"). The words a line's end breaks that are one ("den-" / "noch") are read as
 * one (wordsAtBreaks).
 */
export function readDta(xml, { what, sha256, fixes = [], repeatedMarks = 0, ck = false }) {
  pinned(xml, sha256, what);
  let fixed = wordsAtBreaks((ck ? ckAtBreaks : (text) => text)(fixTei(xml, fixes, what)));
  if (repeatedMarks) {
    const dropped = dropRepeatedMarks(fixed);
    if (dropped.removed !== repeatedMarks) throw new Error(`${what}: ${dropped.removed} repeated quotation marks at lines' starts, not ${repeatedMarks}`);
    fixed = dropped.xml;
  }
  return teiDocument(fixed, { milestones: "break" });
}

/** A scene break, as `read` gives it in scenesOf. */
export const BREAK = Symbol("break");

/**
 * A run of the DTA's blocks as scenes, each a list of blocks for groupBlocks (scripts/lib/sources/prose-verse.mjs).
 * `read(block)` gives a block's reading: { text } for a paragraph of running prose (`line: true` for one the print sets
 * on a line of its own), { lines } for verse, BREAK for a printed rule between two scenes, or null to leave it out.
 * What parts a block from the one before it: a space between two paragraphs, a line break before or after verse or a
 * line of its own, a blank line between two stanzas. Scenes left empty (a rule under a heading or at a section's end)
 * go.
 */
export function scenesOf(blocks, read, what) {
  const scenes = [[]];
  let previous = null;
  for (const block of blocks) {
    const reading = read(block);
    if (reading === null) continue;
    if (reading === BREAK) {
      scenes.push([]);
      previous = null;
      continue;
    }
    const scene = scenes.at(-1);
    // A word broken across two blocks keeps its ¬ (_dta.mjs counts them in stats.strayHyphens): the module joins them.
    if ([reading.text, ...(reading.lines ?? [])].some((t) => t?.includes("¬"))) throw new Error(`${what}: a word broken across two blocks: "${(reading.text ?? reading.lines.join(" / ")).slice(-60)}"`);
    if (reading.lines) {
      const lines = reading.lines.map((line) => line.replace(/\s+/g, " ").trim()).filter(Boolean);
      if (!lines.length) throw new Error(`${what}: an empty stanza`);
      scene.push(verseBlock(lines, previous?.verse ? "\n\n" : "\n"));
      previous = { verse: true };
    } else {
      const text = reading.text.replace(/\s+/g, " ").trim();
      if (!text) throw new Error(`${what}: an empty paragraph`);
      scene.push(proseBlock(text, previous && (previous.verse || previous.line || reading.line) ? "\n" : " "));
      previous = { line: Boolean(reading.line) };
    }
  }
  return scenes.filter((scene) => scene.length);
}

/**
 * A quotation inside another, while a scene is grouped: groupProse follows one level of „…“ only, so where a passage
 * cut a quotation inside another it would close and reopen the outer one alone, and an inner “ would close the outer
 * one. So the inner quotations are set in marks of other styles while the scene is grouped, which groupBlocks closes
 * and reopens as inner styles inside the marks groupProse adds (`inner`): a single „ … “ inside an open quotation in
 * the reversed guillemets »…«, which German closes a sentence with as it does with “, and the doubled „„ … ““ some
 * prints set for one (Die schwarze Spinne, the Elixiere; once spaced, “ “) in the corner marks 「…」 (no German text
 * has either). A paragraph opens outside any quotation, as groupProse reads it (one that carries a speech on opens
 * with its „ again), so its first „ opens the outer one; a closing mark with no quotation open in the paragraph closes
 * one the paragraph carries on, and stays. Each mark set so is kept as the print has it (`marks`), and set back in its
 * place after grouping (printedMarks).
 */
const INNER = { "„": "»", "“": "«", "„„": "「", "““": "」", "“ “": "」" };
/** The marks grouping adds for an inner quotation at a cut, as the print sets them. */
const ADDED_BACK = { "»": "„", "«": "“", "「": "„„", "」": "““" };
const INNER_STYLES = ["reversed", "corner"];
const ENCODED = /[»«「」]/g;

/**
 * U+E07F (private use): a closing mark whose quotation the print never opens and that carries on no quotation from the
 * paragraph before (the end of a letter whose paragraphs the print never opens with „), while the text is grouped.
 * groupProse would read the paragraph as carrying a quotation on and open each of its passages with „; so the mark is
 * no mark while it is grouped (shieldOrphans), and the passage keeps it unpaired, as the print has it.
 */
const ORPHAN = "\uE07F";

/**
 * The text with the closing mark that ends each of `orphans` (the words before it and the mark, as read) set as ORPHAN
 * while the text is grouped; `used` counts each found.
 */
export function shieldOrphans(text, orphans, used) {
  return orphans.reduce((out, snippet, i) => {
    if (!out.includes(snippet)) return out;
    if (!snippet.endsWith("“")) throw new Error(`shieldOrphans: "${snippet}" does not end with “`);
    used[i] = (used[i] ?? 0) + out.split(snippet).length - 1;
    return out.replaceAll(snippet, `${snippet.slice(0, -1)}${ORPHAN}`);
  }, text);
}

/** A scene's blocks with their inner quotations' marks encoded, and the marks as printed, in order (see INNER). */
function nestedQuotes(scene, what) {
  const marks = [];
  const blocks = scene.map((block) => {
    if (/[»«「」]/.test(block.text)) throw new Error(`${what}: a text with » « 「 or 」: "${block.text.slice(0, 60)}"`);
    let depth = 0;
    const inner = (mark) => {
      marks.push(mark);
      return INNER[mark];
    };
    const text = block.text.replace(/„„|““|“ “|[„“”‟]/g, (mark) => {
      if (mark === "„„") {
        depth += 1;
        return inner(mark);
      }
      if (mark === "““" || mark === "“ “") {
        depth = Math.max(depth - 1, 0);
        return inner(mark);
      }
      if (mark === "„") return ++depth >= 2 ? inner(mark) : mark;
      if (depth === 0) return mark;
      if (depth-- >= 2) {
        if (mark !== "“") throw new Error(`${what}: a quotation inside another closed with ${mark}: "${block.text.slice(0, 60)}"`);
        return inner(mark);
      }
      return mark;
    });
    return { ...block, text };
  });
  return { blocks, marks };
}

/**
 * The units grouped from nestedQuotes' blocks with the inner quotations' marks set back: inside each unit's own text
 * the print's, in order, and in the marks grouping added at its ends (`opens`, `closes`) the print's style for them.
 */
function printedMarks(units, marks, what) {
  let k = 0;
  const back = (text) => text.replace(ENCODED, (mark) => ADDED_BACK[mark]);
  const out = units.map((unit) => {
    const [opens, closes] = [unit.opens ?? "", unit.closes ?? ""];
    const body = unit.text.slice(opens.length, unit.text.length - closes.length).replace(ENCODED, (mark) => {
      if (k >= marks.length || INNER[marks[k]] !== mark) throw new Error(`${what}: an inner quotation mark out of place: "${unit.text.slice(0, 60)}"`);
      return marks[k++];
    });
    return { ...unit, text: back(opens) + body + back(closes), ...(opens ? { opens: back(opens) } : {}), ...(closes ? { closes: back(closes) } : {}) };
  });
  if (k !== marks.length) throw new Error(`${what}: ${marks.length - k} inner quotation marks not set back`);
  return out;
}

/**
 * A section's scenes (scenesOf) as units { section, text, joinBefore?, opens?, closes?, breakBefore? }: each scene
 * grouped apart with groupBlocks, which cuts a sentence longer than a card at its clauses (after a comma where no ; or :
 * will do), joins a fragment too short for a passage to a neighbour, reads every passage back against the text and
 * throws if anything would be left out; the first unit of each scene after the first opens after a hard break
 * (`breakBefore`), which no merge crosses (reviewable in scripts/lib/review.mjs).
 */
export function sectionUnits(scenes, helpers, { section, what, ...options }) {
  return scenes.flatMap((scene, k) => {
    const where = `${what}: ${section}`;
    const { blocks, marks } = nestedQuotes(scene, where);
    const units = groupBlocks(blocks, helpers, { what: where, quoteStyle: "low", inner: INNER_STYLES, commas: true, fragments: "before", ...options });
    return printedMarks(units, marks, where).map((unit, i) => ({
      section,
      ...unit,
      text: unit.text.replaceAll(ORPHAN, "“"),
      ...(k > 0 && i === 0 ? { breakBefore: true } : {}),
    }));
  });
}

// ── Die Elixiere des Teufels ─────────────────────────────────────────────────────────────────────────────────────

const ID = "die-elixiere-des-teufels";

/**
 * The two volumes: their books' titles, their TEI files and digests (pinned besides the ZIP's), the fixes made in the
 * TEI, the errata made in the text as read, how many marks the print repeats at the start of a quotation's lines
 * (dropRepeatedMarks), and the heading each volume's chapters sit under.
 */
export const VOLUMES = [
  {
    title: "Erster Band",
    dirName: "hoffmann_elixiere01_1815",
    sha256: "2801c9abb7bdab80d4a429fbeb4621300ef130c96ab3f06d7c841cb7167023a5",
    volume: "Erster Band.",
    fixes: [
      // Two of the DTA's corrections that mend no misprint: forms of the time, which the print spells so.
      ["<choice><sic>aszetiſchen</sic><corr>asketiſchen</corr></choice>", "aszetiſchen"],
      ["<choice><sic>Einzelnheiten</sic><corr>Einzelheiten</corr></choice>", "Einzelnheiten"],
    ],
    // The volume's own list of misprints ("Druckfehler", after the editor's preface), each found where the list says
    // (page and line); its fourth, "Zunge statt Zusge" (p. 209), the DTA has already made. The list writes its first
    // correction "Purpurſchimmmer", with a misprint of its own.
    errata: [
      ["wie im Purpurhimmel des", "wie im Purpurschimmer des"],
      ["des geistlichen Prinzips", "des geistigen Prinzips"],
      ["mein Leben lieb war", "mein Leben feil war"],
      ["des Barons V. im Gebürge", "des Barons F. im Gebürge"],
      ["um bald wieder einzuschlafen", "um nicht bald wieder einzuschlafen"],
      ["indem es entsetzende heulende", "indem es entsetzliche heulende"],
      ["und die nur der ihr einwohnende", "und die nun der ihr einwohnende"],
      ["Vernichtungsabende", "Vermählungsabende"],
      // Quotation marks the print leaves out or sets the wrong way up, each read on the page image: the opening mark of
      // a speech it closes (p. 44), the closing mark of a speech the narrative goes on after in the same paragraph (pp.
      // 64, 112, 240, 257, 322), and a closing mark set as an opening one (p. 175).
      ["werden könnte.“ — Es geziemt", "werden könnte.“ — „Es geziemt"],
      ["der heilige Antonius! — Als ich", "der heilige Antonius!“ — Als ich"],
      ["und sie herschickte? — Ohne mich", "und sie herschickte?“ — Ohne mich"],
      ["ohnmächtigen Narren.„ —", "ohnmächtigen Narren.“ —"],
      ["Leibesbewegungen begleite. „Apage", "Leibesbewegungen begleite.“ „Apage"],
      ["darf Blut trinken. — Ich fühlte", "darf Blut trinken.“ — Ich fühlte"],
      ["das ist unerhört, erscholl", "das ist unerhört,“ erscholl"],
      // The print's space before an exclamation mark, which the transcription keeps here and in the second volume once.
      ["Jesus Christus !“", "Jesus Christus!“"],
    ],
    orphans: [],
    // The line that ends the volume.
    leftOut: ["Ende des ersten Theils."],
    lines: [],
    repeatedMarks: 0,
  },
  {
    title: "Zweiter Band",
    dirName: "hoffmann_elixiere02_1816",
    sha256: "51d863a1e4688cba31dda305942c847b2e3ba05671ca1744e64d800eb2b9a23b",
    volume: "Zweiter Band.",
    fixes: [
      // A correction of the DTA's that mends no misprint: "Urtel" is the form of the time.
      ["<choice><sic>Urtel</sic><corr>Urteil</corr></choice>", "Urtel"],
    ],
    errata: [
      // The transcription's slips, each read on the page image: two words and a mark it leaves out (p. 67: "Sie sind frei
      // !“", the print spacing the mark), an ellipsis it reads as a full stop and one it leaves out (p. 147), a letter it
      // misreads (p. 152), and two opening marks the print sets damaged, which it keys as commas (pp. 165, 176).
      ["Sie sind — Es schwirrte", "Sie sind frei!“ — Es schwirrte"],
      ["Bräutigam! . komm komm aufs Dach", "Bräutigam! ... komm ... komm aufs Dach"],
      ["meinen Doppellgänger", "meinen Doppeltgänger"],
      ["Schönfeld ..., Pietro Belcampo", "Schönfeld ... „Pietro Belcampo"],
      ["Dein Appetit ...,Halten", "Dein Appetit ...“ „Halten"],
      // Quotation marks the print leaves out, each read on the page image: the opening mark of a speech it closes (pp.
      // 25, 64, 112), and the closing mark of a speech another speech or the narrative goes on after in the same
      // paragraph (pp. 120, 144, 176, 177, 222, 352, 371).
      ["der ...“ Gemach, gemach", "der ...“ „Gemach, gemach"],
      ["und nun?“ — Halt ein", "und nun?“ — „Halt ein"],
      ["mochte.“ — Ach, mein Freund, mein Geliebter", "mochte.“ — „Ach, mein Freund, mein Geliebter"],
      ["wo ist das schöne Bild! — Die Mutter", "wo ist das schöne Bild!“ — Die Mutter"],
      ["Wahnsinn des Mönchs verstellt sey. —", "Wahnsinn des Mönchs verstellt sey.“ —"],
      ["errettet worden bin! — „Ey", "errettet worden bin!“ — „Ey"],
      ["das Fest unserer Liebe feiern. Francesko", "das Fest unserer Liebe feiern.“ Francesko"],
      ["daß der Mörder nicht entkomme, rief", "daß der Mörder nicht entkomme,“ rief"],
      ["ora pro nobis — Ich schaute", "ora pro nobis“ — Ich schaute"],
      ["ist nicht mehr fern, sprach die Gestalt", "ist nicht mehr fern,“ sprach die Gestalt"],
      // The print's space before an exclamation mark (see the first volume).
      ["ich liebe Dich ! —", "ich liebe Dich! —"],
    ],
    // The mark that ends Aurelie's letter, whose paragraphs the print never opens with „.
    orphans: ["verhängnißvoller Stunde ꝛc.“"],
    leftOut: [],
    // The heading of Aurelie's letter, which the print sets on a line of its own.
    lines: ["Aurelie an die Aebtißin des Cisterzienser Nonnenklosters zu ...."],
    repeatedMarks: 181,
  },
];

/** What the volumes print besides the novel: the title over the text, the list of misprints (made as errata). */
const LEFT_OUT = { title: "Die Elixiere des Teufels.", misprints: "Druckfehler." };
/**
 * The heading whose words the sentence before it runs on into: the editor's note in the second volume ends "Es folgt
 * nunmehr, statt der Fortsetzung der Geschichte," and the heading of the parchment, in lower case, finishes the
 * sentence. Its words end the note, and name the section after it.
 */
const RUN_ON_HEADING = "das Pergamentblatt des alten Mahlers.";

/**
 * One volume's sections, [{ label, scenes }] in reading order: the editor's preface, and each Abschnitt, labelled with
 * its heading and the title the print sets under it ("Erster Abschnitt, Die Jahre der Kindheit und das
 * Klosterleben"), and the pieces the second volume sets under an Abschnitt's heading of their own ("Zweiter
 * Abschnitt, Eingeschaltete Anmerkung des Herausgebers").
 */
export function readVolume(xml, volume) {
  const what = `${ID}: ${volume.dirName}`;
  const doc = readDta(xml, { what, sha256: volume.sha256, fixes: volume.fixes, repeatedMarks: volume.repeatedMarks, ck: true });
  const errata = errataFor(volume.errata, what);
  const orphans = [];
  const left = [];
  /** A paragraph or line as read: its errata made, its orphan marks shielded, its apostrophes the print's. */
  const reading = (text) => curlyApostrophes(shieldOrphans(errata.apply(text), volume.orphans, orphans));
  const out = [];
  let misprints = 0;
  for (const run of sections(doc.body)) {
    const [top, band, chapter, piece] = run.path;
    const blocks = run.blocks.filter((block) => block.kind !== "break");
    if (top === LEFT_OUT.misprints) {
      if (!blocks.length || blocks.some((block) => !block.within?.includes("list"))) throw new Error(`${what}: the list of misprints is not a list`);
      misprints = blocks.length;
      continue;
    }
    if (!blocks.length) continue;
    let label;
    let argument = null;
    if (top === "Vorwort des Herausgebers.") label = headingLabel(top);
    else if (top === LEFT_OUT.title && band === volume.volume && chapter && !piece) {
      // The title the print sets under the Abschnitt's heading: marked as such in the first volume, a paragraph of its
      // own in the second.
      const first = blocks[0];
      if (first.kind !== "p" || first.text.length > 60 || !/\.$/.test(first.text)) throw new Error(`${what}: ${chapter} opens on no title: "${first.text?.slice(0, 60)}"`);
      argument = first;
      label = `${headingLabel(chapter)}, ${headingLabel(first.text)}`;
    } else if (top === LEFT_OUT.title && band === volume.volume && chapter && piece) label = `${headingLabel(chapter)}, ${headingLabel(piece)}`;
    else throw new Error(`${what}: text under ${JSON.stringify(run.path)}`);
    if (out.some((section) => section.label === label)) throw new Error(`${what}: ${label} twice`);
    const scenes = scenesOf(
      run.blocks,
      (block) => {
        if (block === argument) return null;
        if (block.kind === "break") return BREAK;
        if (block.kind === "p" && volume.leftOut.includes(block.text)) {
          left.push(block.text);
          return null;
        }
        if (block.kind === "p") return { text: reading(block.text), line: volume.lines.includes(block.text) };
        if (block.kind === "lg") return { lines: block.lines.map(reading) };
        throw new Error(`${what}: a ${block.kind} block in ${label}`);
      },
      `${what}: ${label}`,
    );
    out.push({ label, scenes });
  }
  errata.check();
  if (left.join("|") !== volume.leftOut.join("|")) throw new Error(`${what}: left out ${JSON.stringify(left)}, not ${JSON.stringify(volume.leftOut)}`);
  volume.orphans.forEach((snippet, i) => {
    if (orphans[i] !== 1) throw new Error(`${what}: the orphan mark "${snippet}" found ${orphans[i] ?? 0} times, not once`);
  });
  if (volume === VOLUMES[0] && misprints !== 9) throw new Error(`${what}: the list of misprints has ${misprints} entries, not 9`);
  // The editor's note that runs on into the parchment's heading: the heading's words end it.
  const parchment = out.findIndex((section) => section.label.endsWith(headingLabel(RUN_ON_HEADING)));
  if (volume === VOLUMES[1]) {
    const note = out[parchment - 1]?.scenes.at(-1)?.at(-1);
    if (parchment < 1 || !note?.text.endsWith("statt der Fortsetzung der Geschichte,")) throw new Error(`${what}: no note runs on into "${RUN_ON_HEADING}"`);
    note.text = `${note.text} ${RUN_ON_HEADING}`;
  } else if (parchment >= 0) throw new Error(`${what}: the parchment in the first volume`);
  return out;
}

/**
 * The word whose full stop ends no sentence before the figure it numbers ("im Saal No. 10. erster Stock", "die Büchse No.
 * 3."), which German reads as ending one (`abbreviations`, scripts/lib/chunker.mjs).
 */
const ABBREVIATIONS = new Set(["no"]);

/** One volume's units: each section's scenes grouped (sectionUnits). */
function volumeUnits(xml, volume, helpers) {
  return readVolume(xml, volume).flatMap(({ label, scenes }) => sectionUnits(scenes, helpers, { section: label, what: ID, sentences: { abbreviations: ABBREVIATIONS } }));
}

export default {
  id: ID,
  title: "Die Elixiere des Teufels",
  englishTitle: "The Devil's Elixirs",
  language: "de",
  author: "E. T. A. Hoffmann",
  category: "novels",
  yearLabel: "1815–1816",
  description: "Der Kapuziner Medardus trinkt vom Elixier aus dem Nachlass des heiligen Antonius, flieht aus dem Kloster in die Welt, wird zum Mörder und von seinem Doppelgänger verfolgt, bis er nach der Buße in Rom und Aureliens Tod in sein Kloster zurückkehrt.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${VOLUMES[0].dirName}` },
  books: VOLUMES.map((volume) => ({
    title: volume.title,
    load: () => dtaTei("kernBelletristik", volume.dirName),
    units: (xml, helpers) => volumeUnits(xml, volume, helpers),
  })),
};
