// La Maison Tellier, Guy de Maupassant: the collection as Maupassant last issued it (Paris, Paul Ollendorff, 1891), the
// eight stories of the first edition (Victor Havard, 1881) with Les Tombales added, and the dedication to Turgenev.
//
// Source: Project Gutenberg #11596 (https://www.gutenberg.org/ebooks/11596, released 1 March 2004, updated 2024,
// produced by Miranda van de Heijning, Wilelmina Mallière and the Online Distributed Proofreading Team from the page
// images of the Bibliothèque nationale de France on Gallica), the file fetchText caches as .cache/gutenberg/11596.txt,
// pinned by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs). Its title page reads "La Maison Tellier,
// 1891": Ollendorff's edition, the last in Maupassant's lifetime, which fr.wikisource also transcribes
// (Livre:Maupassant - La Maison Tellier.djvu, a scan on Wikimedia Commons). Edition: the collection as its author last
// issued it, complete.
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—). The .txt writes "oe" for the ligature, and the ebook's HTML does too (it was made in Latin-1, which has no œ),
// so the words the print sets with œ are given it from a list (LIGATURES: cœur, œil, sœur, chœur, bœuf, œufs, nœud,
// vœu, œuvre, mœurs, as the scan prints them), and every other word with "oe" must be one French spells so (moelle);
// the module throws on any other. French spacing is set at load (frenchSpacing: U+202F before ; ! ? » and after «,
// U+00A0 before :), paragraph by paragraph and line by line, in place of the transcription's unspaced marks. The long
// tale the clerk tells in Au printemps reopens each of its paragraphs with «, as the print does: those marks become the
// » that carries a quotation on (the guillemet de suite), as French sets it now and as the corpus reads it (REOPENED
// counts them). The text was read against fr.wikisource's transcription of the same printing, and each place where the
// two differ and the transcription's reading is doubtful was looked up on the scan (Wikimedia Commons, File:Maupassant
// - La Maison Tellier.djvu); fr.wikisource proved the less faithful of the two, and the transcription keeps even the
// print's own misprints ("Il se réunissaient"), which stay. Put right (ERRATA, each with its page): sixteen words the
// transcription misread (la rôle, broderie branche, reprît, valeur for voleur …), the acute accent it typed twice for
// an apostrophe, the marks with which the print reopens the letter in Histoire d'une fille de ferme on each of its
// lines, and a « it kept where the print reopens a quotation at a line's start; and eight places where the print's own
// quotation marks do not pair, each mended in the print's manner (a closing mark it leaves out, an opening one, a stray
// closing one after a line of dialogue opened with a dash), and the clerk's speech in Au printemps, which closes itself
// and the warning it quotes with one mark: the warning is set in “ ”, as French nests a quotation, and both close.
// Otherwise the text is the transcription's, the printing's spelling with it (grand'mère, vermout, Champs-Elysées).
//
// Set apart, on lines of their own as on the page: the songs the girls sing on the way back from the first communion
// (Béranger's Grand'mère and its refrain), Hugo's lines in Sur l'eau, M. Chenet's couplet in En famille, each line a
// line; the closing lines of the letter in Histoire d'une fille de ferme ("Pour ta mère affectionnée," over the
// signature); and the dedication's lines. The prose after them starts a line again.
//
// Books and sections: one book for each story, in the order of the book and of its table, titled as French titles them
// ("La Maison Tellier", "Sur l'eau", "Le Papa de Simon"). A story is cited by its title, or by its parts where the
// print numbers them ("I", "II": La Maison Tellier, Histoire d'une fille de ferme); the dedication, "À Ivan
// Tourgueneff", opens the first book as "Dédicace". The row of asterisks in Une partie de campagne parts two scenes: no
// passage runs across it, and the passage after it opens after a hard break (`breakBefore`), which no merge crosses
// (reviewable in scripts/lib/review.mjs).
//
// Grouping: groupCut (scripts/lib/sources/long-sentences.mjs) per scene, which groups as groupProse does after cutting
// each sentence longer than a card at its clauses, after a comma where no ; or : will do; a fragment too short for a
// passage of its own joins a neighbour (groupProse's `fragments`). No sentence ends inside a line of verse (GLUE), so a
// passage ends only at a line's end there. A quotation inside another is kept whole in its passage, since groupProse
// closes and reopens only the outer one. Each passage is then read back against the text, character by character
// (readBack), which proves that nothing is lost, repeated or changed, and gives it the text's own whitespace (the line
// breaks of the lines set apart, which grouping joins with spaces): the only characters a passage may add are the
// guillemets grouping sets where it cuts a quotation, with their narrow no-break space, recorded as its `opens` and
// `closes`. Nothing of the collection is left out: the module throws if anything would be.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { romanToInt } from "../../lib/parsers.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { groupCut } from "../../lib/sources/long-sentences.mjs";

const ID = "la-maison-tellier";
const GUTENBERG = 11596;
const SHA256 = "24ce578daf5617b7031fc51105840833fe8e744a4db18cf4d7d771a15546829f";

/** The stories, in order: the heading the transcription sets over each, and its title. */
export const STORIES = [
  { heading: "LA MAISON TELLIER", title: "La Maison Tellier" },
  { heading: "LES TOMBALES", title: "Les Tombales" },
  { heading: "SUR L'EAU", title: "Sur l'eau" },
  { heading: "HISTOIRE D'UNE FILLE DE FERME", title: "Histoire d'une fille de ferme" },
  { heading: "EN FAMILLE", title: "En famille" },
  { heading: "LE PAPA DE SIMON", title: "Le Papa de Simon" },
  { heading: "UNE PARTIE DE CAMPAGNE", title: "Une partie de campagne" },
  { heading: "AU PRINTEMPS", title: "Au printemps" },
  { heading: "LA FEMME DE PAUL", title: "La Femme de Paul" },
];
/** The dedication's blocks as transcribed, before the first story, and the lines it is set as. */
const DEDICATION = ["À", "IVAN TOURGUENEFF", "_Hommage d'une affection profonde et d'une grande admiration_", "GUY DE MAUPASSANT."];
const DEDICATION_LINES = ["À IVAN TOURGUENEFF", "Hommage d'une affection profonde et d'une grande admiration", "GUY DE MAUPASSANT."];
const DEDICATION_LABEL = "Dédicace";

/**
 * [the transcription's text, the text read, how many times]: its slips, and the print's slips in its quotation marks,
 * each checked on the scan of the 1891 printing on Wikimedia Commons (File:Maupassant - La Maison Tellier.djvu, the
 * scan's page given).
 */
const ERRATA = [
  // The transcription's misreadings, where the scan reads otherwise.
  ["jouait la rôle", "jouait le rôle", 1], // p. 16
  ["» reprît", "» reprit", 1], // p. 21
  ["broderie branche", "broderie blanche", 1], // p. 27
  ["coupée ça et là", "coupée çà et là", 1], // p. 38
  ["être ne dans", "être né dans", 1], // p. 94
  ["en pariant", "en parlant", 1], // p. 96
  ["pour reprendra", "pour reprendre", 1], // p. 97
  ["dans on sillon", "dans un sillon", 1], // p. 136
  ["des bardes", "des hardes", 1], // p. 196
  ["4° Passera l'église", "4° Passer à l'église", 1], // p. 198
  ["je yeux la voir", "je veux la voir", 1], // p. 211
  ["un valeur", "un voleur", 1], // p. 212
  ["Q'est-ce", "Qu'est-ce", 1], // p. 225
  ["main sûr", "main sur", 1], // p. 243
  ["genoux casses", "genoux cassés", 1], // p. 286
  ["tout prés du", "tout près du", 1], // p. 291
  // The acute accent typed for an apostrophe.
  ["l´éloignait", "l'éloignait", 1],
  ["puisqu´elles", "puisqu'elles", 1],
  // The letter's closing lines reopen its quotation, as the print does on each of its lines (the transcription drops
  // the marks); they carry it on as guillemets de suite.
  ["\n_Pour ta mère affectionnée_,", "\n«_Pour ta mère affectionnée_,", 1], // p. 124
  ["\nCÉSAIRE DENTU, _adjoint_.»", "\n«CÉSAIRE DENTU, _adjoint_.»", 1],
  // A « the transcription keeps where the print reopens the quotation at a line's start.
  ["marques «du travail", "marques du travail", 1], // p. 275
  // The print's own slips: a closing mark it leaves out, an opening one it leaves out, a closing one with none open.
  ["tu veux?--Il se leva", "tu veux?»--Il se leva", 1], // p. 68
  ["--D'où venez-vous donc?»", "--«D'où venez-vous donc?»", 1], // p. 70
  ["pas\nensemble.»", "pas\nensemble.", 1], // p. 153
  ["neuf au ministère?\n", "neuf au ministère?»\n", 1], // p. 170
  ["grand'chose.»", "grand'chose.", 1], // p. 178
  ["dit-elle.--Tiens!", "dit-elle.--«Tiens!", 1], // p. 254
  ["comment va-t-elle?\n", "comment va-t-elle?»\n", 1], // p. 261
  ["Grillon ce soir.--", "Grillon ce soir.»--", 1], // p. 320
  // The clerk's speech and the warning he quotes at its end close with one mark: the warning is set in “ ”, as French
  // nests a quotation, and both close.
  ["je vous dis: «Prenez", "je vous dis: “Prenez", 1], // p. 271
  ["nez gèle.»", "nez gèle.”»", 1],
];

/** The words the print sets with œ, which the transcription spells with "oe", and how many there are. */
const LIGATURES = ["cœur", "cœurs", "œil", "sœur", "sœurs", "chœur", "œufs", "nœud", "bœuf", "vœu", "vœux", "œuvre", "mœurs"];
const RESTORED = 119;
/** The words with "oe" that French spells so. */
const OE_KEPT = new Set(["moelle", "moelles"]);

/** The paragraphs set on a line of their own, by their opening as transcribed: the letter's closing lines. */
const LINES = ["«_Pour ta mère affectionnée_,", "«CÉSAIRE DENTU, _adjoint_.»"];
/** How many paragraphs reopen with « a quotation the one before leaves open (see carryQuotations). */
const REOPENED = 27;

/** A row of asterisks: a scene break. */
const ASTERISKS = /^\s*\*(?:\s+\*){4}\s*$/;
/** A scene break, among a section's paragraphs. */
const BREAK = Symbol("break");
/**
 * U+2060 WORD JOINER, between a sentence's end and the space after it inside a quotation that stands inside another
 * and inside a line of verse, while the text is grouped: groupProse closes and reopens only the outer quotation where a
 * passage cuts it, so the one inside is kept whole in its passage, and a passage ends only at a line's end (the
 * sentence rules see no sentence end there). Taken out again after grouping.
 */
const GLUE = "\u2060";
/** U+001F UNIT SEPARATOR, where two paragraphs meet in the text the passages are read back against. */
const SEAM = "\u001F";
/** A stop inside a line of verse, with any closing marks, before the space and more of the line. */
const STOP_IN_LINE = /([.!?…]+(?:[\u00A0\u202F]?[»”’)\]])*) (?=\S)/g;

/** The transcription's typography as the print's: no _underscores_ for italics, and the dash for its "--". */
const typography = (text) => text.replaceAll("_", "").replaceAll("--", "—");

/**
 * `text` with œ in each word LIGATURES lists; throws unless RESTORED words change, or where a word with "oe" is
 * neither one of them nor one French spells so (OE_KEPT).
 */
export function restoreLigatures(text) {
  const words = new Map(LIGATURES.map((word) => [word.replaceAll("œ", "oe"), word]));
  let restored = 0;
  const out = text.replace(/\p{L}*[Oo][Ee]\p{L}*/gu, (word) => {
    const lower = word.toLowerCase();
    if (OE_KEPT.has(lower)) return word;
    const ligature = words.get(lower);
    if (!ligature) throw new Error(`${ID}: "${word}" has "oe", and the module does not know how the print spells it`);
    restored++;
    return word[0] === word[0].toUpperCase() ? ligature[0].toUpperCase() + ligature.slice(1) : ligature;
  });
  if (restored !== RESTORED) throw new Error(`${ID}: ${restored} words take œ, not ${RESTORED}`);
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
 * one line, or lines set apart joined by "\n", with French spacing set; `before`, what parts it from the paragraph
 * before it: " ", or "\n" for one that starts a line) or BREAK, from the Gutenberg text without its boilerplate.
 */
export function storiesOf(body) {
  let text = body.replace(/\r\n?/g, "\n");
  for (const [printed, read, times] of ERRATA) {
    const found = text.split(printed).length - 1;
    if (found !== times) throw new Error(`${ID}: "${printed}" ${found} times, not ${times}`);
    text = text.replaceAll(printed, read);
  }
  const lines = restoreLigatures(text).split("\n");
  const end = lines.indexOf("TABLE");
  let from = 0;
  const starts = STORIES.map(({ heading }) => {
    const at = lines.indexOf(heading, from);
    if (at < 0 || (end >= 0 && at > end)) throw new Error(`${ID}: the heading "${heading}" is missing`);
    from = at + 1;
    return at;
  });
  if (end < starts.at(-1)) throw new Error(`${ID}: the table no longer follows the last story`);
  // The dedication, between the title page's year and the first story.
  const front = blocksOf(lines.slice(lines.indexOf("1891") + 1, starts[0])).map((block) => block.join(" ").trim());
  if (front.join("|") !== DEDICATION.join("|")) throw new Error(`${ID}: the dedication is ${JSON.stringify(front)}`);
  const stats = { reopened: 0, faults: [] };
  const seen = new Set();
  const stories = STORIES.map(({ title }, s) => {
    const sections = s === 0 ? [{ label: DEDICATION_LABEL, paragraphs: DEDICATION_LINES.map((line, i) => ({ text: frenchSpacing(line), before: i ? "\n" : " " })) }] : [];
    let afterLines = false;
    for (const block of blocksOf(lines.slice(starts[s] + 1, starts[s + 1] ?? end))) {
      const first = block[0].trim();
      if (block.length === 1 && /^[IVX]+$/.test(first)) {
        const number = romanToInt(first);
        const parts = sections.filter(({ label }) => label !== DEDICATION_LABEL);
        if (number !== parts.length + 1 || (number > 1 && parts[0].label !== "I")) throw new Error(`${ID}: part ${first} of ${title}`);
        sections.push({ label: first, paragraphs: [] });
        afterLines = false;
        continue;
      }
      if (!sections.length || (s === 0 && sections.length === 1)) {
        if (s === 0) throw new Error(`${ID}: ${title} does not open with its part I`);
        sections.push({ label: title, paragraphs: [] });
      }
      const current = sections.at(-1).paragraphs;
      if (block.length === 1 && ASTERISKS.test(block[0])) {
        current.push(BREAK);
        afterLines = false;
      } else if (block.every((line) => /^\s/.test(line))) {
        // Verse: each line a line, no sentence ending inside one.
        current.push({ text: block.map((line) => frenchSpacing(typography(line.trim())).replace(STOP_IN_LINE, `$1${GLUE} `)).join("\n"), before: "\n" });
        afterLines = true;
      } else if (block.some((line) => /^\s/.test(line))) {
        throw new Error(`${ID}: a block partly indented in ${title}: "${first}"`);
      } else {
        const raw = block.join(" ");
        const line = LINES.includes(raw);
        if (line) seen.add(raw);
        current.push({ text: frenchSpacing(typography(raw)), before: line || afterLines ? "\n" : " ", ...(line ? { line } : {}) });
        afterLines = line;
      }
    }
    for (const section of sections) {
      if (section.paragraphs[0] === BREAK || section.paragraphs.at(-1) === BREAK) throw new Error(`${ID}: a scene break at the edge of ${title}, ${section.label}`);
      if (!section.paragraphs.length) throw new Error(`${ID}: ${title}, ${section.label} is empty`);
      section.paragraphs[0] = { ...section.paragraphs[0], before: " " };
      section.paragraphs = carryQuotations(section.paragraphs, `${title}, ${section.label}`, stats);
    }
    return { title, sections };
  });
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

/** The stories of the last text read (the nine books read the same file). */
let parsed = { body: null, stories: null };
const storiesFor = (body) => (parsed.body === body ? parsed : (parsed = { body, stories: storiesOf(body) })).stories;

export default {
  id: ID,
  title: "La Maison Tellier",
  englishTitle: "Madame Tellier's Establishment",
  language: "fr",
  author: "Guy de Maupassant",
  category: "series-canons",
  yearLabel: "1881",
  description: "De la maison de Fécamp dont les filles s'en vont à une première communion jusqu'à la Grenouillère de La Femme de Paul, les neuf nouvelles du recueil, avec Histoire d'une fille de ferme et Une partie de campagne.",
  books: STORIES.map(({ title }, s) => ({
    title,
    load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
    units: (body, helpers) => storiesFor(body)[s].sections.flatMap(({ label, paragraphs }) => groupSection(paragraphs, helpers, label)),
  })),
};
