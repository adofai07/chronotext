// Jacques le Fataliste et son maître, Denis Diderot (written from 1765 to 1784, circulated in Grimm's manuscript
// Correspondance littéraire from 1778 to 1780; first printed by Buisson, Paris, 1796).
//
// Source: Project Gutenberg #39976 (https://www.gutenberg.org/ebooks/39976, released 12 June 2012, produced by Michael
// Roe, Jean-Adrien Brothier and the Online Distributed Proofreading Team from the page images of the Bibliothèque
// nationale de France on Gallica), the file fetchText caches as .cache/gutenberg/39976.txt, pinned by its SHA-256
// (gutenbergText in scripts/lib/sources/gutenberg.mjs); the ebook's HTML, pinned too, tells where each footnote ends
// and gives the œ the .txt writes as "oe". The printing is the Œuvres complètes de Diderot edited by Jules Assézat
// (Paris, Garnier frères, 1875), tome VI, pp. 9–287: the text of the 1796 edition as J.-L.-J. Brière established it in
// 1821, which Assézat checked against a copy that seems to have served for the first printing. Edition: the text drawn
// from the manuscripts Diderot left (the Leningrad and Vandeul copies) exists only in modern editions whose editors'
// work is protected; Assézat's is the best old printing, and the transcription keeps even the print's own slips
// ("Comment s'appelaient-il?"). fr.wikisource's validated transcription of the same volume was compared with it word
// by word: where the two differ and the scan was read (pp. 9, 16, 30, 120), the Gutenberg text has the print's
// reading each time, and fr.wikisource a modern spelling (poète, cortège, paie for the print's poëte, cortége, paye)
// or a slip (fermée, prendre, l'endroit for formée, pendre, l'étroit).
//
// What is taken: the novel, from "Comment s'étaient-ils rencontrés?" to "et qu'il s'endormait.", the fictitious
// editor's three paragraphs at the end included ("L'éditeur ajoute: La huitaine est passée…"). Left out: the
// transcribers' note, the title page, Assézat's "Notice préliminaire" and every footnote (Brière's, Assézat's, the
// variants), with their calls; and the square brackets Assézat sets around two passages the first edition lacks
// ("Comment va la gorge?…", "Ici Jacques reprit sa gourde…"), whose words stay.
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—); French spacing is set on every paragraph as it is read (frenchSpacing in scripts/lib/french-spacing.mjs: U+202F
// before ; ! ? » and after «, U+00A0 before :, and a space on each side of a dash, U+00A0 after one that opens a line
// or follows punctuation). ERRATA, each read on the scan: the full stop the print leaves out after one speaker's name
// (p. 120), and on p. 30 the transcription's "trouvèrent ils" for the print's "trou-vèrent-ils" broken at a line's end
// and a comma the print does not have ("à pendre ou assassiner"); the rest mend the quotation marks (below).
//
// Speakers: the print sets the dialogue as a play's, each speech under its speaker's name in small capitals on a line
// of its own ("LE MAÎTRE.", "JACQUES, à son maître.", "L'HÔTESSE."), and the narration between the speeches with no
// name. Here the name opens the speech's first paragraph, as a play's card sets it ("JACQUES. Mon capitaine
// ajoutait…"; `format: "play"`, so that the cards set it apart), and every paragraph starts a line of its own, so that
// the narration never reads as the speech before it. A passage that carries a speech on opens without the name, as the
// print's next paragraph does. The wider space the print leaves before the narrator takes up again after a dialogue
// parts no scenes: the novel has no scene breaks.
//
// Quotations: the stories told inside the novel quote in the old way, and their marks are set in today's, as the
// corpus reads them: a paragraph that reopens with « a quotation the one before leaves open carries it on with the
// guillemet de suite instead (REOPENED); a quotation the print leaves open where its narration takes up again is closed
// at the end of the paragraph before (closeLeftOpen, CLOSED); the dialogues of the stories, set with their speakers'
// names inside the teller's quotation (the hostess's story of Mme de La Pommeraye, Jacques's of Bigre, the master's of
// the chevalier), carry it on (CONTINUES). ERRATA: an exchange the print closes but never opens is opened, a mark that
// closes a dialogue set in the play's form and opened by none goes, Mme de La Pommeraye's avowal is closed where the
// hostess breaks off, and in three exchanges set as a quotation inside the teller's, longer than a card, their own
// marks go, as the print sets the first such exchange, so that a passage may end between two replies; with the
// guillemets that carry the teller's quotation on at the head of five speeches under their speakers' names.
//
// Sections: the novel has no parts or chapters, so its passages are cited by the stage of the story they fall in, the
// passages divided into five equal runs: Début, Première partie, Milieu, Dernière partie, Fin (TALE_STAGES.fr in
// scripts/lib/corpus-rules.mjs), as Le Père Goriot's are.
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs), which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour, and
// the lines of Ovid the narrator quotes keep their lines. Nothing of the novel is left out: the module throws if
// anything would be, and each passage is read back against the text, character by character, which proves that nothing
// is lost, repeated or changed and gives it the text's line breaks (`joinBefore` where a passage opens a paragraph).
// The only characters a passage may add are the guillemets grouping sets where it cuts a quotation, with their narrow
// no-break space, recorded as its `opens` and `closes`.
//
// The readers of the Gutenberg files and their HTML (loadWithHtml, restoreLigatures, footnotesOf, dropFootnotes,
// applyErrata, closeLeftOpen) are exported for the other works of the same kind: la-religieuse, lettres-persanes and
// contes-cruels.

import { TALE_STAGES } from "../../lib/corpus-rules.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { carriedSections, groupSection, readWork } from "./madame-bovary.mjs";

const ID = "jacques-le-fataliste";
const TITLE = "Jacques le Fataliste et son maître";
const GUTENBERG = 39976;
const SHA256 = "33832fa172321ca80a5bf81824ebe0d6e858f6056a77a42b1c95a5b06e4ded49";
/** The ebook's HTML: where its footnotes end, and the ligature the .txt writes as "oe". */
const HTML = {
  url: "https://gutenberg.pglaf.org/cache/epub/39976/pg39976-images.html",
  name: "fr/gutenberg/pg39976-images.html",
  sha256: "a2bd923daf642a91ade3138294faef4bbc91fec93a6322e1fe51eff745b3d171",
};

// ── Shared with la-religieuse.mjs, lettres-persanes.mjs and contes-cruels.mjs ───────────────────────────────────────

/** A text's letters and figures alone. */
export const lettersOf = (text) => text.replace(/[^\p{L}\p{N}]/gu, "");

/** The Gutenberg file and its HTML, each checked against its pin. */
export async function loadWithHtml(helpers, { id, gutenberg, sha256, html }) {
  const text = await gutenbergText(helpers, gutenberg, sha256);
  const page = pinned(await helpers.fetchWeb(html.url, html.name), html.sha256, `${id}: the HTML of Gutenberg #${gutenberg}`);
  return { text, html: page };
}

/**
 * A footnote's letters as matched: œ as oe, in lower case (the HTML sets small capitals in lower case), and the Latin
 * letters and figures alone (the .txt transliterates the Greek the HTML has: "[Greek: gastêr]"), its º for the HTML's
 * raised o.
 */
const noteLetters = (text) =>
  text
    .replace(/\[Greek: [^\]]*\]/g, "")
    .replace(/œ/g, "oe")
    .replace(/Œ/g, "OE")
    .replace(/º/g, "o")
    .replace(/ª/g, "a")
    .replace(/[^\p{Script=Latin}\p{N}]/gu, "")
    .toLowerCase();

/** The words of an HTML page, as text. */
const htmlWords = (html) => new Set(decodeEntities(html.replace(/<[^>]+>/g, " ")).normalize("NFC").match(/\p{L}+/gu));

/**
 * `text` with each word the .txt spells with "oe" spelled as the ebook's HTML spells it, where the HTML has it with
 * œ; throws unless `expected` words change, or where the HTML spells one word both ways.
 */
export function restoreLigatures(text, html, { id, expected }) {
  const words = htmlWords(html);
  let restored = 0;
  const out = text.replace(/\p{L}*[Oo][Ee]\p{L}*/gu, (word) => {
    const ligature = word.replace(/oe/g, "œ").replace(/Oe/g, "Œ").replace(/OE/g, "Œ");
    if (!words.has(ligature)) return word;
    if (words.has(word)) throw new Error(`${id}: the HTML spells "${word}" both ways`);
    restored++;
    return ligature;
  });
  if (restored !== expected) throw new Error(`${id}: ${restored} words take œ from the HTML, not ${expected}`);
  return out;
}

/**
 * The footnotes of a Gutenberg HTML file, by their label: the letters of each (`<div class="footnote">`, its own
 * label left out), so that a footnote the .txt sets over several blocks (a quotation, a verse, a second paragraph)
 * is known whole.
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
    const body = part.slice(0, end).replace(/<span class="pagenum">[\s\S]*?<\/span>/g, "");
    const label = /\[(\d+)\]/.exec(body)?.[1];
    if (!label) throw new Error(`a footnote without a label: ${body.slice(0, 80)}`);
    if (notes.has(label)) throw new Error(`two footnotes [${label}]`);
    const text = decodeEntities(body.replace(/<[^>]+>/g, " ")).normalize("NFC").replace(`[${label}]`, "");
    notes.set(label, noteLetters(text));
  }
  return notes;
}

/**
 * `text` (a Gutenberg .txt, its lines unwrapped by nothing) without its footnotes and their calls: each footnote is
 * the block that opens with its label ("[12] …") and the blocks after it that the HTML sets in the same footnote,
 * matched letter by letter, so that a footnote's own quotations and verse go with it. `from` is where the text taken
 * starts, a footnote above it not being looked for. With `endnotes`, the footnotes are not in `text` at all (they
 * follow the work in the file, and `text` is the work alone): only the calls go. Throws where a footnote's blocks do
 * not end as the HTML's, and where a call ("[12]") is left whose footnote is not found (or, with `endnotes`, is not
 * in the HTML).
 */
export function dropFootnotes(text, html, { id, from = 0, endnotes = false }) {
  const notes = footnotesOf(html);
  const head = text.slice(0, from);
  const blocks = text.slice(from).split(/(\n\s*\n)/);
  const kept = [];
  const found = new Set();
  for (let i = 0; i < blocks.length; i += 2) {
    const block = blocks[i];
    const label = /^\[(\d+)\](?:\s|$)/.exec(block)?.[1];
    if (endnotes || !label || !notes.has(label)) {
      kept.push(block, blocks[i + 1] ?? "");
      continue;
    }
    if (found.has(label)) throw new Error(`${id}: the footnote [${label}] twice`);
    found.add(label);
    const want = notes.get(label);
    let got = noteLetters(block.replace(`[${label}]`, ""));
    while (got !== want) {
      if (!want.startsWith(got) || i + 2 >= blocks.length) throw new Error(`${id}: the footnote [${label}] does not end as the HTML's: "${block.slice(0, 60)}"`);
      i += 2;
      got += noteLetters(blocks[i]);
    }
  }
  const calls = new Set();
  const body = kept.join("").replace(/\[(\d+)\]/g, (call, label) => {
    if (!(endnotes ? notes : found).has(label)) throw new Error(`${id}: a call ${call} whose footnote is not found`);
    calls.add(label);
    return "";
  });
  return { text: head + body, found, calls };
}

/** `text` with each erratum [found, read, times] applied; throws unless each is found `times` times. */
export function applyErrata(text, errata, id) {
  let out = text;
  for (const [found, read, times] of errata) {
    const n = out.split(found).length - 1;
    if (n !== times) throw new Error(`${id}: the erratum "${found}" is found ${n} times, not ${times}`);
    out = out.replaceAll(found, read);
  }
  return out;
}

/**
 * Closes the quotations a print leaves open, in the old way, where its narration takes up again (see carryQuotations
 * in scripts/works/fr/madame-bovary.mjs, whose reading this follows): a paragraph of prose that opens with neither a
 * guillemet nor a dash while a quotation is open, and is not one `continues` names by its opening words, follows the
 * end of the quotations open before it, so a closing mark with its narrow no-break space is put at the end of the
 * paragraph before for each. A paragraph or line that opens with « inside an open quotation, or with a dash and « ,
 * carries it on, as carryQuotations reads it. A scene break (a symbol among the paragraphs) ends any quotation too.
 * Returns the places closed, as "the paragraph's opening words", for the module to count.
 */
export function closeLeftOpen(paragraphs, { continues = [] } = {}) {
  let depth = 0;
  let previous = null;
  const closed = [];
  for (const paragraph of paragraphs) {
    if (typeof paragraph === "symbol") {
      if (depth > 0 && previous) {
        closed.push(`(a scene break after) ${previous.text.slice(-40)}`);
        previous.text += "\u202F»".repeat(depth);
      }
      depth = 0;
      previous = null;
      continue;
    }
    const lines = paragraph.text.split("\n");
    for (const [i, line] of lines.entries()) {
      let text = line;
      if (depth > 0 && i === 0 && paragraph.kind === "prose" && !/^[«»—]/.test(text) && !continues.some((words) => text.startsWith(words)) && previous) {
        closed.push(text.slice(0, 60));
        previous.text += "\u202F»".repeat(depth);
        depth = 0;
      }
      if (depth > 0 && text.startsWith("«\u202F")) text = text.slice(1);
      else if (depth > 0 && text.startsWith("—\u00A0«\u202F")) text = text.slice(4);
      for (const ch of text) {
        if (ch === "«") depth++;
        else if (ch === "»") depth = Math.max(0, depth - 1);
      }
    }
    previous = paragraph;
  }
  return closed;
}

// ── Jacques le Fataliste ────────────────────────────────────────────────────────────────────────────────────────────

/** The novel's heading, after Assézat's notice, and its last words. */
const HEADING = "JACQUES LE FATALISTE ET SON MAÎTRE";
const LAST = "et qu'il s'endormait.";
/** What the text ends before: a line set after it, so that the last heading has an end to look for. */
const END = "\u0000END";
/** How many words take œ from the HTML, in the novel. */
const LIGATURES = 90;

/** How many speeches the print sets under their speakers' names. */
const SPEECHES = 1328;
/** A speaker's heading: a name in capitals and its full stop, or a direction after a comma, or one in parentheses. */
const SPEAKER = /^(?:[A-ZÉÈÊÀÂÎÔÛÇ][A-ZÉÈÊÀÂÎÔÛÇ' -]*[A-ZÉÈÊÀÂÎÔÛÇ])(?:\.(?: \([^)]*\))?|, [^\n]*\.)$/u;

/** The blocks set apart, by their first line: the lines of Ovid the narrator quotes, and their reference. */
const SET_APART = new Map([
  ["Os illi sublime dedit, cœlumque tueri", "verse"],
  ["OVIDE, _Métam._, lib. I, v. 85.", "lines"],
]);

/**
 * The speakers of the stories told inside the novel, whose dialogues the print sets with their names as the novel's
 * own, inside the quotation of the one who tells them (the hostess's story of Mme de La Pommeraye, Jacques's of Bigre
 * and of Desglands, the master's of the chevalier): a speech of theirs carries the teller's quotation on. Each is
 * named by how its speeches open, the name and what follows it.
 */
export const CONTINUES = [
  "LE MARQUIS. ", "MADAME DE LA POMMERAYE. ", "MOI. ", "BIGRE LE PÈRE. ", "BIGRE LE FILS. ", "LE CHEVALIER. ", "DESGLANDS. ",
  "SON RIVAL. ", "L'EXEMPT. ", "L'EXEMPT, ", "LA PATISSIÈRE. ", "L'INTENDANT. ", "FOURGEOT. ", "FOURGEOT, ", "LE BRUN. ", "MERVAL. ",
];

/** How many paragraphs reopen with « a quotation the one before leaves open, carried on with the guillemet de suite. */
const REOPENED = 67;
/** How many quotations the print leaves open where its narration takes up again, closed there (closeLeftOpen). */
const CLOSED = 8;

/** [the transcription's text, the text read, how many times]. */
const ERRATA = [
  // The print drops the full stop after one speaker's name (p. 120).
  ["\n\nJACQUES\n\nIls étaient brocanteurs.", "\n\nJACQUES.\n\nIls étaient brocanteurs.", 1],
  // The transcription's slip where the print breaks "trou-vèrent-ils" at a line's end (p. 30).
  ["trouvèrent ils?", "trouvèrent-ils?", 1],
  // And the comma it sets where the print has none, on the same page.
  ["monnaie à pendre, ou\nassassiner", "monnaie à pendre ou\nassassiner", 1],
  // The square brackets Assézat sets around two passages the first edition lacks (his footnotes say so): the words
  // stay, the editor's marks go.
  ["\n\n[Comment va la gorge?\n", "\n\nComment va la gorge?\n", 1],
  ["et que j'aime à parler.]", "et que j'aime à parler.", 1],
  ["\n\n[Ici Jacques reprit sa gourde,", "\n\nIci Jacques reprit sa gourde,", 1],
  ["et que son maître\nne le serait jamais.]", "et que son maître\nne le serait jamais.", 1],
  // The exchange between Jacques and his master on the stolen horse, which the print closes but never opens.
  ["\n\n--Bâillez, bâillez, monsieur", "\n\n«--Bâillez, bâillez, monsieur", 1],
  // The mark that closes Mme de La Pommeraye's speech, after a dialogue the print sets in the play's form and opens
  // with no mark.
  ["on n'en vient pas à bout.»", "on n'en vient pas à bout.", 1],
  // Mme de La Pommeraye's avowal, which the print leaves open when the hostess breaks off her story.
  ["car en vérité je ne le suis pas...\n(Ma femme?", "car en vérité je ne le suis pas...»\n(Ma femme?", 1],
  // Three exchanges the print sets as a quotation inside the quotation of the one who tells them, each of its lines
  // opening with the guillemet that carries the teller's on (M. Le Pelletier and M. Aubertot; the exempt and the
  // pâtissier, and the exempt at the door), longer than a card: their own marks go, as the print
  // sets the first exchange of the exempt and the pâtissier, a line of the teller's quotation each, so that a passage
  // may end between two replies.
  ["M. Le Pelletier insiste. «Si vous saviez", "M. Le Pelletier insiste. Si vous saviez", 1],
  ["ne me fais pas prier...»", "ne me fais pas prier...", 1],
  ["L'exempt lui dit: «Rassure-toi", "L'exempt lui dit: Rassure-toi", 1],
  ["«--C'est cela.»", "«--C'est cela.", 1],
  ["dedans: «Qui est-ce?", "dedans: Qui est-ce?", 1],
  ["et tout sera fini.»", "et tout sera fini.", 1],
  // In the same story, the guillemet that carries the teller's quotation on at the head of five speeches set under
  // their speakers' names, which the speakers' names carry on here.
  ["L'EXEMPT.\n\n«Où est votre mari?", "L'EXEMPT.\n\nOù est votre mari?", 1],
  ["LA PATISSIÈRE.\n\n«Il n'y est pas.", "LA PATISSIÈRE.\n\nIl n'y est pas.", 1],
  ["L'EXEMPT, écartant le rideau.\n\n«Qui est-ce", "L'EXEMPT, écartant le rideau.\n\nQui est-ce", 1],
  ["L'INTENDANT.\n\n«C'est moi;", "L'INTENDANT.\n\nC'est moi;", 1],
  ["L'EXEMPT.\n\n«Vous mentez,", "L'EXEMPT.\n\nVous mentez,", 1],
];

/** The novel's paragraphs, in reading order, as one section. */
export function sectionsOf({ text, html }) {
  const start = text.indexOf(`\n${HEADING}\n`);
  const end = text.indexOf(LAST, start) + LAST.length;
  if (start < 0 || end < LAST.length) throw new Error(`${ID}: the novel's heading or its last words are not found`);
  const { text: noted } = dropFootnotes(text, html, { id: ID, from: start });
  let body = restoreLigatures(noted.slice(noted.indexOf(`\n${HEADING}\n`), noted.indexOf(LAST) + LAST.length), html, { id: ID, expected: LIGATURES });
  body = applyErrata(body, ERRATA, ID);
  // The print's wider space before the narrator's paragraphs after a dialogue parts no scenes.
  body = body.replace(/\n(?:[ \t]*\n){2,}/g, "\n\n");
  // A speaker's heading, on lines of its own in the print, opens its speech's first paragraph.
  let speakers = 0;
  body = body.replace(/(?<=\n\n)([^\n]+(?:\n[^\n]+)?)\n\n(?=\S)/g, (whole, heading) => {
    const line = heading.replace(/\n/g, " ");
    if (!SPEAKER.test(line)) return whole;
    speakers++;
    return `${line} `;
  });
  if (speakers !== SPEECHES) throw new Error(`${ID}: ${speakers} speeches under their speakers' names, not ${SPEECHES}`);
  return readWork(`${body}\n\n${END}\n`, { id: ID, volume: `Gutenberg #${GUTENBERG}`, headings: [{ lines: [HEADING], label: TITLE }], end: [END], setApart: SET_APART });
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Jacques the Fatalist and His Master",
  language: "fr",
  author: "Denis Diderot",
  category: "novels",
  format: "play",
  yearLabel: "1796 / 1875",
  description: "Chevauchant vers une destination que le narrateur refuse de dire, Jacques tente de conter ses amours à son maître, sans cesse interrompu par l'hôtesse du Grand-Cerf, les rencontres de la route et le narrateur lui-même.",
  books: [
    {
      title: TITLE,
      load: (helpers) => loadWithHtml(helpers, { id: ID, gutenberg: GUTENBERG, sha256: SHA256, html: HTML }),
      units: (source, helpers) => {
        const sections = sectionsOf(source);
        const closed = closeLeftOpen(sections[0].paragraphs, { continues: CONTINUES });
        if (closed.length !== CLOSED) throw new Error(`${ID}: ${closed.length} quotations closed where the narration takes up again, not ${CLOSED}:\n${closed.join("\n")}`);
        const [{ paragraphs }] = carriedSections(sections, { id: ID, reopened: REOPENED, continues: CONTINUES });
        for (const [i, paragraph] of paragraphs.entries()) if (i > 0 && paragraph.before === " ") paragraph.before = "\n";
        const units = groupSection(paragraphs, helpers, { id: ID, section: TITLE }).map(({ section, ...unit }, i, all) => ({ section: TALE_STAGES.fr[Math.floor((i * TALE_STAGES.fr.length) / all.length)], ...unit }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
