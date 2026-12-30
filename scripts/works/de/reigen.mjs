// Reigen, Arthur Schnitzler (1862–1931): the ten dialogues ("Zehn Dialoge"), written in the winter of 1896–97.
// Schnitzler had two hundred copies printed in 1900 for his friends, not for sale; the play was first published by the
// Wiener Verlag in 1903, the year given (`yearLabel`).
//
// Source: Project Gutenberg #37266, "Reigen: Zehn Dialoge" (released 29 August 2011, prepared by Jana Srna and the
// Online Distributed Proofreading Team from page images of the print), read from Gutenberg's mirror: the ebook's HTML
// (pg37266-images.html, cached as .cache/web/de/gutenberg/pg37266-images.html) and its plain-text file (the build's
// .cache/gutenberg/37266.txt), each pinned by its SHA-256 (loadEbook below). The text is the HTML's, whose markup tells
// a speaker's heading, a stage direction and a scene break apart; the plain text is read against it word by word
// (sameWords below), and the two agree throughout.
//
// Edition: the title page reads "Arthur Schnitzler / Reigen / Zehn Dialoge / Geschrieben Winter 1896–97 / Buchschmuck
// von Berthold Löffler / Wiener Verlag / Wien und Leipzig / 1903", "Dritte Auflage": the third printing of the first
// public edition, Schnitzler's text with no editor. The Deutsches Textarchiv's double-keyed transcription of the first
// printing of the same year (schnitzler_reigen_1903, Antiqua) was read against it word by word and mark by mark: the
// two agree but at the transcribers' corrections (below), a word whose first syllable the print letter-spaces and the
// DTA keys apart ("da von"), a damaged letter the DTA reads "diesen" where the sense needs the ebook's "diesem", and
// three places where the ebook departs from the print, read on the DTA's page images of the first printing (pp. 48, 61
// and 219) and in archive.org's reading of the fifteenth printing (reigenzehndialo00schngoog): "Portièren" and
// "gleichgiltig", which the ebook spells "Portieren" and "gleichgültig" though it keeps the print's "Portière" and
// "gleichgiltig" elsewhere, and the Schauspielerin's „Ja Fräulein“, which it sets in »…« (ERRATA). The transcribers
// mended ten misprints and list them at the end of the file ("Eßbesteke", "jnnge", "Fräulen", a doubled comma, a
// capital "Dich", a question mark for an exclamation, two speeches ending on a colon and a comma, a full stop before
// lower case, and a speaker's heading without its full stop); their corrections stand.
//
// Cleaning, typography only: the print's apostrophe and dash, which the ebook writes ' and – (the plain text "--"), are
// ’ and —, as the German works set them (printedMarks); the transcribers' marks for letter-spaced words (the HTML's
// <em>) go, and so do the page numbers. The ebook spaces the print's dots from the word before them ("da .... Na",
// where the print has "da.... Na"); they are kept as the ebook sets them.
//
// Left out: the title pages, the note on the 25 signed copies, "Sämtliche Rechte vorbehalten" and the printer's line,
// the list of characters ("Personen"), the print's "ENDE", the transcribers' notes and their list of corrections.
//
// Sections: the ten dialogues, headed as the print heads them, in capitals there and here in the words' own case: "Die
// Dirne und der Soldat" … "Der Graf und die Dirne" (DIALOGUES). In each but the last the print parts the scene with a
// row of dashes where the couple's encounter falls (twice in the second and the fourth; the ebook sets it as a rule),
// eleven times in all: each is a scene break, and the passage after it opens after a hard break (`breakBefore`), which
// no merge crosses; the row itself is no part of a passage.
//
// Stage directions: they stay, as in the other prose plays of the catalog (Die Weber, Woyzeck): the place and time
// under each dialogue's heading, the directions between speeches ("(Er ist verschwunden.)"), each on a line of its own
// without a speaker's name; the direction after a speaker's name ("Soldat (ihr nahe).") after it, as the print sets it,
// where the cards set the name apart and keep the direction in the text, held to the words that follow so that no
// passage ends between them; and the directions inside a speech ("da ... da ... (weist auf die Donau).") where they
// stand, never cut. Sixty-one speeches are a direction alone ("Soldat (lacht verlegen, dumm)."), and show as they
// are.
//
// Speakers: in capitals, as the cards read them, and as the print names them, which is not always the same way for one
// character ("Stubenmädchen" and "Das Stubenmädchen", "Dichter" and "Der Dichter"); ß becomes SS (DAS SÜSSE MÄDEL).
//
// Passages: each speech a line, or a paragraph of prose cut at its sentences into pieces about a line of the source
// long (PLAY_LINE_MAX), grouped with groupPlayLines (scripts/lib/chunker.mjs, bound to German) two to six lines or a
// short exchange of several speeches to a passage, each speech opening with its speaker's name; a passage keeps going
// to the end of the speaker's sentence. A passage that carries on the speech the one before it ends with names its
// speaker again and records what a merge needs to join the two (speechSeams, scripts/lib/repeats.mjs). Nothing is left
// out.
//
// The reader of these Gutenberg ebooks (loadEbook, ebookBlocks, textOf, printedMarks, applyErrata, sameWords) and the
// grouping of a play read from one (Scene, playUnits, speakerName) are exported for fruehlings-erwachen.mjs and
// jedermann.mjs, and the reader for der-amoklaeufer.mjs and brief-einer-unbekannten.mjs.

import { decodeEntities } from "../../lib/html.mjs";
import { PLAY_LINE_MAX } from "../../lib/parsers.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { GUTENBERG_MIRROR, gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { pinned } from "../../lib/sources/pin.mjs";

// ── Shared: German ebooks read from Gutenberg's HTML ──────────────────────────────────────────────────────────────

/**
 * Gutenberg ebook `gutenberg` as { text, html }: the plain-text file through the build's fetchText, pinned by `sha256`
 * and without Gutenberg's boilerplate (gutenbergText), and the ebook's HTML from the mirror the build reads Gutenberg
 * from, cached as de/gutenberg/pg<id>-images.html and pinned by `htmlSha256`.
 */
export async function loadEbook(helpers, { id, gutenberg, sha256, htmlSha256 }) {
  const text = await gutenbergText(helpers, gutenberg, sha256);
  const url = `${GUTENBERG_MIRROR}/cache/epub/${gutenberg}/pg${gutenberg}-images.html`;
  const html = pinned(await helpers.fetchWeb(url, `de/gutenberg/pg${gutenberg}-images.html`), htmlSha256, `${id}: the HTML of Gutenberg #${gutenberg}`);
  return { text, html };
}

/** The elements that make a block of their own. */
const BLOCK_TAGS = new Set(["p", "h1", "h2", "h3", "h4", "h5", "h6", "li", "td", "th", "pre", "hr"]);
/** The elements that have no end tag. */
const VOID_TAGS = new Set(["br", "hr", "img", "meta", "link", "wbr", "col", "input"]);
const classesOf = (attrs) => (/\bclass="([^"]*)"/.exec(attrs)?.[1] ?? "").split(/\s+/).filter(Boolean);

/** The ebook's body, between Gutenberg's header and its footer, as an element tree: { name, attrs, classes, children }. */
function bodyTree(html, what) {
  const start = html.indexOf("*** START OF THE PROJECT GUTENBERG EBOOK");
  const end = html.indexOf("*** END OF THE PROJECT GUTENBERG EBOOK");
  const from = html.indexOf("</header>", start);
  const to = html.lastIndexOf("<footer", end);
  if (start < 0 || end < start || from < 0 || to < from) throw new Error(`${what}: the ebook's header or footer was not found`);
  const root = { name: "#root", attrs: "", classes: [], children: [] };
  const stack = [root];
  for (const m of html.slice(from + "</header>".length, to).matchAll(/<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^>]*)>|([^<]+)/g)) {
    if (m[0].startsWith("<!--")) continue;
    if (m[4] !== undefined) {
      stack.at(-1).children.push(m[4]);
      continue;
    }
    const [, slash, raw, attrs] = m;
    const name = raw.toLowerCase();
    if (slash) {
      const open = stack.pop();
      if (open?.name !== name) throw new Error(`${what}: </${name}> closes <${open?.name}>`);
      continue;
    }
    const node = { name, attrs, classes: classesOf(attrs), children: [] };
    stack.at(-1).children.push(node);
    if (!VOID_TAGS.has(name) && !attrs.endsWith("/")) stack.push(node);
  }
  if (stack.length !== 1) throw new Error(`${what}: ${stack.length - 1} elements left open`);
  return root;
}

const isPageNumber = (node) => node.classes.includes("pagenum");
const hasText = (node) => node.children.some((child) => typeof child === "string" && child.trim());

/**
 * The ebook's body as blocks in reading order, { tag, classes, within, node }: each paragraph, heading, list item,
 * table cell and rule, each div of verse lines (class "play") and each div that holds text of its own; `within` lists
 * the tags and classes of the elements around it. Page numbers go; text outside any block throws.
 */
export function ebookBlocks(html, what) {
  const blocks = [];
  (function walk(node, within) {
    for (const child of node.children) {
      if (typeof child === "string") {
        if (child.trim()) throw new Error(`${what}: text outside a block: "${child.trim().slice(0, 60)}"`);
      } else if (isPageNumber(child)) continue;
      else if (BLOCK_TAGS.has(child.name) || (child.name === "div" && (child.classes.includes("play") || hasText(child)))) {
        blocks.push({ tag: child.name, classes: child.classes, within, node: child });
      } else walk(child, [...within, child.name, ...child.classes]);
    }
  })(bodyTree(html, what), []);
  return blocks;
}

/**
 * A node's text: the page numbers out, every tag but <br> (a line break) taken away with its words kept, entities
 * decoded, the blanks of each line collapsed, NFC. `skip(node)` leaves out an element with its words.
 */
export function textOf(node, skip = () => false) {
  const raw = (function walk(n) {
    return n.children
      .map((child) => {
        if (typeof child === "string") return child.replace(/\s+/g, " ");
        if (isPageNumber(child) || skip(child)) return "";
        return child.name === "br" ? "\n" : walk(child);
      })
      .join("");
  })(node);
  return decodeEntities(raw)
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n")
    .normalize("NFC");
}

/**
 * The print's marks where the ebooks write others: its apostrophe, which they write ' or ′ (Frühlings Erwachen), is
 * ’, and its dash, which they write – (the plain text "--"), is —, as the German works set them.
 */
export const printedMarks = (text) => text.replace(/['′]/g, "’").replaceAll("–", "—");

/**
 * Errata applied to the text as read, [as read, as printed or meant, how many times (1 if not given)]: `apply(text)`
 * makes them in one block, and `check()` throws unless each was made as often as it says over the whole work.
 */
export function applyErrata(errata, what) {
  const used = errata.map(() => 0);
  return {
    apply: (text) =>
      errata.reduce((out, [wrong, right], i) => {
        const n = out.split(wrong).length - 1;
        used[i] += n;
        return n ? out.replaceAll(wrong, right) : out;
      }, text),
    check: () =>
      errata.forEach(([wrong, , times = 1], i) => {
        if (used[i] !== times) throw new Error(`${what}: the erratum "${wrong}" is made ${used[i]} times, not ${times}`);
      }),
  };
}

const wordsOf = (text) => text.normalize("NFC").match(/[\p{L}\p{N}]+/gu) ?? [];

/**
 * Throws unless `reading` (the work as read from the HTML) has the words of the plain-text file `plain`, in order, from
 * the reading's first word to its last: letters and digits only, so that the marks either sets its own way do not
 * count, and the plain text's marks for letter-spaced, bold and Antiqua words go. `differences` are [as the plain text
 * has them, as the reading has them, how many times (1 if not given)]: where the two are known to differ (an erratum
 * the module makes), made in the plain text before it is read.
 */
export function sameWords(reading, plain, what, differences = []) {
  const amended = applyErrata(differences, `${what}: the plain text`);
  // The plain text marks letter-spaced, bold and Antiqua words with _, = and ~, which may fall inside a word
  // ("_da_von").
  const theirs = wordsOf(amended.apply(plain).replace(/[_=~]/g, ""));
  amended.check();
  const ours = wordsOf(reading);
  const head = ours.slice(0, 8).join(" ");
  const starts = theirs.flatMap((_, i) => (theirs.slice(i, i + 8).join(" ") === head ? [i] : []));
  if (starts.length !== 1) throw new Error(`${what}: the plain text has the reading's first words ${starts.length} times`);
  const from = starts[0];
  for (let i = 0; i < ours.length; i++) {
    if (theirs[from + i] !== ours[i]) {
      throw new Error(`${what}: the reading has "${ours.slice(Math.max(0, i - 5), i + 5).join(" ")}" where the plain text has "${theirs.slice(Math.max(from, from + i - 5), from + i + 5).join(" ")}"`);
    }
  }
}

// ── Shared: a play's speeches, and its passages ───────────────────────────────────────────────────────────────────

/**
 * U+E011 (private use): the speaker of a direction between speeches while a scene is grouped, so that groupPlayLines
 * sets it on a line of its own; it names nobody, and goes again with the full stop and the space groupPlayLines puts
 * after it.
 */
export const DIRECTION = "\uE011";
/**
 * U+E012 (private use): opens a speech's first line where the print sets a direction after the speaker's name, so
 * that the full stop and space groupPlayLines puts after the name become the space the print has there.
 */
export const AFTER_NAME = "\uE012";
/**
 * U+E013 (private use): the blanks of a direction while a scene is grouped, so that groupPlayLines does not cut it at a
 * sentence or a comma, and the blank between the direction after a name and the words after it, so that no passage
 * ends between them. They are blanks again after.
 */
export const KEEP = "\uE013";
/**
 * U+E014 (private use): a line break inside a line kept whole while a scene is grouped (the lines of an inscription a
 * speech reads out), so that no passage ends between them; a line break again after.
 */
export const LINE = "\uE014";
const MARKS = /[\uE011-\uE014]/;
/**
 * The longest direction kept whole; a longer one is cut at its sentences as any line is. The longest the plays keep
 * whole has 392 characters (Melchior beating Wendla at the end of Frühlings Erwachen's first act); the two longer ones
 * are settings of Reigen's dialogues (the longest, the young man's preparations in the fourth, has 2,206), cut so.
 */
export const LONG = 560;
/** A direction kept whole: its blanks KEEP, if it fits on a card. */
export const whole = (text) => (text.length <= LONG ? text.replace(/ /g, KEEP) : text);
/** A paragraph's directions in parentheses, each kept whole. */
export const keepAsides = (text) => text.replace(/\([^()]*\)/g, (aside) => whole(aside));
/** A direction in parentheses, as the print sets them between speeches and after a name. */
const PARENTHESIZED = /^\([^()]*\)[.:]?(?: —)?$/;

/**
 * A speaker's heading as the cards read it: the heading as printed without its full stop or colon, in capitals (ß as
 * SS), an "und" between two names in lower case. `names` writes out a name the print shortens with a full stop, which
 * the cards cannot take inside a name ({ "Dr. Prokrustes": "Doktor Prokrustes" }).
 */
export function speakerName(printed, what, names = {}) {
  const bare = printed.replace(/[.:]$/, "").trim();
  const name = (names[bare] ?? bare)
    .split(" und ")
    .map((part) => part.toUpperCase())
    .join(" und ");
  if (!/^\p{Lu}[\p{Lu}ß’ -]*(?: und \p{Lu}[\p{Lu}ß’ -]*)*$/u.test(name)) throw new Error(`${what}: a speaker's heading the cards cannot read: "${printed}"`);
  return name;
}

/**
 * A section of a play being read, as runs of speeches between the print's scene breaks (`parts`), each speech
 * { speaker, lines } as groupPlayLines takes them, a direction between speeches one of DIRECTION's:
 *   speaker(name, direction?, { glue })  a speaker's heading, with the direction the print sets after or under the
 *                                        name; the speech's first words are held to it (`glue`, unless false)
 *   words(text)                          a paragraph or a line of verse of the speech, its directions in parentheses
 *                                        kept whole; after a scene break, the speech the break fell in goes on
 *   aside(text)                          a direction inside the speech, on a line of its own, kept whole
 *   block(lines)                         lines of the speech that no passage parts (an inscription it reads out)
 *   direction(text)                      a direction between speeches, a scene's setting among them, on a line of
 *                                        its own, kept whole
 *   sceneBreak()                         the print's scene break
 */
export class Scene {
  constructor(what) {
    this.what = what;
    this.parts = [[]];
    this.speech = null;
    this.glue = false;
    this.carried = null;
  }

  speaker(name, direction = null, { glue = true } = {}) {
    this.speech = { speaker: name, lines: direction === null ? [] : [`${AFTER_NAME}${PARENTHESIZED.test(direction) ? whole(direction) : direction}`] };
    this.glue = direction !== null && glue;
    this.carried = null;
    this.parts.at(-1).push(this.speech);
  }

  words(text) {
    if (!this.speech && this.carried) this.goOn();
    if (!this.speech) throw new Error(`${this.what}: words with no speaker: "${text.slice(0, 60)}"`);
    const line = keepAsides(text);
    if (this.glue) this.speech.lines[this.speech.lines.length - 1] += `${KEEP}${line}`;
    else this.speech.lines.push(line);
    this.glue = false;
  }

  aside(text) {
    if (!this.speech && this.carried) this.goOn();
    if (!this.speech) throw new Error(`${this.what}: a direction inside no speech: "${text.slice(0, 60)}"`);
    this.speech.lines.push(whole(text));
    this.glue = false;
  }

  block(lines) {
    if (!this.speech) throw new Error(`${this.what}: lines with no speaker: "${lines[0]?.slice(0, 60)}"`);
    this.words(lines.map((line) => line.replace(/ /g, KEEP)).join(LINE));
  }

  /** The speech a scene break fell in, going on after it under its speaker's name, which the print does not repeat. */
  goOn() {
    this.speaker(this.carried);
    this.speech.carried = true;
  }

  direction(text) {
    this.parts.at(-1).push({ speaker: DIRECTION, lines: [whole(text)] });
    this.speech = null;
    this.glue = false;
    this.carried = null;
  }

  sceneBreak() {
    if (!this.parts.at(-1).length) throw new Error(`${this.what}: a scene break with nothing before it`);
    this.carried = this.speech?.speaker ?? null;
    this.parts.push([]);
    this.speech = null;
    this.glue = false;
  }

  /** The runs of speeches; throws on a speech with nothing in it or a run left empty. */
  done() {
    if (this.parts.some((part) => !part.length)) throw new Error(`${this.what}: a scene break with nothing after it`);
    for (const speech of this.parts.flat()) {
      if (!speech.lines.length || speech.lines.some((line) => !line.trim())) throw new Error(`${this.what}: ${speech.speaker} has a speech with nothing in it`);
    }
    return this.parts;
  }
}

/**
 * Runs of speeches as text, each speech under its speaker's name as the print names it (a direction between speeches,
 * and a speech going on after a scene break, under none), for a check.
 */
export const speechesText = (parts) =>
  parts
    .flat()
    .map(({ speaker, lines, carried }) => `${speaker === DIRECTION || carried ? "" : `${speaker} `}${lines.join("\n")}`)
    .join("\n")
    .replace(/[\uE011-\uE014]/g, " ");

/** A grouped passage: DIRECTION's name taken out, a direction after a speaker's name set as the print sets it, KEEP a blank. */
function rendered(passage, what) {
  const text = passage.replaceAll(`${DIRECTION}. `, "").replaceAll(`. ${AFTER_NAME}`, " ").replaceAll(KEEP, " ").replaceAll(LINE, "\n");
  if (MARKS.test(text)) throw new Error(`${what}: a mark is left in "${text.slice(0, 60)}"`);
  return text;
}

/**
 * What a passage keeps for a later merge (speechSeams in scripts/lib/repeats.mjs), as it is rendered: the speaker's
 * name a passage that carries on a speech repeats, which a direction between speeches (DIRECTION) does not have once
 * its name is taken out, what parted the two, and the marks the cut added.
 */
function renderedSeam({ speaker, ...seam }, what) {
  if (MARKS.test(`${seam.opens ?? ""}${seam.closes ?? ""}`)) throw new Error(`${what}: a mark in a seam: ${JSON.stringify(seam)}`);
  return { ...seam, ...(speaker && speaker !== `${DIRECTION}. ` ? { speaker } : {}) };
}

/**
 * A section's runs of speeches (Scene's `parts`) as units { section, text, ...seam }: each run grouped apart with
 * groupPlayLines, a paragraph of prose cut at its sentences into pieces about a line of the source long
 * (PLAY_LINE_MAX), each passage with what it keeps for a later merge; the first unit of each run after the first opens
 * after a hard break (`breakBefore`).
 */
export function playUnits(parts, { groupPlayLines }, { section, what }) {
  const where = `${what}: ${section}`;
  return parts.flatMap((speeches, k) => {
    const passages = groupPlayLines(speeches, { proseWidth: PLAY_LINE_MAX });
    const seams = speechSeams(passages, speeches, { what: where });
    return passages.map((text, i) => ({ section, text: rendered(text, where), ...renderedSeam(seams[i], where), ...(k > 0 && i === 0 ? { breakBefore: true } : {}) }));
  });
}

// ── Reigen ─────────────────────────────────────────────────────────────────────────────────────────────────────────

const ID = "reigen";
const GUTENBERG = 37266;
const SHA256 = "2334a08ff815e25740290e097ae499dc4dae0e3b121a0d457184a14f67519f48";
const HTML_SHA256 = "b10b3103016fff0cad11046e3d2470ee33e1bb72220ee3bcbcac42f9940bc248";

/** The dialogues, as the print heads them in capitals (ß as SS) and as they are labelled. */
export const DIALOGUES = [
  "Die Dirne und der Soldat",
  "Der Soldat und das Stubenmädchen",
  "Das Stubenmädchen und der junge Herr",
  "Der junge Herr und die junge Frau",
  "Die junge Frau und der Ehemann",
  "Der Gatte und das süße Mädel",
  "Das süße Mädel und der Dichter",
  "Der Dichter und die Schauspielerin",
  "Die Schauspielerin und der Graf",
  "Der Graf und die Dirne",
];
/** The print's scene breaks, the rows of dashes the ebook sets as rules. */
export const SCENE_BREAKS = 11;
/**
 * Where the ebook departs from the print, [as the ebook has it, as printed] (see the header): read on the DTA's page
 * images of the first printing (pp. 48, 61 and 219).
 */
export const ERRATA = [
  ["die blauen Portieren, die", "die blauen Portièren, die"],
  ["Ihnen also gleichgültig bin", "Ihnen also gleichgiltig bin"],
  ["»Ja Fräulein«!", "„Ja Fräulein“!"],
];
/**
 * Where the plain text and the reading differ in their words, [plain text, as read]: the plain text spells the first
 * two errata as the HTML does; the third changes marks only, which the check does not read.
 */
const DIFFERENCES = ERRATA.slice(0, 2);

/** A paragraph that opens with a speaker's heading in bold: the name as printed and what follows it, if anything. */
function heading(block) {
  const [first, ...rest] = block.node.children.filter((child) => (typeof child === "string" ? child.trim() : !isPageNumber(child)));
  if (typeof first === "string" || first?.name !== "b") return null;
  const after = textOf({ children: rest });
  return { name: textOf(first), after };
}

/** The ten dialogues: [{ label, parts }], each a Scene's runs of speeches. */
export function readReigen({ text, html }) {
  const blocks = ebookBlocks(html, ID);
  const start = blocks.findIndex((b) => b.tag === "h2" && textOf(b.node).replace(/\n/g, " ") === DIALOGUES[0].toUpperCase());
  const end = blocks.findIndex((b) => b.tag === "p" && textOf(b.node) === "ENDE");
  if (start < 0 || end < start) throw new Error(`${ID}: the first dialogue or the print's "ENDE" was not found`);
  const errata = applyErrata(ERRATA, ID);
  const read = (node) => errata.apply(printedMarks(textOf(node)));
  const dialogues = [];
  let scene = null;
  let breaks = 0;
  for (const block of blocks.slice(start, end)) {
    if (block.tag === "h2") {
      const label = DIALOGUES[dialogues.length];
      if (textOf(block.node).replace(/\n/g, " ") !== label?.toUpperCase()) throw new Error(`${ID}: dialogue ${dialogues.length + 1} is headed "${textOf(block.node)}"`);
      scene = new Scene(`${ID}: ${label}`);
      dialogues.push({ label, scene });
    } else if (block.tag === "hr") {
      if (!block.classes.includes("thought-break")) throw new Error(`${ID}: a rule of class "${block.classes}"`);
      scene.sceneBreak();
      breaks++;
    } else if (block.tag !== "p") throw new Error(`${ID}: a ${block.tag} block in ${scene.what}`);
    else if (block.within.includes("scene-description") || block.within.includes("stage-direction")) scene.direction(read(block.node));
    else {
      const head = heading(block);
      if (!head) {
        scene.words(read(block.node));
        continue;
      }
      const name = speakerName(head.name, ID);
      const after = errata.apply(printedMarks(head.after));
      if (!after) scene.speaker(name);
      else if (/^\([^()]*\)\.?(?: —)?$/.test(after)) scene.speaker(name, after);
      // "Die junge Frau ......": a speech of the print's dots alone, on the heading's line.
      else if (/^\.+$/.test(after)) {
        scene.speaker(name);
        scene.words(after);
      } else throw new Error(`${ID}: a heading "${head.name}" followed by "${after}"`);
    }
  }
  errata.check();
  if (dialogues.length !== DIALOGUES.length) throw new Error(`${ID}: ${dialogues.length} dialogues, not ${DIALOGUES.length}`);
  if (breaks !== SCENE_BREAKS) throw new Error(`${ID}: ${breaks} scene breaks, not ${SCENE_BREAKS}`);
  const result = dialogues.map(({ label, scene: s }) => ({ label, parts: s.done() }));
  // The plain text heads each dialogue and names each speaker as the print does, in capitals and in mixed case.
  const reading = result.map(({ label, parts }) => `${label}\n${speechesText(parts)}`).join("\n");
  sameWords(reading.toUpperCase(), text.toUpperCase(), ID, DIFFERENCES.map(([plain, ours]) => [plain.toUpperCase(), ours.toUpperCase()]));
  return result;
}

export default {
  id: ID,
  title: "Reigen",
  englishTitle: "La Ronde",
  language: "de",
  author: "Arthur Schnitzler",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1903",
  description: "Von der Dirne und dem Soldaten an der Augartenbrücke bis zum Grafen, der im Zimmer derselben Dirne erwacht, die zehn Dialoge, in denen jede Figur der nächsten die Hand reicht.",
  // Lines of a speech stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: "Reigen",
      load: (helpers) => loadEbook(helpers, { id: ID, gutenberg: GUTENBERG, sha256: SHA256, htmlSha256: HTML_SHA256 }),
      units: (ebook, helpers) => readReigen(ebook).flatMap(({ label, parts }) => playUnits(parts, helpers, { section: label, what: ID })),
    },
  ],
};
