// Contes de la bécasse, Guy de Maupassant: the collection of seventeen stories, from La Bécasse, the frame story, to
// L'Aventure de Walter Schnaffs, as first collected in 1883 (Paris, Rouveyre et Blond), here in a printing of 1894.
//
// Source: Project Gutenberg #11714 (https://www.gutenberg.org/ebooks/11714, released 1 March 2004, updated 2024,
// produced by Miranda van de Heijning, Christine De Ryck and the Online Distributed Proofreaders from the page images
// of the Bibliothèque nationale de France on Gallica), the file fetchText caches as .cache/gutenberg/11714.txt, pinned
// by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs). Its title page reads "Contes de la bécasse,
// seizième édition, Paris, 1894": a reprint of the collection, its contents those of 1883 (published first by Rouveyre
// et Blond, then by Victor Havard). Edition: the collection whole, from the earliest printing that has a proofread
// transcription; fr.wikisource transcribes a Havard printing of 1894 too.
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—); where the .txt writes "oe" for the ligature (coeur, oeil, oeuvre, oesophage), the ebook's HTML, pinned by its
// SHA-256, gives œ, and each word is taken as the HTML spells it (restoreLigatures; moelleux and moelles keep their oe
// there, as French spells them). French spacing is set at load (frenchSpacing: U+202F before ; ! ? » and after «,
// U+00A0 before :), paragraph by paragraph, in place of the transcription's unspaced marks. A quotation of several
// paragraphs that reopens each with «, as the print does, carries on with the » that French sets now (the guillemet de
// suite), as the corpus reads it (REOPENED counts them). The text was read against fr.wikisource's transcription of a
// Havard printing of 1894, and each place where the two differ and the transcription's reading is doubtful was looked
// up on the scan (Wikimedia Commons, File:Maupassant - Contes de la bécasse, 1894.djvu): the transcription keeps the
// print's own misprints (enbaumée, leur fourches), which stay. Put right (ERRATA): three words it misread (the Fanal
// for "nal", troublé, perclus), and the print's quotation marks where they do not pair, mended in its manner: a speech
// it leaves open at the end of its paragraph is closed there (Labarbe's opening words and the exchange that starts his
// tale in Ce cochon de Morin, Omont's speech in Les Sabots, the will in Le Testament, the académicien's first paragraph
// in Un Fils, whose tale then runs on as narration, as the print sets it without reopening its paragraphs), a closing
// mark set after a line of dialogue opened with a dash goes, a quotation it leaves without its opening mark gets one,
// and where one mark closes a quotation and the one inside it, the inner one is set in “ ”, as French nests a
// quotation, and both close.
//
// Each story but the first opens with Maupassant's dedication ("A M. Oudinot.", "A J. K. Huysmans."), kept as the print
// sets it, on a line of its own above the story; the text after it starts a line. Set apart on lines of their own too:
// the row of dots in Un Normand that stands for the part of père Mathieu's prayer left out, and the signature of the
// testament in Le Testament ("«MATHILDE DE CROIXLUCE.»"); the text after them starts a line again.
//
// Books and sections: one book for each story, in the order of the book and of its table, titled as the table titles
// them ("La Bécasse", "Ce cochon de Morin", "Aux Champs", "Un Coq chanta"). A story is cited by its title, or by its
// parts where the print numbers them (Ce cochon de Morin: "I", "II", "III"). A row of asterisks parts two scenes: no
// passage runs across it, and the passage after it opens after a hard break (`breakBefore`), which no merge crosses
// (reviewable in scripts/lib/review.mjs).
//
// Grouping: groupCut (scripts/lib/sources/long-sentences.mjs) per scene, which groups as groupProse does after cutting
// each sentence longer than a card at its clauses, after a comma where no ; or : will do; a fragment too short for a
// passage of its own joins a neighbour (groupProse's `fragments`). A quotation inside another is kept whole in its
// passage, since groupProse closes and reopens only the outer one. Each passage is then read back against the text,
// character by character (readBack), which proves that nothing is lost, repeated or changed, and gives it the text's
// own whitespace (the line breaks after a dedication and around the lines set apart, which grouping joins with spaces):
// the only characters a passage may add are the guillemets grouping sets where it cuts a quotation, with their narrow
// no-break space, recorded as its `opens` and `closes`. Nothing of the collection is left out: the module throws if
// anything would be.

import { decodeEntities } from "../../lib/html.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { romanToInt } from "../../lib/parsers.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { groupCut } from "../../lib/sources/long-sentences.mjs";
import { pinned } from "../../lib/sources/pin.mjs";

const ID = "contes-de-la-becasse";
const GUTENBERG = 11714;
const SHA256 = "d78ea5ac752a2f3572c153d0c974dbaf62b01c25b7ca8994f6a2b6fc9158b0eb";
/** The ebook's HTML, for the ligature the .txt writes as "oe", and how many words of the stories take œ from it. */
const HTML = {
  url: "https://gutenberg.pglaf.org/cache/epub/11714/pg11714-images.html",
  name: "fr/gutenberg/pg11714-images.html",
  sha256: "2b8835bdf9cca9ed25212a6a20edeed3cb15767b96146fa0467a86ab994dd9e4",
  restored: 65,
};

/** The stories, in order: the heading the transcription sets over each, and its title as the table gives it. */
export const STORIES = [
  { heading: "LA BÉCASSE", title: "La Bécasse" },
  { heading: "CE COCHON DE MORIN", title: "Ce cochon de Morin" },
  { heading: "LA FOLLE", title: "La Folle" },
  { heading: "PIERROT", title: "Pierrot" },
  { heading: "MENUET", title: "Menuet" },
  { heading: "LA PEUR", title: "La Peur" },
  { heading: "FARCE NORMANDE", title: "Farce normande" },
  { heading: "LES SABOTS", title: "Les Sabots" },
  { heading: "LA REMPAILLEUSE", title: "La Rempailleuse" },
  { heading: "EN MER", title: "En mer" },
  { heading: "UN NORMAND", title: "Un Normand" },
  { heading: "LE TESTAMENT", title: "Le Testament" },
  { heading: "AUX CHAMPS", title: "Aux Champs" },
  { heading: "UN COQ CHANTA", title: "Un Coq chanta" },
  { heading: "UN FILS", title: "Un Fils" },
  { heading: "SAINT-ANTOINE", title: "Saint-Antoine" },
  { heading: "L'AVENTURE DE WALTER SCHNAFFS", title: "L'Aventure de Walter Schnaffs" },
];

/**
 * [the transcription's text, the text read, how many times]: its slips, and the print's slips in its quotation marks,
 * each checked on the scan of the 1894 printing on Wikimedia Commons (File:Maupassant - Contes de la bécasse,
 * 1894.djvu, the scan's page given) or read in fr.wikisource's transcription of it.
 */
const ERRATA = [
  // The transcription's misreadings, where the scan reads otherwise.
  ["_nal des Charentes_", "_Fanal des Charentes_", 1], // p. 24
  ["trouble, il déclara", "troublé, il déclara", 1], // p. 128
  ["perdus de saisissement", "perclus de saisissement", 1], // p. 151
  // The print's quotation marks, mended in its manner: a speech or a thought it leaves open at its paragraph's end
  // (the next paragraph being another's reply, or the tale going on as narration) is closed there; a closing mark set
  // after a line of dialogue opened with a dash, with no « to close, goes; a quotation it leaves without its opening
  // mark gets one; and where one mark closes a quotation and the one inside it, the inner one is set in “ ”, as French
  // nests a quotation, and both close.
  ["traitât de «cochon»?\n", "traitât de «cochon»?»\n", 1], // Ce cochon de Morin
  ["quai de la Rochelle?\n", "quai de la Rochelle?»\n", 1],
  ["--«Oui, parfaitement.\n", "--«Oui, parfaitement.»\n", 1],
  ["chatouillent les lèvres.\n", "chatouillent les lèvres.»\n", 1],
  ["se soit trompé.\n", "se soit trompé.»\n", 1],
  ["vue: «Tiens, Labarbe", "vue: “Tiens, Labarbe", 1],
  ["tout de même.»", "tout de même.”»", 1],
  ["que dirais-je?... Et", "que dirais-je?...» Et", 1],
  ["jambon: Est-ce du tien?»", "jambon: «Est-ce du tien?»", 1],
  ["monsieur le curé.»", "monsieur le curé.", 1], // Les Sabots
  ["nos sabots.\n", "nos sabots.»\n", 1], // p. 128
  ["c'te niente.\n", "c'te niente.»\n", 1],
  ["bête comme\nça!\n", "bête comme\nça!»\n", 1], // La Rempailleuse
  ["dans ma vie.»", "dans ma vie.", 1],
  ["dernières volontés.\n", "dernières volontés.»\n", 1], // Le Testament
  ["presque inconsciemment.\n", "presque inconsciemment.»\n", 1], // Un Fils
  ["d'la graisse.»", "d'la graisse.", 1], // Saint-Antoine
];

/** The paragraphs set on a line of their own, by their text as transcribed: the row of dots, and the testament's signature. */
const LINES = [".........................................", "«MATHILDE DE CROIXLUCE.»"];
/** A story's dedication as transcribed, in italics on the line after its heading. */
const DEDICATION = /^_(A [^_]+\.)_$/;
/** How many paragraphs reopen with « a quotation the one before leaves open (see carryQuotations). */
const REOPENED = 7;

/** A row of asterisks: a scene break. */
const ASTERISKS = /^\s*\*(?:\s+\*){4}\s*$/;
/** A scene break, among a section's paragraphs. */
const BREAK = Symbol("break");
/**
 * U+2060 WORD JOINER, between a sentence's end and the space after it inside a quotation that stands inside another,
 * while the text is grouped: groupProse closes and reopens only the outer quotation where a passage cuts it, so the one
 * inside is kept whole in its passage (the sentence rules see no sentence end there). Taken out again after grouping.
 */
const GLUE = "\u2060";
/** U+001F UNIT SEPARATOR, where two paragraphs meet in the text the passages are read back against. */
const SEAM = "\u001F";

/** The transcription's typography as the print's: no _underscores_ for italics, and the dash for its "--". */
const typography = (text) => text.replaceAll("_", "").replaceAll("--", "—");

/**
 * `text` with each word the .txt spells with "oe" spelled as the ebook's HTML spells it, where the HTML has it with
 * œ; throws unless `expected` words change, or where the HTML spells one word both ways.
 */
export function restoreLigatures(text, html, expected) {
  const words = new Set(decodeEntities(html.replace(/<[^>]+>/g, " ")).normalize("NFC").match(/\p{L}+/gu));
  let restored = 0;
  const out = text.replace(/\p{L}*[Oo][Ee]\p{L}*/gu, (word) => {
    const ligature = word.replace(/oe/g, "œ").replace(/Oe/g, "Œ").replace(/OE/g, "Œ");
    if (!words.has(ligature)) return word;
    if (words.has(word)) throw new Error(`${ID}: the HTML spells "${word}" both ways`);
    restored++;
    return ligature;
  });
  if (restored !== expected) throw new Error(`${ID}: ${restored} words take œ from the HTML, not ${expected}`);
  return out;
}

/** The text's blocks: runs of lines between blank lines, each as its lines. */
function blocksOf(lines) {
  const blocks = [];
  let block = [];
  for (const line of [...lines, ""]) {
    if (line.trim()) block.push(line);
    else if (block.length) {
      blocks.push(block);
      block = [];
    }
  }
  return blocks;
}

/**
 * A section's paragraphs ({ text, before }) with their quotations as the corpus reads them: a paragraph that reopens
 * with « a quotation the one before leaves open carries it on with the guillemet de suite instead (counted in
 * `stats.reopened`), and every quotation opens and closes within the section. A paragraph of narration inside an open
 * quotation (but a line of a letter set apart, `line`), a closing mark with none open, and a section that ends inside a
 * quotation go to `stats.faults`. The sentences of a quotation inside another are glued together (GLUE); so is a
 * paragraph that leaves a quotation open to the next where that one does not reopen it (a letter's closing lines), or
 * that ends on a quotation inside another, the outer one going on: groupSection groups it as one with the next; and so
 * is the space right after a quotation inside another closes, the outer one still open; so that no passage ends on two
 * closing marks (French spacing reads » » as one mark too many: see frenchSpacing).
 */
function carryQuotations(paragraphs, section, stats) {
  let depth = 0;
  const out = paragraphs.map((paragraph, p) => {
    if (paragraph === BREAK) {
      if (depth) stats.faults.push(`${section}: a scene break inside a quotation`);
      return paragraph;
    }
    let text = paragraph.text;
    if (depth > 0 && text.startsWith("«\u202F")) {
      stats.reopened++;
      text = `»${text.slice(1)}`;
    } else if (depth > 0 && !paragraph.line && !/^[»—]/.test(text)) stats.faults.push(`${section}: narration inside a quotation: "${text.slice(0, 60)}"`);
    let built = "";
    // Set after a » that closes a quotation inside another, the outer one still open.
    let closedInner = false;
    for (const [k, ch] of [...text].entries()) {
      const before = depth;
      if (ch === "«") depth++;
      else if (ch === "»" && !(k === 0 && depth > 0)) {
        if (depth === 0) stats.faults.push(`${section}: a closing mark with none open: "${text.slice(Math.max(0, k - 50), k + 1)}"`);
        depth = Math.max(0, depth - 1);
      }
      // No sentence or clause ends inside a quotation inside another (where a cut would close only the outer one), nor
      // right after one closes inside the outer one, where a passage would end on two closing marks.
      built += ch === " " && (closedInner || (depth >= 2 && /[.!?…;:,][\u00A0\u202F]?[»”’)]*$/.test(built))) ? `${GLUE} ` : ch;
      if (ch === "»" && before >= 2) closedInner = true;
      else if (ch !== "\u202F" && ch !== "\u00A0") closedInner = false;
    }
    const next = paragraphs[p + 1];
    if (depth > 0 && (/»$/.test(built) || next?.line)) built += GLUE;
    return { ...paragraph, text: built };
  });
  if (depth !== 0) stats.faults.push(`${section}: ends inside a quotation`);
  return out;
}

/**
 * The collection as stories [{ title, sections: [{ label, paragraphs }] }], each paragraph { text, before } (prose on
 * one line, with French spacing set; `before`, what parts it from the paragraph before it: " ", or "\n" for one that
 * starts a line) or BREAK, from the Gutenberg text without its boilerplate and the ebook's HTML.
 */
export function storiesOf(body, html) {
  let text = body.replace(/\r\n?/g, "\n");
  for (const [printed, read, times] of ERRATA) {
    const found = text.split(printed).length - 1;
    if (found !== times) throw new Error(`${ID}: "${printed}" ${found} times, not ${times}`);
    text = text.replaceAll(printed, read);
  }
  const all = text.split("\n");
  const first = all.indexOf(STORIES[0].heading);
  const fin = all.indexOf("FIN", first);
  if (first < 0 || fin < 0 || all.slice(fin + 1).find((line) => line.trim()) !== "TABLE") throw new Error(`${ID}: the stories are not found between "${STORIES[0].heading}" and "FIN", "TABLE"`);
  const lines = restoreLigatures(all.slice(0, fin).join("\n"), html, HTML.restored).split("\n");
  let from = first;
  const starts = STORIES.map(({ heading }) => {
    const at = lines.indexOf(heading, from);
    if (at < 0) throw new Error(`${ID}: the heading "${heading}" is missing`);
    from = at + 1;
    return at;
  });
  const stats = { reopened: 0, faults: [] };
  const seen = new Set();
  const dedications = [];
  const stories = STORIES.map(({ title }, s) => {
    const sections = [];
    let afterLines = false;
    const blocks = blocksOf(lines.slice(starts[s] + 1, starts[s + 1] ?? lines.length));
    for (const [b, block] of blocks.entries()) {
      const first = block[0].trim();
      if (block.length === 1 && /^[IVX]+$/.test(first)) {
        const number = romanToInt(first);
        const parts = sections.filter(({ label }) => label !== title);
        if (number !== parts.length + 1 || (number > 1 && parts[0].label !== "I")) throw new Error(`${ID}: part ${first} of ${title}`);
        sections.push({ label: first, paragraphs: [] });
        afterLines = false;
        continue;
      }
      if (!sections.length) sections.push({ label: title, paragraphs: [] });
      const current = sections.at(-1).paragraphs;
      const dedication = block.length === 1 && DEDICATION.exec(first);
      if (dedication) {
        if (b !== 0 || s === 0) throw new Error(`${ID}: a dedication inside ${title}: "${first}"`);
        dedications.push(dedication[1]);
        current.push({ text: frenchSpacing(dedication[1]), before: " " });
        afterLines = true;
      } else if (block.length === 1 && ASTERISKS.test(block[0])) {
        current.push(BREAK);
        afterLines = false;
      } else if (block.some((line) => /^\s/.test(line))) {
        throw new Error(`${ID}: an indented block in ${title}: "${first}"`);
      } else {
        const raw = block.join(" ");
        const line = LINES.includes(raw);
        if (line) seen.add(raw);
        current.push({ text: frenchSpacing(typography(raw)), before: line || afterLines ? "\n" : " ", ...(line ? { line } : {}) });
        afterLines = line;
      }
    }
    // A dedication above a story told in parts goes with the first part.
    if (sections[0].label === title && sections.length > 1 && sections[0].paragraphs.length === 1) {
      const [dedication] = sections.shift().paragraphs;
      sections[0].paragraphs.unshift(dedication);
      sections[0].paragraphs[1] = { ...sections[0].paragraphs[1], before: "\n" };
    }
    for (const section of sections) {
      if (section.paragraphs[0] === BREAK || section.paragraphs.at(-1) === BREAK) throw new Error(`${ID}: a scene break at the edge of ${title}, ${section.label}`);
      section.paragraphs[0] = { ...section.paragraphs[0], before: " " };
      section.paragraphs = carryQuotations(section.paragraphs, `${title}, ${section.label}`, stats);
    }
    return { title, sections };
  });
  if (dedications.length !== STORIES.length - 1) throw new Error(`${ID}: ${dedications.length} dedications`);
  for (const line of LINES) if (!seen.has(line)) throw new Error(`${ID}: the line "${line}" is not found`);
  if (stats.faults.length) throw new Error(`${ID}: quotations out of order:\n${stats.faults.join("\n")}`);
  if (stats.reopened !== REOPENED) throw new Error(`${ID}: ${stats.reopened} quotations reopened with «, not ${REOPENED}`);
  const left = stories.flatMap(({ sections }) => sections.flatMap(({ paragraphs }) => paragraphs.filter((p) => p !== BREAK).map(({ text }) => text))).join("\n").match(/[[\]{}_=#<>*]|--/);
  if (left) throw new Error(`${ID}: a mark of the transcription is left: "${left[0]}"`);
  return stories;
}

/**
 * The passages of one scene read back against its paragraphs, character by character, whitespace aside: every
 * character of the text must arrive, in order, once, or it throws. Each passage gets the text's own whitespace between
 * its characters (a paragraph's `before` where two meet, and inside a paragraph its own spaces, no-break spaces and
 * line breaks), and the whitespace before it as `joinBefore` where that is not a space. The only characters a passage
 * may add are the guillemets grouping sets where it cuts a quotation: a « at its start (before the text's own «, or
 * where the text has none) and a » at its end (where the text has a » only past the paragraph's end, the guillemet de
 * suite that opens the next), given the narrow no-break space French sets inside them and recorded as `opens` and
 * `closes`, and inside it a » closing a quotation before a paragraph that carries it on with a guillemet de suite,
 * where grouping joins a fragment to the passage; the » « grouping sets between a fragment and the passage it joins
 * inside a quotation go. GLUE is taken out.
 */
function readBack(passages, paragraphs, section) {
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
  const units = passages.map((passage, p) => {
    let text = "";
    let joinBefore = " ";
    let started = false;
    let opens = "";
    let closes = "";
    const chars = [...passage];
    const last = chars.findLastIndex((ch) => !/\s/.test(ch));
    // Where grouping joins a fragment inside a quotation to the passage before, it closes the quotation and reopens it
    // between the two (» «); the passage reads on without them, and they go.
    let skipOpen = false;
    for (const [k, ch] of chars.entries()) {
      if (/\s/.test(ch)) continue;
      const found = gap();
      if (skipOpen) {
        skipOpen = false;
        if (ch === "«" && source[found.next] !== "«") continue;
        throw new Error(`${ID}: a » added inside a passage of ${section} is not followed by a « added: "${chars.slice(Math.max(0, k - 30), k + 10).join("")}"`);
      }
      if (ch === "»" && started && k !== last && source[found.next] !== "»" && source[found.next] !== "«" && chars.slice(k + 1).find((c) => !/\s/.test(c)) === "«") {
        skipOpen = true;
        continue;
      }
      const addedOpen = !started && ch === "«" && chars.slice(k + 1).find((c) => !/\s/.test(c)) === "«";
      if (source[found.next] === ch && !closes && !addedOpen && !(ch === "»" && found.met && (k === last || chars.slice(k + 1).find((c) => !/\s/.test(c)) === "»"))) {
        if (started) text += found.space;
        else if (p > 0) joinBefore = found.space;
        text += ch;
        s = found.next + 1;
        seams += found.met;
        started = true;
      } else if (ch === "»" && started && !closes && found.met && source[found.next] === "»" && chars.slice(k + 1).find((c) => !/\s/.test(c)) === "»") {
        // A » grouping set to close the quotation where a fragment joins the passage, before the paragraph that carries
        // it on with a guillemet de suite.
        text += "\u202F»";
      } else if (ch === "«" && !started && !opens) {
        opens = "«\u202F";
        text += opens;
      } else if (ch === "»" && started && !closes) {
        closes = "\u202F»";
        text += closes;
      } else {
        throw new Error(`${ID}: passage ${p + 1} of ${section} does not follow the text at "${chars.slice(Math.max(0, k - 30), k + 10).join("")}" (the text goes on "${source.slice(found.next, found.next + 30)}")`);
      }
    }
    if (!started) throw new Error(`${ID}: a passage of ${section} holds none of the text: "${passage}"`);
    return { text: text.replaceAll(GLUE, ""), ...(joinBefore !== " " ? { joinBefore } : {}), ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) };
  });
  const rest = source.slice(s).replace(/[\s\u001F]/g, "");
  if (rest) throw new Error(`${ID}: the passages of ${section} leave out "${rest.slice(0, 60)}…"`);
  return units;
}

/**
 * One section's paragraphs as units, scene by scene (no passage runs across a BREAK, and the first of each scene after
 * the first opens after a hard break): each sentence longer than a card cut at its clauses and each fragment joined to
 * a neighbour; throws if anything would be left out, and reads the passages back against the text.
 */
function groupSection(paragraphs, helpers, section) {
  const scenes = [[]];
  for (const paragraph of paragraphs) {
    if (paragraph === BREAK) scenes.push([]);
    else scenes.at(-1).push(paragraph);
  }
  const onDrop = (text) => {
    throw new Error(`${ID}: "${text.slice(0, 80)}…" in ${section} would be left out`);
  };
  return scenes.flatMap((scene, k) => {
    // A paragraph that runs on (GLUE at its end, see carryQuotations) is grouped as one with the next.
    const grouped = scene.reduce((out, { text }) => (out.length && out.at(-1).endsWith(GLUE) ? out.push(`${out.pop()} ${text}`) : out.push(text), out), []);
    const passages = groupCut(grouped, helpers, { quoteStyle: "frenchAngle", commas: true, fragments: "before", onDrop });
    return readBack(passages, scene, section).map((unit, i) => ({ section, ...unit, ...(k > 0 && i === 0 ? { breakBefore: true } : {}) }));
  });
}

/** The stories of the last text read (the seventeen books read the same file). */
let parsed = { body: null, stories: null };
const storiesFor = ({ body, html }) => (parsed.body === body ? parsed : (parsed = { body, stories: storiesOf(body, html) })).stories;

export default {
  id: ID,
  title: "Contes de la bécasse",
  englishTitle: "Tales of the Woodcock",
  language: "fr",
  author: "Guy de Maupassant",
  category: "series-canons",
  yearLabel: "1883",
  description: "Des histoires que le vieux baron des Ravots fait conter à ses amis devant une tête de bécasse jusqu'à l'aventure de Walter Schnaffs, les dix-sept contes du recueil, avec La Peur, Aux Champs et La Rempailleuse.",
  books: STORIES.map(({ title }, s) => ({
    title,
    load: async (helpers) => ({
      body: await gutenbergText(helpers, GUTENBERG, SHA256),
      html: pinned(await helpers.fetchWeb(HTML.url, HTML.name), HTML.sha256, `${ID}: the HTML of Gutenberg #${GUTENBERG}`),
    }),
    units: (source, helpers) => storiesFor(source)[s].sections.flatMap(({ label, paragraphs }) => groupSection(paragraphs, helpers, label)),
  })),
};
