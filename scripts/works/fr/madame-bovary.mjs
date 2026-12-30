// Madame Bovary, Gustave Flaubert (Revue de Paris, 1856; Michel Lévy frères, 1857).
//
// Source: Project Gutenberg #48359, "Œuvres complètes de Gustave Flaubert, tome 1 (of 8): Madame Bovary" (released 25
// February 2015, updated 24 October 2024, prepared by Claudine Corbasson and the Online Distributed Proofreading Team
// from page images of the Internet Archive's Canadian Libraries, archive.org oeuvrescomplt01flauuoft), the file
// fetchText caches as .cache/gutenberg/48359.txt, pinned by its SHA-256 (gutenbergText in
// scripts/lib/sources/gutenberg.mjs). Its title page reads "Édition définitive d'après les manuscrits originaux …
// Paris, A. Quantin, imprimeur-éditeur … 1885": the first volume of the Œuvres complètes, whose text Léon Dierx checked
// against Flaubert's manuscripts and the last editions he revised (Lévy 1857, Charpentier 1873, Lemerre 1874), as the
// publisher's note says. Edition: no proofread transcription of an edition Flaubert revised himself was found, and the
// Quantin text is the posthumous edition collated with them and with the manuscripts; it is also the edition of the
// other Flaubert novels in the corpus (Salammbô, L'Éducation sentimentale, Bouvard et Pécuchet). fr.wikisource's
// validated Conard text (1910) would serve equally. The transcribers mended a few printer's slips, which they list at
// the end.
//
// What is taken: Flaubert's dedication to Marie-Antoine-Jules Senard, his counsel at the trial (the address, the
// letter, his signature and its date), and the novel's three parts, from "Nous étions à l'étude" to "Il vient de
// recevoir la croix d'honneur.". This printing does not have the dedication to Louis Bouilhet that the first edition
// sets after Senard's letter: the page after the letter is blank and the novel follows (checked on the scan). Left out:
// the transcribers' notes ("Au lecteur", and the list of their corrections at the end), the frontispiece portrait and
// its caption, the title pages, the publisher's "Note de l'éditeur" (April 1885), the heading "MADAME BOVARY" over the
// first part, the lines that close the first two parts ("FIN DE LA PREMIÈRE PARTIE"), the closing "FIN", and the
// account of the trial the volume appends ("Réquisitoire, plaidoirie et jugement", the prosecutor's, counsel's and
// court's words, with the publisher's introduction and notes), which is not Flaubert's text.
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—); French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), in place of the transcription's unspaced marks and
// of the dashes it runs together with the words on either side. The print opens each paragraph or line of a quotation
// that runs over several (the councillor's speech at the comices, the Fanal de Rouen's report, père Rouault's letter)
// with a «, in the old way: each such mark becomes the » that carries a quotation on (the guillemet de suite), as
// French sets it now and as the corpus reads it. One erratum: the address of the dedication is set on the print's lines
// (the transcription runs its second and third into one).
//
// Lines set apart, as the print sets them: the dedication's address, its salutation, signature and date; the snatches
// of song and verse (Emma's barcarolle, the blind man's song); père Rouault's closing lines and Rodolphe's "Votre
// ami."; each is a line of its own, and the prose after them starts a line again. The letters, speeches and reports
// the print sets in small type are prose, each paragraph a paragraph.
//
// Sections: the dedication ("Dédicace"), then the chapters of the three parts, cited as French cites them, "Première
// partie, chapitre I".
//
// Grouping: groupCut (scripts/lib/sources/long-sentences.mjs) per chapter (and per scene, where a work's print leaves a
// wider space inside a chapter, the passage after it opening after a hard break, `breakBefore`, which no merge crosses;
// this one has none), which groups as groupProse does after cutting each sentence longer than a card at its clauses,
// after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour. No sentence
// ends inside a line set apart, nor inside a quotation inside another (groupProse closes and reopens only the outer
// one); lines set apart are grouped with those after them, and with the paragraph after them where they end no sentence
// (a salutation), so a passage never ends there. Flaubert's dash after a semicolon ("; — et") marks a pause, not an
// aside a later dash closes, and is read so where a long period is cut at its clauses. Nothing of the novel is left
// out: the module throws if anything would be. Each passage is then read back against the text, character by character
// (readBack), which proves that nothing is lost, repeated or changed, and gives it the text's own whitespace: the line
// breaks of the lines set apart and before the prose after them, which grouping joins with spaces, and the no-break
// spaces French sets. The only characters a passage may add are the guillemets grouping sets where it cuts a quotation,
// with their narrow no-break space, recorded as its `opens` and `closes`.
//
// The reader of these Gutenberg transcriptions (readWork, carriedSections, groupSection) is exported for the other
// Flaubert works, whose files are laid out alike (paragraphs between blank lines, the print's small type indented, its
// headings on lines of their own): trois-contes, l-education-sentimentale, salammbo and bouvard-et-pecuchet.

import { continuesAngle } from "../../lib/chunker.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { groupCut } from "../../lib/sources/long-sentences.mjs";

const ID = "madame-bovary";
const GUTENBERG = 48359;
const SHA256 = "b4fc9e486ef96f4b2f911b5d916781d3685dcac2aa8f71be2cbc37882ed35606";
const TITLE = "Madame Bovary";

// ── The Flaubert transcriptions ──────────────────────────────────────────────────────────────────────────────────

/**
 * U+2060 WORD JOINER, between a stop and the space after it inside a line set apart, or inside a quotation that stands
 * inside another, while the text is grouped, so that the sentence rules see no sentence end there. Taken out again
 * after grouping.
 */
const GLUE = "\u2060";
/**
 * U+2015 HORIZONTAL BAR, for a dash that follows a semicolon while the text is grouped. Flaubert sets a dash after a
 * semicolon for a pause ("dans la gorge ; — et, la bouche collée contre elle…"), never to open an aside that a later dash
 * closes, as groupCut reads a French dash inside a sentence; so where a period longer than a card holds two, it may
 * still be cut between them. Set back to the dash after grouping (the texts have no U+2015 of their own).
 */
const PAUSE = "\u2015";
/** U+001F UNIT SEPARATOR, where two paragraphs meet in the text the passages are read back against. */
const SEAM = "\u001F";
/**
 * U+02BF MODIFIER LETTER LEFT HALF RING, put after the space of a guillemet de suite the print sets before the dots of
 * words left out ("» ... Maintenant") while the text is grouped: groupCut knows a guillemet de suite by the word or
 * opening mark after it (continuesAngle in scripts/lib/chunker.mjs), and would read this one as closing the quotation
 * and reopen it before it. Taken out again after grouping.
 */
const SUITE = "\u02BF";
/** A guillemet de suite before dots: at a paragraph's or a line's start, or after the space lines are joined with. */
const SUITE_BEFORE_DOTS = /(^|[\n ])»([\u00A0\u202F])(?=[.…])/g;
/** A stop with any closing marks, before the space or line break and the rest of the text. */
const STOP = /([.!?…]+(?:[\u00A0\u202F]?[»”’)\]])*)([ \n])(?=\S)/g;
/** A text that ends a sentence: a stop and any closing marks. */
const ENDS = /[.!?…](?:[\u00A0\u202F]?[»”’)\]])*$/;
/** The kinds of paragraph whose lines are kept: lines set apart, and verse. */
const LINE_KINDS = new Set(["lines", "verse"]);
/** A block that looks like a heading: a Roman numeral alone, or short lines with no lower-case letter. */
const HEADING_LIKE = (lines) => lines.length <= 4 && lines.every((line) => !/\p{Ll}/u.test(line)) && /^[IVXLC]+\.?$|\p{Lu}{2}/u.test(lines.join(" "));

/** The transcription's typography as the print's: no _underscores_ for italics, and the dash for its "--". */
export const typography = (text) => text.replaceAll("_", "").replaceAll("--", "—");

/** A text's letters and figures alone. */
export const wordsOf = (text) => text.replace(/[^\p{L}\p{N}]/gu, "");

/** A scene break: the wider space the print leaves between two paragraphs of a chapter. */
export const BREAK = Symbol("break");

/** The text as blocks of lines between blank lines: [{ at (1-based line), gap (blank lines before it), lines }]. */
function blocksOf(lines) {
  const blocks = [];
  let block = null;
  let gap = 0;
  for (const [i, line] of lines.entries()) {
    if (line.trim() === "") {
      block = null;
      gap += 1;
    } else if (block) block.lines.push(line);
    else {
      blocks.push((block = { at: i + 1, gap, lines: [line] }));
      gap = 0;
    }
  }
  return blocks;
}

const trimmedLines = (block) => block.lines.map((line) => line.trim());

/** How many blocks from `b` hold the lines `heading`, trimmed and in order, and nothing more (0 when they do not). */
function headingAt(blocks, b, heading) {
  let k = 0;
  let n = 0;
  while (n < heading.length && blocks[b + k]) {
    const lines = trimmedLines(blocks[b + k]);
    if (lines.some((line, i) => line !== heading[n + i])) return 0;
    n += lines.length;
    k += 1;
  }
  return n === heading.length ? k : 0;
}

/**
 * The paragraph a block is ({ text, kind }), before its `before` is set: "prose", its lines joined, or the kind
 * `setApart` gives its first line, "lines" (set apart, each on a line of its own) or "verse" (each line a line, and a
 * stanza after another verse block). A block set flush left is prose; an indented one (the print's small type) is prose
 * too, unless `setApart` names it, and one of short lines only must be named, so that every run of lines is read on
 * purpose. French spacing is set line by line.
 */
function paragraphOf(block, { setApart, seen, where }) {
  const lines = trimmedLines(block);
  const spaced = (text) => frenchSpacing(typography(text));
  const kind = setApart.get(lines[0]);
  if (kind) {
    seen.add(lines[0]);
    if (kind === "prose") return { text: spaced(lines.join(" ")), kind };
    if (!LINE_KINDS.has(kind)) throw new Error(`a block set apart as "${kind}" at ${where}`);
    return { text: lines.map((line) => spaced(line.replace(/\s+/g, " "))).join("\n"), kind };
  }
  if (HEADING_LIKE(lines)) throw new Error(`a block like a heading at ${where}: "${lines.join(" | ")}"`);
  const indented = block.lines.every((line) => /^\s/.test(line));
  if (indented && lines.every((line) => line.length < 45)) throw new Error(`an indented block of short lines at ${where}: "${lines[0]}"`);
  if (!indented && block.lines.some((line) => /^\s/.test(line))) throw new Error(`a block partly indented at ${where}: "${lines[0]}"`);
  return { text: spaced(lines.join(" ")), kind: "prose" };
}

/**
 * A Flaubert work's text in one Gutenberg file, as sections [{ label, book, paragraphs }] in reading order, each
 * paragraph { text, kind, before } (see paragraphOf; `before`, what parts it from the paragraph before it: " ", "\n"
 * for a paragraph that starts a line, "\n\n" for a stanza after another) or BREAK. The transcription marks a scene
 * break, the wider space the print leaves inside a chapter, with two blank lines where one parts paragraphs; a block
 * set flush left after them, not first in its section, is a scene's first (the gaps that part the pieces of a letter
 * are before indented blocks, and part no scenes). `breaks` is how many the file must have.
 *
 * `spec`: `volume`, the file's name for errors; `headings`, in order, each { lines, label, book, keep }: the trimmed
 * lines of the heading (over one or more blocks), the section it opens (null for a heading that opens none, such as a
 * part's closing line) and its book, and `keep` for a heading that is text (a dedication's address); `end`, the lines
 * of the heading the work ends before; `setApart`, Map(first line of a block → its kind); `errata`, [printed, read,
 * times], applied to the file first. What comes before the first heading (the title pages, an editor's note) is not
 * the work's.
 */
export function readWork(raw, { id, volume, headings, end, setApart = new Map(), errata = [], breaks = 0 }) {
  let text = raw.replace(/\r\n?/g, "\n");
  if (text.includes(PAUSE) || text.includes(GLUE)) throw new Error(`${id}: ${volume} holds the marks grouping uses`);
  for (const [printed, read, times] of errata) {
    const found = text.split(printed).length - 1;
    if (found !== times) throw new Error(`${id}: the erratum "${printed}" is in ${volume} ${found} times, not ${times}`);
    text = text.replaceAll(printed, read);
  }
  const blocks = blocksOf(text.split("\n"));
  const sections = [];
  const seen = new Set();
  let b = 0;
  let current = null;
  let found = 0;
  const take = (to, what) => {
    for (; b < to; b++) {
      const where = `line ${blocks[b].at} of ${volume}`;
      if (!current) throw new Error(`${id}: text outside a section at ${where}: "${blocks[b].lines[0].trim()}"`);
      const paragraph = paragraphOf(blocks[b], { setApart, seen, where });
      if (blocks[b].gap >= 2 && current.paragraphs.length && !/^\s/.test(blocks[b].lines[0])) {
        current.paragraphs.push(BREAK);
        found += 1;
      }
      const previous = current.paragraphs.findLast((p) => p !== BREAK);
      if (paragraph.kind === "prose") paragraph.before = previous && previous.kind !== "prose" ? "\n" : " ";
      else paragraph.before = previous?.kind === "verse" && paragraph.kind === "verse" ? "\n\n" : "\n";
      current.paragraphs.push(paragraph);
    }
    if (current && !current.paragraphs.length) throw new Error(`${id}: the section "${current.label}" is empty before ${what} in ${volume}`);
  };
  const find = (lines) => {
    for (let at = b; at < blocks.length; at++) {
      const k = headingAt(blocks, at, lines);
      if (k) return [at, k];
    }
    throw new Error(`${id}: the heading "${lines.join(" | ")}" is not found in ${volume}`);
  };
  for (const [h, heading] of headings.entries()) {
    const [at, k] = find(heading.lines);
    if (h === 0) b = at;
    else take(at, `"${heading.lines.join(" | ")}"`);
    current = heading.label === null ? null : { label: heading.label, book: heading.book ?? null, paragraphs: [] };
    if (current) sections.push(current);
    b = heading.keep ? at : at + k;
  }
  const [last] = find(end);
  take(last, `"${end.join(" | ")}"`);
  if (found !== breaks) throw new Error(`${id}: ${found} scene breaks in ${volume}, not ${breaks}`);
  for (const key of setApart.keys()) if (!seen.has(key)) throw new Error(`${id}: the block set apart "${key}" is not found in ${volume}`);
  return sections;
}

/**
 * A section's paragraphs with their quotations as the corpus reads them. The prints these texts come from quote in the
 * nineteenth century's way, and their marks are set in today's, as the corpus reads them:
 *   - a paragraph, or a line set apart, that opens with « while a quotation the one before left open is still open
 *     carries it on: the mark becomes the guillemet de suite (counted in `stats.reopened`); so does a « set after the
 *     dash that opens a reply ("— « Et pour toi !"), which is set before the dash ("» — Et pour toi !"; counted in
 *     `stats.dashReopened`);
 *   - the print may leave a dialogue's quotation open over a paragraph of narration set inside it and close it, or not,
 *     after the replies that follow: where `closeBefore` names a paragraph's opening words, the quotation open before
 *     it is closed at the end of the paragraph before (a » with its space added), and where `openAt` names them, a
 *     quotation is opened at the paragraph's start (a « with its space added), each once, as the print's own marks
 *     would read in today's typography (`stats.closed`, `stats.opened`).
 * Every quotation must close within its scene; a paragraph of narration inside an open quotation (one that opens with
 * neither a guillemet nor a dash, unless `continues` names its opening words, as the print sets prose after a verse
 * inside a speech), a closing mark with none open, and a scene or section that ends inside one go to `stats.faults`.
 * The text grouping reads (`glued`) has GLUE between the sentences of a quotation inside another.
 */
export function carryQuotations(paragraphs, section, { continues = [], closeBefore = [], openAt = [], stats }) {
  let depth = 0;
  let previous = null;
  const opening = (list, text) => list.find((words) => text.startsWith(words));
  for (const paragraph of paragraphs) {
    if (paragraph === BREAK) {
      if (depth !== 0) stats.faults.push(`${section}: a scene ends inside a quotation`);
      depth = 0;
      previous = null;
      continue;
    }
    const lines = paragraph.text.split("\n").map((line, i) => {
      let text = line;
      const close = i === 0 && depth > 0 && opening(closeBefore, text);
      if (close) {
        if (depth !== 1 || !previous) stats.faults.push(`${section}: no quotation to close before "${close}"`);
        previous.text += "\u202F»";
        previous.glued += "\u202F»";
        stats.closed.push(close);
        depth = 0;
      }
      const open = i === 0 && depth === 0 && opening(openAt, text);
      if (open) {
        text = `«\u202F${text}`;
        stats.opened.push(open);
      }
      if (depth > 0 && text.startsWith("«\u202F")) {
        stats.reopened++;
        text = `»${text.slice(1)}`;
      } else if (depth > 0 && text.startsWith("—\u00A0«\u202F")) {
        stats.dashReopened++;
        text = `»\u202F—\u00A0${text.slice(4)}`;
      } else if (depth > 0 && i === 0 && paragraph.kind === "prose" && !/^[»—]/.test(text)) {
        const allowed = opening(continues, text);
        if (allowed) stats.continued.add(allowed);
        else stats.faults.push(`${section}: narration inside a quotation: "${text.slice(0, 70)}"`);
      }
      let glued = "";
      for (const [k, ch] of [...text].entries()) {
        if (ch === "«") depth++;
        else if (ch === "»" && !(k === 0 && depth > 0)) {
          if (depth === 0) stats.faults.push(`${section}: a closing mark with none open: "${text.slice(Math.max(0, k - 60), k + 1)}"`);
          depth = Math.max(0, depth - 1);
        }
        glued += ch === " " && depth >= 2 && /[.!?…][\u00A0\u202F]?[»”’)]*$/.test(glued) ? `${GLUE} ` : ch;
      }
      return { text, glued };
    });
    paragraph.text = lines.map((line) => line.text).join("\n");
    paragraph.glued = lines.map((line) => line.glued).join("\n");
    // A paragraph that ends inside a quotation inside another.
    paragraph.endsNested = depth >= 2;
    previous = paragraph;
  }
  if (depth !== 0) stats.faults.push(`${section}: ends inside a quotation`);
  return paragraphs;
}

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
 * takes no « before it, which would read as an empty quotation (« » Les Cieux…): the de suite carries the quotation
 * on, as in the print, even before the dots of words left out (» ... Maintenant), which the corpus checks read as a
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
    if (state.unopened > 1 || (state.unopened && opens)) throw new Error(`${id}: a passage of ${section} closes quotations it never opens: "${text.slice(0, 80)}…"`);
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
 * One section's paragraphs (with their quotations carried: carryQuotations) as units { section, text, joinBefore?,
 * opens?, closes?, breakBefore? }, scene by scene (no passage runs across a BREAK): each sentence longer than a card cut
 * at its clauses (after a comma where no ; or : will do) and each fragment joined to a neighbour; throws if anything
 * would be left out, and reads the passages back against the text. The first unit of each scene after the first opens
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
    let grouped = (LINE_KINDS.has(kind) ? glued.replace(STOP, `$1${GLUE}$2`) : glued).replaceAll("; —", `; ${PAUSE}`);
    if (pending !== null) grouped = `${pending}${ENDS.test(paragraphs[i - 1].text) ? GLUE : ""} ${grouped}`;
    const next = paragraphs[i + 1];
    pending = (LINE_KINDS.has(kind) && (!ENDS.test(text) || (next && LINE_KINDS.has(next.kind)))) || (endsNested && next) ? grouped : null;
    if (pending === null) texts.push(grouped);
  }
  if (pending !== null) texts.push(pending);
  const marked = texts.map((text) => text.replace(SUITE_BEFORE_DOTS, `$1»$2${SUITE}`));
  const passages = groupCut(marked, helpers, { quoteStyle: "frenchAngle", commas: true, fragments: "before", onDrop });
  return readBack(
    passages.map((passage) => passage.replaceAll(GLUE, "").replaceAll(PAUSE, "—").replaceAll(SUITE, "")),
    paragraphs,
    { id, section, first },
  ).map((unit) => ({ section, ...unit }));
}

/**
 * The work's sections with their quotations carried (carryQuotations); throws on any quotation fault, and unless
 * `reopened` paragraphs and lines, and `dashReopened` replies, carried a quotation on, and every opening `continues`,
 * `closeBefore` and `openAt` name was met (the last two once each).
 */
export function carriedSections(sections, { id, reopened, dashReopened = 0, continues = [], closeBefore = [], openAt = [] }) {
  const stats = { reopened: 0, dashReopened: 0, faults: [], continued: new Set(), closed: [], opened: [] };
  for (const { label, book, paragraphs } of sections) carryQuotations(paragraphs, book ? `${book}, ${label}` : label, { continues, closeBefore, openAt, stats });
  if (stats.faults.length) throw new Error(`${id}: quotations out of order:\n${stats.faults.join("\n")}`);
  if (stats.reopened !== reopened) throw new Error(`${id}: ${stats.reopened} quotations carried on with a guillemet de suite, not ${reopened}`);
  if (stats.dashReopened !== dashReopened) throw new Error(`${id}: ${stats.dashReopened} replies carry a quotation on after their dash, not ${dashReopened}`);
  for (const words of continues) if (!stats.continued.has(words)) throw new Error(`${id}: no quotation is carried on by "${words}"`);
  for (const [list, done, what] of [[closeBefore, stats.closed, "closed before"], [openAt, stats.opened, "opened at"]]) {
    for (const words of list) {
      const times = done.filter((w) => w === words).length;
      if (times !== 1) throw new Error(`${id}: a quotation is ${what} "${words}" ${times} times, not once`);
    }
  }
  return sections;
}

// ── Madame Bovary ────────────────────────────────────────────────────────────────────────────────────────────────

/** The parts: their headings, labels and number of chapters, and the line that closes each in the print. */
const PARTS = [
  { heading: "PREMIÈRE PARTIE", label: "Première partie", chapters: 9, before: ["MADAME BOVARY"] },
  { heading: "DEUXIÈME PARTIE", label: "Deuxième partie", chapters: 15, before: ["FIN DE LA PREMIÈRE PARTIE"] },
  { heading: "TROISIÈME PARTIE", label: "Troisième partie", chapters: 11, before: ["FIN DE LA DEUXIÈME PARTIE."] },
];
/** The section of the dedication. */
export const DEDICATION = "Dédicace";
/** The dedication's address as the print sets it, and as the transcription runs its lines. */
const ADDRESS = ["MEMBRE DU BARREAU DE PARIS", "EX-PRÉSIDENT DE L'ASSEMBLÉE NATIONALE", "ET ANCIEN MINISTRE DE L'INTÉRIEUR"];
const ADDRESS_RUN = "MEMBRE DU BARREAU DE PARIS EX-PRÉSIDENT DE L'ASSEMBLÉE NATIONALE ET\nANCIEN MINISTRE DE L'INTÉRIEUR";

/** A number in Roman numerals. */
export function roman(number) {
  const digits = [[50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  let rest = number;
  for (const [value, letters] of digits) {
    for (; rest >= value; rest -= value) out += letters;
  }
  return out;
}

/** The blocks the novel sets apart, by their first line, and how each is read. */
const SET_APART = new Map([
  // The dedication.
  ["A", "lines"],
  ["MARIE-ANTOINE-JULES SENARD", "lines"],
  [ADDRESS[0], "lines"],
  ["_Cher et illustre ami_,", "lines"],
  ["GUSTAVE FLAUBERT.", "lines"],
  ["Paris, 12 avril 1857.", "lines"],
  // Songs and verse.
  ["Un soir, t'en souvient-il, nous voguions, etc.", "verse"],
  ["Souvent la chaleur d'un beau jour", "verse"],
  ["Pour amasser diligemment", "verse"],
  ["Il souffla bien fort ce jour-là,", "verse"],
  // The councillor's salutation, the lines that open and close père Rouault's letter, and Rodolphe's signature.
  ["«Messieurs,", "lines"],
  ["«Mes chers enfants,", "lines"],
  ["«Je suis, avec bien des compliments,", "lines"],
  ["«Votre tendre père.", "lines"],
  ["«THÉODORE ROUAULT.»", "lines"],
  ["«Votre ami.»", "lines"],
]);

/**
 * How many paragraphs and lines reopen with « a quotation the one before leaves open (the councillor's speech, the
 * Fanal's report, père Rouault's letter), each carried on with the guillemet de suite instead.
 */
const REOPENED = 11;

/** The novel as [label, paragraphs] in reading order: the dedication, then the chapters. */
export function sectionsOf(text) {
  const headings = [{ lines: ["A", "MARIE-ANTOINE-JULES SENARD"], label: DEDICATION, keep: true }];
  for (const part of PARTS) {
    for (let n = 1; n <= part.chapters; n++) {
      headings.push({ lines: [...(n === 1 ? [...part.before, part.heading] : []), roman(n)], label: `${part.label}, chapitre ${roman(n)}` });
    }
  }
  const sections = readWork(text, {
    id: ID,
    volume: `Gutenberg #${GUTENBERG}`,
    headings,
    end: ["FIN"],
    setApart: SET_APART,
    errata: [[ADDRESS_RUN, ADDRESS.join("\n"), 1]],
  });
  return carriedSections(sections, { id: ID, reopened: REOPENED }).map(({ label, paragraphs }) => [label, paragraphs]);
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Madame Bovary",
  language: "fr",
  author: "Gustave Flaubert",
  category: "novels",
  yearLabel: "1857",
  description: "Mariée à Charles Bovary, médecin de campagne à Tostes puis à Yonville, Emma rêve de la vie des romans, se donne à Rodolphe puis à Léon, s'endette auprès de Lheureux et s'empoisonne à l'arsenic.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = sectionsOf(text).flatMap(([section, paragraphs]) => groupSection(paragraphs, helpers, { id: ID, section }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
