// La Vérité en marche, Émile Zola (Paris, Bibliothèque-Charpentier, Eugène Fasquelle, 1901): Zola's own collection of
// what he wrote on the Dreyfus affair from November 1897 to December 1900, J'accuse…! among it as the "Lettre à M.
// Félix Faure, président de la République" (L'Aurore, 13 January 1898), each piece with the note he set before it.
//
// Source: Project Gutenberg #56808, "La vérité en marche: L'affaire Dreyfus" (released 21 March 2018, produced by
// Madeleine Fournier from the Internet Archive's images), the file fetchText caches as .cache/gutenberg/56808.txt,
// pinned by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs). Its title page reads "Dixième mille …
// Paris, Bibliothèque-Charpentier, Eugène Fasquelle, éditeur … 1901": the first edition in a later thousand, which
// joins to the book, after its "FIN", the letter Zola wrote to his counsel Labori on 7 March 1901, "comme une note
// dernière". Edition: the book is Zola's, published in his lifetime and not revised after; no other proofread
// transcription of it was found (fr.wikisource's Œuvres critiques of 1906 is mostly untyped). J'accuse…! is not built
// apart, so that it does not appear twice in the catalog.
//
// The transcription was read against the print: archive.org holds a scan of the same printing (lavritenmarc00zola),
// and its own OCR (ABBYY) was aligned with the transcription word by word; every place where the two read differently,
// and where the scan's OCR gives a real word, was read on the page image, and so was every place where, the words
// agreeing, the two set a different mark (: ; ! ?) or a capital where the other has none. Twenty-seven slips of the
// transcription are put right (ERRATA, each read on the page image): fifteen words ("Nous lui disons" for its "Nom lui
// disons", "qu'il" for "gu'il", "Et les deux pièces" for "El", "le projet" for "lé", "servi à faire" for "faite",
// "souffler au peuple" for "souiller", "où se trouve le dénouement" for "prouve", "daté aussi de 1836" for "1830", "ces
// gens-là" for "ses", "vous ne l'avez obtenu" for "de", "on le verra plus tard" for "te", "des documents" for "dès",
// "celle du second à dix millions" for "a", "des amis à moi la disent" for "le", and the full stop that ends "son
// abomination totale." for its "»"), ten marks ("menace : avant" for "menace ! avant", commas and full stops it reads
// as semicolons) and two capitals. Eight pages drawn at random (1,607 words) were then read whole on the page images:
// their two differences were of the kinds that comparison then found everywhere (a mark, a capital), and nothing else
// differs. The print's own slips stay as the transcription has them ("qui ne ne paraît pas", in François Zola, II), and
// so do the two the transcription mends ("vraiment là", where the print has "la"; "ne se payera." with the full stop
// the print leaves out, both in the Lettres à la jeunesse and à la France).
//
// What is taken: Zola's Préface (dated 1 February 1901), the fourteen pieces in the print's order, each with the note
// he set on the back of its half-title ("Ces pages ont paru dans l'Aurore, le 13 janvier 1898." and what led him to
// write it), "Mon père" with its note and the three articles "François Zola", and the letter to Labori with the lines
// that introduce it. The letters and documents Zola quotes (the mayor of Aix, the duc de Rovigo, the ministry of war,
// the King's aide-de-camp, Soult) are part of his text and stay, with their headings, dates and signatures. Left out:
// the transcriber's credit line, the title pages and the table of contents, each half-title and the title repeated
// over each piece (they become its section), and the "FIN" before the letter to Labori.
//
// Cleaning, typography only: the transcription's _underscores_ for italics go, and its "--" is the dash the print sets
// (—); French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash). The documents Zola quotes open each paragraph with «, in the old way: each such mark becomes the » that carries
// a quotation on (the guillemet de suite), as French sets it now and as the corpus reads it (REOPENED). The
// transcription sets two letterheads in two columns, the letterhead at the left and the date at the right of its first
// line ("MINISTÈRE «Paris, 14 avril 1831." over "DE LA GUERRE"), and the ministry's summary of the first letter in a
// narrow column: the letterhead is read first, then the summary as one line, then the date (LAYOUT).
//
// Lines set apart, each on a line of its own as on the page: the date and signature of the Préface, the salutation
// that opens each letter ("Monsieur le Président,"), and in the documents quoted, each letterhead, date, address,
// salutation, closing formula and signature; the prose after them starts a line again.
//
// Sections: the Préface, then each piece by the title the print sets over it, in French spelling ("Lettre à M. Félix
// Faure, président de la République", the print's capital A being À), the three articles "François Zola" by their
// numbers ("François Zola, I"), and "Lettre à Me Labori" for the letter the print sets after its "FIN" with no title
// of its own. Each piece's note and its text are two scenes: the note is printed on the back of the half-title, apart
// from the text, so the passage after it opens after a hard break (`breakBefore`), which no merge crosses
// (reviewable in scripts/lib/review.mjs); so does each part of a piece after the print's ornament between parts (the
// transcription's row of asterisks).
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per section and per scene, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour, and
// lines set apart are grouped with what follows them. Nothing of the work is left out: the module throws if anything
// would be, and each passage is read back against the text, character by character, which proves that nothing is
// lost, repeated or changed. The only characters a passage may add are the guillemets grouping sets where it cuts a
// quotation, with their narrow no-break space, recorded as its `opens` and `closes`.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { BREAK, carriedSections, groupSection, typography } from "./madame-bovary.mjs";

const ID = "la-verite-en-marche";
const GUTENBERG = 56808;
const SHA256 = "709df76598312a7b9b25a02305f573bb302caff12de680cb012813e7f12f448f";
const TITLE = "La Vérité en marche";

/**
 * The transcription's slips, each read on the page image of archive.org's scan of the printing (see the header), as
 * [the transcription's text, the print's, how many times], applied to the file first.
 */
export const ERRATA = [
  ["belles. Nom lui disons", "belles. Nous lui disons", 1],
  ["vous\ngu'il parlait", "vous\nqu'il parlait", 1],
  ["en Algérie. El les deux", "en Algérie. Et les deux", 1],
  ["On sait que lé projet", "On sait que le projet", 1],
  ["servi à faite ce faux", "servi à faire ce faux", 1],
  ["permis de souiller au peuple", "permis de souffler au peuple", 1],
  ["où se prouve le dénouement", "où se trouve le dénouement", 1],
  ["daté aussi de 1830:", "daté aussi de 1836:", 1],
  ["vous mettez avec ses gens-là", "vous mettez avec ces gens-là", 1],
  ["juges que vous de\nl'avez obtenu", "juges que vous ne\nl'avez obtenu", 1],
  ["superbe, on te verra plus tard", "superbe, on le verra plus tard", 1],
  ["introduisant dès documents", "introduisant des documents", 1],
  ["second a dix millions", "second à dix millions", 1],
  ["des amis à moi le disent", "des amis à moi la disent", 1],
  ["abomination totale»", "abomination totale.", 1],
  // Marks and capitals, found by comparing the transcription's punctuation with the scan's OCR where the words agree.
  ["l'épouvantable menace! avant", "l'épouvantable menace: avant", 1],
  ["trois de nos Conseils de guerre", "trois de nos conseils de guerre", 1],
  ["te la dire? puisque", "te la dire, puisque", 1],
  ["Enfin; monsieur Brisson", "Enfin, monsieur Brisson", 1],
  ["je l'ai vécu; au fond", "je l'ai vécu, au fond", 1],
  ["survit au procès; et", "survit au procès et", 1],
  ["société pourrie;\net pour", "société pourrie,\net pour", 1],
  ["nous ferions plus; pour", "nous ferions plus, pour", 1],
  ["M. Hennet; Nous ne", "M. Hennet. Nous ne", 1],
  ["des\nnotes; des lettres", "des\nnotes, des lettres", 1],
  ["son œuvre, Sans qu'un", "son œuvre, sans qu'un", 1],
  ["religieuses! J'ai dit", "religieuses. J'ai dit", 1],
];

/**
 * The letterheads the transcription sets in two columns, read as the page is read: the letterhead, the ministry's
 * summary as one line, then the date, each a block of its own (see the header). [text, as read, times].
 */
export const LAYOUT = [
  ["  MINISTÈRE                      «Paris, 14 avril 1831.\n  DE LA GUERRE\n", "  MINISTÈRE\n  DE LA GUERRE\n", 1],
  [
    "  Invitation de faire parvenir\n  la description\n  du nouveau système\n  de fortification dont\n  il est l'inventeur.\n",
    "  Invitation de faire parvenir la description du nouveau système de fortification dont il est l'inventeur.\n\n «Paris, 14 avril 1831.\n",
    1,
  ],
  ["  AIDE DE CAMP          «Palais de Saint-Cloud, 9 octobre 1840.\n   DE SERVICE\n  PRÈS DU ROI\n", "  AIDE DE CAMP\n  DE SERVICE\n  PRÈS DU ROI\n\n «Palais de Saint-Cloud, 9 octobre 1840.\n", 1],
];

/**
 * The sections in reading order: each with the lines of its half-title (`half`, over the note Zola sets before the
 * piece) and of the title over its text (`title`), each heading over one or more blocks, as the transcription sets
 * them (trimmed). A piece with no note has no `half`.
 */
export const SECTIONS = [
  { label: "Préface", title: ["PRÉFACE"] },
  { label: "M. Scheurer-Kestner", half: ["M. SCHEURER-KESTNER"], title: ["M. SCHEURER-KESTNER"] },
  { label: "Le Syndicat", half: ["LE SYNDICAT"], title: ["LE SYNDICAT"] },
  { label: "Procès-verbal", half: ["PROCÈS-VERBAL"], title: ["PROCÈS-VERBAL"] },
  { label: "Lettre à la jeunesse", half: ["LETTRE A LA JEUNESSE"], title: ["LETTRE A LA JEUNESSE"] },
  { label: "Lettre à la France", half: ["LETTRE A LA FRANCE"], title: ["LETTRE A LA FRANCE"] },
  {
    label: "Lettre à M. Félix Faure, président de la République",
    half: ["LETTRE A M. FÉLIX FAURE"],
    title: ["LETTRE A M. FÉLIX FAURE", "PRÉSIDENT DE LA RÉPUBLIQUE"],
  },
  { label: "Déclaration au jury", half: ["DÉCLARATION AU JURY"], title: ["DÉCLARATION AU JURY"] },
  {
    label: "Lettre à M. Brisson, président du Conseil des ministres",
    half: ["LETTRE A M. BRISSON"],
    title: ["LETTRE A M. BRISSON", "PRÉSIDENT DU CONSEIL DES MINISTRES"],
  },
  { label: "Justice", half: ["JUSTICE"], title: ["JUSTICE"] },
  { label: "Le Cinquième Acte", half: ["LE CINQUIÈME ACTE"], title: ["LE CINQUIÈME ACTE"] },
  { label: "Lettre à Madame Alfred Dreyfus", half: ["LETTRE", "A MADAME ALFRED DREYFUS"], title: ["LETTRE A MADAME ALFRED DREYFUS"] },
  { label: "Lettre au Sénat", half: ["LETTRE AU SÉNAT"], title: ["LETTRE AU SÉNAT"] },
  {
    label: "Lettre à M. Loubet, président de la République",
    half: ["LETTRE A M. LOUBET"],
    title: ["LETTRE A M. LOUBET", "PRÉSIDENT DE LA RÉPUBLIQUE"],
  },
  { label: "Mon père", half: ["MON PÈRE"], title: ["MON PÈRE"] },
  { label: "François Zola, I", title: ["FRANÇOIS ZOLA", "I"] },
  { label: "François Zola, II", title: ["II"] },
  { label: "François Zola, III", title: ["III"] },
  { label: "Lettre à Me Labori", title: ["FIN"] },
];

/** The transcription's row of asterisks: the print's ornament between two parts of a piece, or between two pieces. */
const ORNAMENT = /^\*(?:\s+\*){4}$/;
/**
 * The blocks the print sets on lines of their own (dates, salutations, letterheads, closing formulas, signatures), by
 * their lines as transcribed (trimmed, joined with " | "): each line stays a line. Every block set in from the margin
 * must be one of these, or a paragraph of a document Zola quotes (two lines or more, set in by one space).
 */
const LINES = new Set([
  "Paris, le 1er février 1901.",
  "Émile ZOLA.",
  "Monsieur le Président,",
  "Messieurs les Jurés,",
  "Monsieur Brisson,",
  "Madame,",
  "Messieurs les Sénateurs,",
  "E. Z.",
  "«Aix, le 25 janvier 1869.",
  "«Monsieur,",
  "«Agréez, monsieur, l'assurance de ma considération très distinguée.",
  "«_Le maire d'Aix_,",
  "«P. Roux.»",
  "«Alger, le 17 septembre 1832.",
  "«Monsieur le Maréchal,",
  "«_Le général commandant en chef le corps d'occupation d'Afrique,_",
  "«Le duc de Rovigo.»",
  "MINISTÈRE | DE LA GUERRE",
  "BUREAU DU GÉNIE",
  "SECTION DU MATÉRIEL",
  "Invitation de faire parvenir la description du nouveau système de fortification dont il est l'inventeur.",
  "«Paris, 14 avril 1831.",
  "«Recevez l'assurance, de ma considération.",
  "«_Le ministre secrétaire d'État | de la guerre._",
  "«Pour le Ministre:",
  "«_Le lieutenant-général directeur_,",
  "«Saint-Cyr Nugues.»",
  "«A Paris, le 4 mai 1831.",
  "«_Le maréchal de camp_,",
  "«Prévost de Vernois.»",
  "AIDE DE CAMP | DE SERVICE | PRÈS DU ROI",
  "«Palais de Saint-Cloud, 9 octobre 1840.",
  "CABINET DU MINISTRE",
  "«Samedi, 10 octobre 1840.",
  "«_Le chef de cabinet_,",
  "«Bourjade.»",
  "_A Monsieur Zola, demeurant à Paris, rue Saint-Joseph, 10 bis._",
  "«Recevez, monsieur, l'assurance de ma parfaite considération.",
  "«_Le ministre de la guerre,_",
  "Soult.»",
  "Paris, 7 mars 1901.",
  "Mon cher et grand ami,",
  "Bien affectueusement à vous, mon cher et grand ami.",
  "ÉMILE ZOLA.",
]);
/** Paragraphs and lines that reopen with « a quotation the one before leaves open (the documents Zola quotes). */
const REOPENED = 36;
/** How many ornaments part two parts of a piece. */
const ORNAMENTS = 63;

/** Applies [text, read, times] entries to `text`, each found exactly `times` times or it throws. */
function applyEntries(text, entries, what) {
  let out = text;
  for (const [printed, read, times] of entries) {
    const found = out.split(printed).length - 1;
    if (found !== times) throw new Error(`${ID}: the ${what} "${printed.slice(0, 40)}" is in the text ${found} times, not ${times}`);
    out = out.replaceAll(printed, read);
  }
  return out;
}

/** The text as blocks of lines between blank lines: [{ at (1-based line), lines }]. */
function blocksOf(text) {
  const blocks = [];
  let block = null;
  for (const [i, line] of text.split("\n").entries()) {
    if (line.trim() === "") block = null;
    else if (block) block.lines.push(line);
    else blocks.push((block = { at: i + 1, lines: [line] }));
  }
  return blocks;
}

const trimmed = (block) => block.lines.map((line) => line.trim());
const spaced = (text) => frenchSpacing(typography(text));

/** How many blocks from `b` hold the lines `heading`, trimmed and in order, and nothing more (0 when they do not). */
function headingAt(blocks, b, heading) {
  let k = 0;
  let n = 0;
  while (n < heading.length && blocks[b + k]) {
    const lines = trimmed(blocks[b + k]);
    if (lines.some((line, i) => line !== heading[n + i])) return 0;
    n += lines.length;
    k += 1;
  }
  return n === heading.length ? k : 0;
}

/**
 * One block as a paragraph { text, kind }: a block set flush left is prose, its lines joined; one named in LINES keeps
 * each line as a line ("lines"); any other block set in from the margin must be a paragraph of a quoted document (two
 * lines or more), which is prose too. French spacing is set line by line.
 */
function paragraphOf(block, seen) {
  const lines = trimmed(block);
  const key = lines.join(" | ");
  if (LINES.has(key)) {
    seen.add(key);
    return { text: lines.map((line) => spaced(line)).join("\n"), kind: "lines" };
  }
  const indented = block.lines.some((line) => /^\s/.test(line));
  if (indented && (lines.length < 2 || !block.lines.every((line) => /^ \S/.test(line)))) {
    throw new Error(`${ID}: a block set in from the margin at line ${block.at}: "${key.slice(0, 80)}"`);
  }
  return { text: spaced(lines.join(" ")), kind: "prose" };
}

/** The book as [label, paragraphs] in reading order (see the header); throws on anything it does not expect. */
export function sectionsOf(raw) {
  const text = applyEntries(applyEntries(raw.replace(/\r\n?/g, "\n"), ERRATA, "erratum"), LAYOUT, "layout");
  const blocks = blocksOf(text);
  // The text starts at the Préface's title (the table of contents spells it in lower case).
  let b = blocks.findIndex((block) => headingAt(blocks, blocks.indexOf(block), SECTIONS[0].title) > 0);
  if (b < 0) throw new Error(`${ID}: the Préface is not found`);
  const seen = new Set();
  const sections = [];
  let ornaments = 0;
  /** The blocks of one section from `b` until the next heading (`next`), as paragraphs, with BREAK at an ornament. */
  const take = (section, next) => {
    for (; b < blocks.length; b++) {
      if (next && headingAt(blocks, b, next)) return;
      const lines = trimmed(blocks[b]);
      if (lines.length === 1 && ORNAMENT.test(lines[0])) {
        // An ornament before a heading or at a section's start parts two pieces, not two parts of one.
        const after = blocks[b + 1];
        if (!section.paragraphs.length || !after || (next && headingAt(blocks, b + 1, next))) continue;
        if (section.paragraphs.at(-1) === BREAK) throw new Error(`${ID}: two ornaments in a row at line ${blocks[b].at}`);
        section.paragraphs.push(BREAK);
        ornaments++;
        continue;
      }
      const paragraph = paragraphOf(blocks[b], seen);
      const previous = section.paragraphs.findLast((p) => p !== BREAK);
      paragraph.before = paragraph.kind === "prose" ? (previous && previous.kind !== "prose" ? "\n" : " ") : "\n";
      section.paragraphs.push(paragraph);
    }
    if (next) throw new Error(`${ID}: the heading "${next.join(" | ")}" is not found after "${section.label}"`);
  };
  for (const [s, spec] of SECTIONS.entries()) {
    const section = { label: spec.label, paragraphs: [] };
    sections.push(section);
    if (spec.half) {
      const k = headingAt(blocks, b, spec.half);
      if (!k) throw new Error(`${ID}: the half-title of "${spec.label}" is not where it should be (line ${blocks[b]?.at})`);
      b += k;
      // The note on the back of the half-title, then the text, after a hard break.
      take(section, spec.title);
      if (!section.paragraphs.length) throw new Error(`${ID}: no note before "${spec.label}"`);
      section.paragraphs.push(BREAK);
    }
    const k = headingAt(blocks, b, spec.title);
    if (!k) throw new Error(`${ID}: the title of "${spec.label}" is not where it should be (line ${blocks[b]?.at})`);
    b += k;
    const following = SECTIONS[s + 1];
    take(section, following ? following.half ?? following.title : null);
    if (section.paragraphs.at(-1) === BREAK || !section.paragraphs.length) throw new Error(`${ID}: "${spec.label}" has no text`);
  }
  if (ornaments !== ORNAMENTS) throw new Error(`${ID}: ${ornaments} ornaments part the pieces' parts, not ${ORNAMENTS}`);
  for (const key of LINES) if (!seen.has(key)) throw new Error(`${ID}: the lines "${key}" are not found`);
  return carriedSections(sections, { id: ID, reopened: REOPENED }).map(({ label, paragraphs }) => [label, paragraphs]);
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Truth on the March (J'accuse…!)",
  language: "fr",
  author: "Émile Zola",
  category: "history-documents",
  yearLabel: "1901",
  description:
    "De M. Scheurer-Kestner à la lettre au président Loubet, les articles et les lettres où Zola défend Dreyfus de 1897 à 1900, avec J'accuse…! adressé à Félix Faure et la défense de la mémoire de son père.",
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
