// Contes cruels, Auguste de Villiers de L'Isle-Adam (Paris, Calmann Lévy, 1883).
//
// Source: Project Gutenberg #62874 (https://www.gutenberg.org/ebooks/62874, released 7 August 2020, produced by
// Clarity, Hans Pieterse and the Online Distributed Proofreading Team from the page images of the Internet Archive's
// Canadian Libraries), the file fetchText caches as .cache/gutenberg/62874.txt, pinned by its SHA-256 (gutenbergText in
// scripts/lib/sources/gutenberg.mjs), with the ebook's HTML, pinned too (loadWithHtml in
// scripts/works/fr/jacques-le-fataliste.mjs). The printing is Calmann Lévy's "sixième édition" (1893): the collection
// of 1883, whole and in its order, in its spelling (unaccented capitals, "A Monsieur…", "nécromans", "Mᵉ"). Edition:
// the text as first collected, in a later printing; the transcribers mended some forty printer's slips, which they list
// at the end of the file. fr.wikisource's transcription of the same printing (Livre:Villiers de L'Isle-Adam - Contes
// cruels.djvu, every page proofread) was compared with it word by word: the two differ in wording at some sixty places
// in 77,000 words, and at those read on the scan (pp. 22, 213 and 259) the Gutenberg text has the print's reading
// ("en se versant du thé", "dans une caverne", "de monstrueux nuages") and fr.wikisource a slip.
//
// What is taken: the twenty-eight tales, from Les Demoiselles de Bienfilâtre to L'Annonciateur, the épilogue, each with
// its dedication and its epigraphs, which are Villiers's. Left out: the transcribers' notes ("Au lecteur", and the list
// of their corrections), the half-title and title pages, the list of the author's other books, the half-title over
// the épilogue ("CONTES CRUELS / ÉPILOGUE"), the table, the closing "FIN", and Villiers's nine footnotes with their
// calls (the first signed, as by the book's editor, "Note de l'Éditeur"), as the catalog leaves out footnotes.
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—); French spacing is set on every paragraph and line as it is read (frenchSpacing in scripts/lib/french-spacing.mjs:
// U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a dash, U+00A0 after one that opens a
// line or follows punctuation). The transcription's apostrophe (’) and its œ are kept.
//
// Quotations, as the corpus reads them: a paragraph that reopens with « a quotation the one before leaves open carries
// it on with the guillemet de suite (REOPENED), and so does a reply that sets it before its dash (DASH_REOPENED). The
// print sets a reply of several paragraphs with a dash before its first and the guillemet de suite before each after
// it, but opens it with no «: a « is put before its dash, and where the print leaves it open when the next reply or the
// narration takes up, it is closed there (openDashReplies; OPENED, CLOSED). ERRATA: the epigraph of Le Désir d'être un
// homme, whose one closing mark closes Shakespeare's words and the words they quote, gets the second; the « that
// opens the last paragraph of Maryelle's reply, which nothing closes, goes; Conte d'amour's epigraph, set over its
// first poem, opens that poem's section; and a control character the transcription has for an apostrophe in
// L'Annonciateur ("n\u0092est") is the ’ it sets everywhere else.
//
// Lines set apart, each on a line of its own as on the page: the dedications ("A Monsieur Théodore de Banville."), the
// epigraphs and their sources, the indented lines of the text and its lines in capitals ("OUI!...", "LE MÊME... ET,
// CEPENDANT, PLUS BEAU!"); the seven poems of Conte d'amour are verse, each stanza after a blank line.
//
// Books and sections: a book for each tale, titled and cited as French titles them, the print's capitals in the case
// they take and with their accents ("Les Demoiselles de Bienfilâtre", "À s'y méprendre !", "Le Plus Beau Dîner du
// monde !"); Conte d'amour by its seven poems ("I. Éblouissement" … "VII. Rencontre"). The print parts the scenes of a
// tale with a wider space (Vox populi, Duke of Portland, Maryelle …) or, in L'Annonciateur, an asterisk: no passage runs
// across one, and the passage after it opens after a hard break (`breakBefore`), which no merge crosses (reviewable in
// scripts/lib/review.mjs).
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per scene, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do (Villiers's periods run long); a fragment too short for a passage of its
// own joins a neighbour, and a dedication and its epigraphs open the tale's first passage. Nothing of the collection is
// left out: the module throws if anything would be, and each passage is read back against the text, character by
// character, which proves that nothing is lost, repeated or changed. The only characters a passage may add are the
// guillemets grouping sets where it cuts a quotation, with their narrow no-break space, recorded as its `opens` and
// `closes`.

import { applyErrata, loadWithHtml, restoreLigatures } from "./jacques-le-fataliste.mjs";
import { carriedSections, groupSection, readWork, roman } from "./madame-bovary.mjs";

const ID = "contes-cruels";
const TITLE = "Contes cruels";
const GUTENBERG = 62874;
const SHA256 = "7adb3d455413c18da9e7b38bceceb9b43823e0bb93d0bbd060e1894034485800";
/** The ebook's HTML, for the ligature the .txt writes as "oe". */
const HTML = {
  url: "https://gutenberg.pglaf.org/cache/epub/62874/pg62874-images.html",
  name: "fr/gutenberg/pg62874-images.html",
  sha256: "cd9214383843c26c394b1a082ea979afa19ec452f3ea21b0a35583fb5909f0b0",
};
/** How many words take œ from the HTML. */
const LIGATURES = 0;

/** The tales in the order of the book and its table: the heading as printed, and the title they are cited by. */
export const TALES = [
  [["LES DEMOISELLES DE BIENFILATRE"], "Les Demoiselles de Bienfilâtre"],
  [["VÉRA"], "Véra"],
  [["VOX POPULI"], "Vox populi"],
  [["DEUX AUGURES"], "Deux augures"],
  [["L’AFFICHAGE CÉLESTE"], "L'Affichage céleste"],
  [["ANTONIE"], "Antonie"],
  [["LA MACHINE A GLOIRE", "S. G. D. G."], "La Machine à gloire"],
  [["DUKE OF PORTLAND"], "Duke of Portland"],
  [["VIRGINIE ET PAUL"], "Virginie et Paul"],
  [["LE CONVIVE DES DERNIÈRES FÊTES"], "Le Convive des dernières fêtes"],
  [["A S’Y MÉPRENDRE!"], "À s'y méprendre !"],
  [["IMPATIENCE DE LA FOULE"], "Impatience de la foule"],
  [["LE SECRET DE L’ANCIENNE MUSIQUE"], "Le Secret de l'ancienne musique"],
  [["SENTIMENTALISME"], "Sentimentalisme"],
  [["LE PLUS BEAU DINER DU MONDE!"], "Le Plus Beau Dîner du monde !"],
  [["LE DÉSIR D’ÊTRE UN HOMME"], "Le Désir d'être un homme"],
  [["FLEURS DE TÉNÈBRES"], "Fleurs de ténèbres"],
  [["L’APPAREIL POUR L’ANALYSE CHIMIQUE DU DERNIER SOUPIR"], "L'Appareil pour l'analyse chimique du dernier soupir"],
  [["LES BRIGANDS"], "Les Brigands"],
  [["LA REINE YSABEAU"], "La Reine Ysabeau"],
  [["SOMBRE RÉCIT, CONTEUR PLUS SOMBRE"], "Sombre récit, conteur plus sombre"],
  [["L’INTERSIGNE"], "L'Intersigne"],
  [["L’INCONNUE"], "L'Inconnue"],
  [["MARYELLE"], "Maryelle"],
  [["LE TRAITEMENT DU DOCTEUR TRISTAN"], "Le Traitement du docteur Tristan"],
  [["CONTE D’AMOUR"], "Conte d'amour"],
  [["SOUVENIRS OCCULTES"], "Souvenirs occultes"],
  [["CONTES CRUELS", "ÉPILOGUE", "L’ANNONCIATEUR", "L’ANNONCIATEUR"], "L'Annonciateur"],
];
/** The seven poems of Conte d'amour, each under its number and its title. */
const POEMS = [["ÉBLOUISSEMENT", "Éblouissement"], ["L’AVEU", "L'Aveu"], ["LES PRÉSENTS", "Les Présents"], ["AU BORD DE LA MER", "Au bord de la mer"], ["RÉVEIL", "Réveil"], ["ADIEU", "Adieu"], ["RENCONTRE", "Rencontre"]];
/** The first line of Conte d'amour's first poem, and the heading of the tale after it. */
const POEMS_START = "La Nuit, sur le grand mystère,";
const POEMS_END = "SOUVENIRS OCCULTES";
/** The book's own title over the first tale, and the line after the last. */
const BOOK_TITLE = "CONTES CRUELS";
const LAST = "FIN";
/** What the text ends before: a line set after it, so that the last heading has an end to look for. */
const END = "\u0000END";
/** The asterisk the print sets between two scenes, alone on its line. */
const ASTERISK = /^[ \t]+\*[ \t]*$/gm;
/** The scene breaks: a wider space between two paragraphs, or an asterisk. */
const BREAKS = 41;
/**
 * Villiers's footnotes, each an indented block under the paragraph that calls it (the first signed, as by the
 * book's editor, "Note de l'Éditeur", on a line of its own).
 */
const FOOTNOTE = /\n\n {4}\[(\d+)\] [^\n]*(?:\n {4,}\S[^\n]*)*(?:\n\n {4}_Note de l’Éditeur\._)?/g;
const FOOTNOTES = 9;

/** How many paragraphs reopen with « a quotation the one before leaves open, carried on with the guillemet de suite. */
const REOPENED = 4;
/** How many replies opened with a dash and a « carry on the quotation open before them (the guillemet de suite set before the dash). */
const DASH_REOPENED = 2;
/** How many replies of several paragraphs open with no « the quotation their guillemets de suite carry on (openDashReplies). */
const OPENED = 7;
/** How many of them the print leaves open where the next reply or the narration takes up, closed there. */
const CLOSED = 6;

/** [the transcription's text, the text read, how many times]. */
const ERRATA = [
  // Conte d'amour's epigraph, over its first poem in the print, opens that poem's section.
  // The epigraph of Le Désir d'être un homme closes Shakespeare's words and the words they quote with one mark, as
  // the print then did: the second is put in, so that each closes with its own.
  ["    dire: «Voilà un Homme!»\n", "    dire: «Voilà un Homme!»»\n", 1],
  // The « that opens the last paragraph of Maryelle's reply, carrying on a reply opened by a dash, which nothing
  // closes: it goes, as the reply's other paragraphs carry it on with none.
  ["\n«Mon cher, n’espère pas me persuader", "\nMon cher, n’espère pas me persuader", 1],
  ["CONTE D’AMOUR\n\n    «Et que Dieu ne te récompense jamais\n    du _bien_ que tu m’as fait!»\n\n      HENRI HEINE, l’_Intermezzo_.\n\n\nI\n\nÉBLOUISSEMENT\n\n", "CONTE D’AMOUR\n\n\nI\n\nÉBLOUISSEMENT\n\n    «Et que Dieu ne te récompense jamais\n    du _bien_ que tu m’as fait!»\n\n      HENRI HEINE, l’_Intermezzo_.\n\n", 1],
  // A control character (U+0092, the apostrophe of a Windows code page read as Latin-1) in L'Annonciateur, where the
  // transcription sets ’ everywhere else.
  ["n\u0092est plus celle des", "n’est plus celle des", 1],
];

/**
 * The blocks set apart, each line a line of its own: the dedications, the epigraphs and their sources, and in the
 * text the lines the print sets apart (an indented block of short lines, a line in capitals); the poems of Conte
 * d'amour are verse. They are found by their form and listed by their first lines (setApart).
 */
function setApartOf(body) {
  const headings = new Set([BOOK_TITLE, ...TALES.flatMap(([lines]) => lines), ...POEMS.flatMap(([heading], p) => [heading, roman(p + 1)])]);
  const setApart = new Map();
  let inPoems = false;
  for (const block of body.split(/\n[ \t]*\n/)) {
    const lines = block.split("\n").filter((line) => line.trim());
    if (!lines.length) continue;
    const first = lines[0].trim();
    // The poems of Conte d'amour, from the first stanza of the first (after the epigraph) to the next tale.
    if (first === POEMS_START) inPoems = true;
    if (first === POEMS_END) inPoems = false;
    if (headings.has(first)) continue;
    const indented = lines.every((line) => /^\s/.test(line));
    if (indented && lines.every((line) => line.trim().length < 70)) setApart.set(first, inPoems ? "verse" : "lines");
    else if (/^_A .*_\.?$/.test(first) && lines.length === 1) setApart.set(first, "lines");
    else if (!indented && lines.length === 1 && !/\p{Ll}/u.test(first) && /\p{Lu}{2}/u.test(first)) setApart.set(first, "lines");
  }
  return setApart;
}

/** The collection as sections [{ label, book, paragraphs }] in reading order. */
export function sectionsOf({ text, html }) {
  const start = text.indexOf(`\n${BOOK_TITLE}\n`);
  const end = text.indexOf(`\n\n${LAST}\n`, start);
  if (start < 0 || end < 0) throw new Error(`${ID}: the book's title or its last line is not found`);
  let body = text.slice(start, end);
  const notes = body.match(FOOTNOTE)?.length ?? 0;
  if (notes !== FOOTNOTES) throw new Error(`${ID}: ${notes} footnotes, not ${FOOTNOTES}`);
  body = body.replace(FOOTNOTE, "").replace(/\[(\d+)\]/g, "");
  body = restoreLigatures(applyErrata(body, ERRATA, ID), html, { id: ID, expected: LIGATURES });
  body = body.replace(ASTERISK, "");
  // The headings: each tale's, and in Conte d'amour each poem's number and title.
  const headings = [];
  for (const [t, [lines, title]] of TALES.entries()) {
    if (title === "Conte d'amour") {
      for (const [p, [heading, poem]] of POEMS.entries()) headings.push({ lines: [...(p === 0 ? lines : []), roman(p + 1), heading], label: `${roman(p + 1)}. ${poem}`, book: title });
    } else headings.push({ lines: t === 0 ? [BOOK_TITLE, ...lines] : lines, label: title, book: title });
  }
  // The wider space under a tale's heading, its dedication and its epigraph, before its first paragraph, parts no
  // scenes: it becomes the one blank line between two paragraphs.
  body = body.replace(/(\n[ \t]+[^\n]*|\n_A [^\n]*_\.?|\nS\. G\. D\. G\.)\n(?:[ \t]*\n){2,}(?=\S)/g, "$1\n\n");
  return readWork(`${body}\n\n\n${END}\n`, { id: ID, volume: `Gutenberg #${GUTENBERG}`, headings, end: [END], setApart: setApartOf(body), breaks: BREAKS });
}

/**
 * Opens and closes the quotation a reply carries on: the print sets a reply of several paragraphs with a dash before
 * its first and the guillemet de suite before each after it, and opens it with no «; it closes it with », or (in
 * Sentimentalisme) with nothing where the next reply or the narration takes up. Where a » closes a quotation none
 * opened (a guillemet de suite opening a paragraph, or a closing mark inside one), a « with its narrow no-break space
 * is put before the dash of the reply it ends: the nearest paragraph before it, or that paragraph itself, that opens
 * with a dash. A reply so carried on that its last paragraph leaves open is closed there, with a » and its narrow
 * no-break space, before the paragraph after it. Returns { opened, closed }, each by the paragraph's opening words,
 * for the module to count.
 */
export function openDashReplies(paragraphs) {
  const opened = [];
  const closed = [];
  let depth = 0;
  let reply = null;
  let carried = false;
  let previous = null;
  for (const paragraph of paragraphs) {
    if (typeof paragraph === "symbol") {
      if (carried && depth > 0) throw new Error(`${ID}: a scene ends inside a reply: "${previous.text.slice(-60)}"`);
      depth = 0;
      reply = null;
      carried = false;
      continue;
    }
    if (carried && depth > 0 && !paragraph.text.startsWith("»")) {
      closed.push(previous.text.slice(0, 50));
      previous.text += "\u202F»".repeat(depth);
      depth = 0;
    }
    if (depth === 0) carried = false;
    if (depth === 0 && paragraph.text.startsWith("—\u00A0")) reply = paragraph;
    const chars = [...paragraph.text];
    for (const [k, ch] of chars.entries()) {
      // A » that opens a line (a paragraph, or a line of verse) inside a quotation carries it on.
      if (ch === "«") depth++;
      else if (ch === "»" && !((k === 0 || chars[k - 1] === "\n") && depth > 0)) {
        if (depth > 0) depth--;
        else if (reply && reply !== paragraph && k === 0) {
          // A guillemet de suite after the reply's first paragraph: the reply opens with «, which this carries on.
          opened.push(reply.text.slice(0, 50));
          reply.text = `«\u202F${reply.text}`;
          reply = null;
          carried = true;
          depth = 1;
        } else if (reply === paragraph || (reply && k > 0)) {
          opened.push(reply.text.slice(0, 50));
          reply.text = `«\u202F${reply.text}`;
          reply = null;
        } else throw new Error(`${ID}: a closing mark with no reply to open: "${paragraph.text.slice(Math.max(0, k - 60), k + 1)}"`);
      }
    }
    previous = paragraph;
  }
  if (carried && depth > 0) throw new Error(`${ID}: a section ends inside a reply: "${previous.text.slice(-60)}"`);
  return { opened, closed };
}

/** The tales of the last text read (the books read the same file). */
let parsed = { source: null, sections: null };
function sectionsFor(source) {
  if (parsed.source !== source) {
    const sections = sectionsOf(source);
    const replies = sections.map(({ paragraphs }) => openDashReplies(paragraphs));
    const opened = replies.flatMap((r) => r.opened);
    const closed = replies.flatMap((r) => r.closed);
    if (opened.length !== OPENED) throw new Error(`${ID}: ${opened.length} replies opened, not ${OPENED}:\n${opened.join("\n")}`);
    if (closed.length !== CLOSED) throw new Error(`${ID}: ${closed.length} replies closed, not ${CLOSED}:\n${closed.join("\n")}`);
    parsed = { source, sections: carriedSections(sections, { id: ID, reopened: REOPENED, dashReopened: DASH_REOPENED }) };
  }
  return parsed.sections;
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Cruel Tales",
  language: "fr",
  author: "Auguste de Villiers de L'Isle-Adam",
  category: "series-canons",
  yearLabel: "1883",
  description: "Des demoiselles de Bienfilâtre à L'Annonciateur, les vingt-huit contes du recueil, de Véra, l'épouse morte que l'amour du comte d'Athol fait revivre, à L'Intersigne et à la Machine à gloire.",
  books: TALES.map(([, title]) => ({
    title,
    load: (helpers) => loadWithHtml(helpers, { id: ID, gutenberg: GUTENBERG, sha256: SHA256, html: HTML }),
    units: (source, helpers) =>
      sectionsFor(source)
        .filter(({ book }) => book === title)
        .flatMap(({ label, paragraphs }) => groupSection(paragraphs, helpers, { id: ID, section: label })),
  })),
};
