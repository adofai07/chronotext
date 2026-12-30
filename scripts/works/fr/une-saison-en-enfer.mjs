// Une saison en enfer, Arthur Rimbaud (Bruxelles, Alliance typographique (M.-J. Poot et Cie), 1873).
//
// Source: Project Gutenberg #56668 (released 2 March 2018, updated 7 June 2020, produced by Laura Natal Rodrigues and
// Marc D'Hooghe at Free Literature from the BnF's page images on Gallica), the file fetchText caches as
// .cache/gutenberg/56668.txt, pinned by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs). Its title
// page is the 1873 one ("Prix : Un Franc. Bruxelles, Alliance typographique (M.-J. Poot et Compagnie)"). Edition: the
// only one Rimbaud published himself, which is both his text and the one readers know.
//
// Checked against the print: the transcription was collated word for word with fr.wikisource's validated transcription
// of the same edition (Livre:Rimbaud - Une saison en enfer.djvu), and every place the two disagree was read on the page
// images of that scan (Wikimedia Commons, the BnF copy). The transcription follows the print where the wiki's departs
// from it ("reconfort", "Voici la punition", "j'aurai pu faire", "rhythmes", "un sombre ciel", "Pauvre innocent ! —
// L'enfer"); where it departs from the print itself it is put right (ERRATA): "poètes" for the print's "poëtes" and
// "sacrilège" for its "sacrilége" (the wiki modernises both, which the print does not), a » the print does not have
// after "Je suis veuve...", four points for the five after "Écoutez !", and the full stops after the titles of the
// poems "Chanson de la plus haute tour." and "Faim.", which it leaves out. Two misprints of the 1873 printing are
// corrected, as the wiki's validated text corrects them (it marks the second as a misprint) and editions since read
// them: "le clef du festin" (la clef, as the next paragraph has "cette clef") and "la domesticité même trop loin"
// (mène). The transcription also accents a few capitals the print sets plain ("Ô sorcières", "À moi"), as French
// typography does, and mends the print's doubled "que que j'ai rêvé".
//
// What is taken: the nine pieces, from "« Jadis, si je me souviens bien" to "avril-août, 1873.", with the poems set
// into "Alchimie du verbe" and their titles ("Chanson de la plus haute tour", "Faim"). Left out: the transcribers'
// credit, the title page and the print's table of contents ("TABLE").
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—); French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation). The print reopens each paragraph of the Vierge
// folle's confession with «, in the old way: each such mark becomes the » that carries a quotation on (the guillemet de
// suite), as French sets it now (carriedSections in madame-bovary.mjs; REOPENED counts them). The first piece opens
// with a « the print never closes: its paragraphs are read as they stand, and grouping closes the quotation at the end
// of the passage that opens it, the mark recorded as that passage's `closes`, which a merge drops again.
//
// Sections: the pieces under their headings as the print sets them ("Mauvais sang", "Délires I. Vierge folle. L'Époux
// infernal", "Délires II. Alchimie du verbe" …), the first, which the print opens with a row of asterisks and no
// heading, by its opening words ("« Jadis, si je me souviens bien… »"). The poems' lines keep their lines, a stanza
// after another a blank line, and the line or paragraph after a poem starts a line; the last line of the first poem,
// which the transcription sets flush left, is the poem's (VERSE_FLUSH).
//
// Scene breaks: the print parts "Mauvais sang" into eight parts, the prose and the poems of "Alchimie du verbe", and
// the two parts of "Adieu" with a short rule (fourteen in all, BREAK_BEFORE, where the wiki's validated transcription
// sets them, six of them read on the page images too). No passage runs across one, and the passage after it opens after
// a hard break (`breakBefore`), which no merge crosses (groupSection in madame-bovary.mjs).
//
// Grouping: groupSection (madame-bovary.mjs) per scene, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does, after cutting a sentence longer than a card at its
// clauses; no sentence ends inside a line of verse, a fragment too short for a passage of its own joins a neighbour,
// and each passage is read back against the text, character by character, which proves that nothing is lost, repeated
// or changed. Nothing of the work is left out: the module throws if anything would be.
//
// Size: about 7,000 words and 193 passages, fewer than the 250 of a full text, with parts of its own: a short work
// (SHORT_WORKS in src/data/books.test.ts; check-book --short).

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { BREAK, carriedSections, groupSection, typography } from "./madame-bovary.mjs";

const ID = "une-saison-en-enfer";
const GUTENBERG = 56668;
const SHA256 = "17b130cb5674a746fbd7f880a859400713e1458a8e7ef2212bd2f4761a02564d";
const TITLE = "Une saison en enfer";

/** The pieces: the lines of each heading as printed, and the label it is cited by. */
export const PIECES = [
  { heading: ["* * * * *"], label: "« Jadis, si je me souviens bien… »" },
  { heading: ["MAUVAIS SANG"], label: "Mauvais sang" },
  { heading: ["NUIT DE L'ENFER"], label: "Nuit de l'enfer" },
  { heading: ["DÉLIRES", "I", "VIERGE FOLLE", "L'ÉPOUX INFERNAL"], label: "Délires I. Vierge folle. L'Époux infernal" },
  { heading: ["DÉLIRES", "II", "ALCHIMIE DU VERBE"], label: "Délires II. Alchimie du verbe" },
  { heading: ["L'IMPOSSIBLE"], label: "L'Impossible" },
  { heading: ["L'ÉCLAIR"], label: "L'Éclair" },
  { heading: ["MATIN"], label: "Matin" },
  { heading: ["ADIEU"], label: "Adieu" },
];
/**
 * [as transcribed, as printed, times] (see the header): the transcription's departures from the print, then the two
 * misprints of the 1873 printing corrected.
 */
const ERRATA = [
  ["l'amour du sacrilège;", "l'amour du sacrilége;", 1],
  ["poètes et visionnaires", "poëtes et visionnaires", 1],
  ["Écoutez!....\n", "Écoutez!.....\n", 1],
  ["«Je suis veuve...»--J'étais veuve", "«Je suis veuve...--J'étais veuve", 1],
  ["    CHANSON DE LA PLUS HAUTE TOUR\n", "    CHANSON DE LA PLUS HAUTE TOUR.\n", 1],
  ["    FAIM\n", "    FAIM.\n", 1],
  ["rechercher le clef du festin", "rechercher la clef du festin", 1],
  ["la domesticité même trop", "la domesticité mène trop", 1],
];
/** The lines set apart in the prose: the titles of two poems, and the date that closes the work. */
const LINES = new Set(["CHANSON DE LA PLUS HAUTE TOUR.", "FAIM.", "avril-août, 1873."]);
/** The last line of the first poem of "Alchimie du verbe", which the transcription sets flush left as if it were prose. */
const VERSE_FLUSH = new Set(["Pleurant, je voyais de l'or--et ne pus boire.--"]);
/** The paragraphs a rule of the print stands before (see the header), by their opening words as transcribed. */
const BREAK_BEFORE = [
  "Si j'avais des antécédents",
  "Le sang païen revient!",
  "On ne part pas.",
  "Encore tout enfant,",
  "Les blancs débarquent.",
  "L'ennui n'est plus mon amour.",
  "Assez! Voici la punition.",
  "Loin des oiseaux, des troupeaux",
  "À quatre heures du matin, l'été,",
  "La vieillerie poétique",
  "Le loup criait sous les feuilles",
  "Je devins un opéra fabuleux:",
  "Cela s'est passé.",
  "Oui l'heure nouvelle",
];
/** How many paragraphs of the Vierge folle's confession reopen it with « (see the header). */
const REOPENED = 15;

/** The text's blocks: runs of lines between blank lines, each as its lines. */
function blocksOf(text) {
  const blocks = [];
  let block = null;
  for (const line of text.split("\n")) {
    if (line.trim() === "") block = null;
    else if (block) block.push(line);
    else blocks.push((block = [line]));
  }
  return blocks;
}

/**
 * The work as sections [{ label, paragraphs }] in reading order, each paragraph { text, kind, before }
 * (madame-bovary's: "prose", "lines" or "verse") or BREAK, with its quotations carried (carriedSections), from the
 * Gutenberg text without its boilerplate.
 */
export function sectionsOf(raw) {
  let text = raw.replace(/\r\n?/g, "\n");
  for (const [printed, read, times] of ERRATA) {
    const found = text.split(printed).length - 1;
    if (found !== times) throw new Error(`${ID}: the erratum "${printed.trim()}" is found ${found} times, not ${times}`);
    text = text.replaceAll(printed, read);
  }
  const start = text.indexOf("* * * * *");
  const end = text.search(/^ {4}TABLE$/m);
  if (start < 0 || end < start) throw new Error(`${ID}: the row of asterisks or the table is not found`);
  const blocks = blocksOf(text.slice(start, end));
  const sections = [];
  const breaks = new Set();
  let piece = 0;
  for (let b = 0; b < blocks.length; ) {
    const next = PIECES[piece];
    if (next && next.heading.every((line, k) => blocks[b + k]?.length === 1 && blocks[b + k][0].trim() === line)) {
      sections.push({ label: frenchSpacing(next.label), book: null, paragraphs: [] });
      piece++;
      b += next.heading.length;
      continue;
    }
    const section = sections.at(-1);
    const lines = blocks[b].map((line) => line.trim());
    const indented = blocks[b].every((line) => /^\s/.test(line));
    if (blocks[b].some((line) => /^\s/.test(line)) && !indented) throw new Error(`${ID}: a block partly indented: "${lines[0]}"`);
    const previous = section.paragraphs.findLast((p) => p !== BREAK);
    const opening = BREAK_BEFORE.find((words) => lines[0].startsWith(words));
    if (opening) {
      if (breaks.has(opening)) throw new Error(`${ID}: two paragraphs open with "${opening}"`);
      breaks.add(opening);
      section.paragraphs.push(BREAK);
    }
    let paragraph;
    if (LINES.has(lines.join(" "))) paragraph = { text: frenchSpacing(typography(lines.join(" "))), kind: "lines" };
    else if (indented || VERSE_FLUSH.has(lines[0])) paragraph = { text: lines.map((line) => frenchSpacing(typography(line))).join("\n"), kind: "verse" };
    else paragraph = { text: frenchSpacing(typography(lines.join(" "))), kind: "prose" };
    // A stanza after another, after a break or not, is set apart by a blank line; anything else after verse or a line
    // set apart starts a line.
    if (!previous) paragraph.before = " ";
    else if (paragraph.kind === "verse" && previous.kind === "verse") paragraph.before = "\n\n";
    else paragraph.before = paragraph.kind === "prose" && previous.kind === "prose" ? " " : "\n";
    section.paragraphs.push(paragraph);
    b++;
  }
  if (piece !== PIECES.length) throw new Error(`${ID}: ${piece} of the ${PIECES.length} pieces found`);
  if (breaks.size !== BREAK_BEFORE.length) throw new Error(`${ID}: no paragraph opens with ${BREAK_BEFORE.filter((w) => !breaks.has(w)).join(", ")}`);
  if (/[_[\]{}=#<>*]/.test(sections.flatMap((s) => s.paragraphs.filter((p) => p !== BREAK).map((p) => p.text)).join("\n"))) {
    throw new Error(`${ID}: a mark of the transcription is left`);
  }
  // The first piece opens with a « the print never closes (see the header): its paragraphs are read as they stand, and
  // grouping closes the quotation at the end of the passage that opens it.
  const [first, ...rest] = sections;
  for (const paragraph of first.paragraphs) Object.assign(paragraph, { glued: paragraph.text, endsNested: false });
  if (!first.paragraphs[0].text.startsWith("«\u202FJadis") || first.paragraphs.some((p) => p.text.slice(1).includes("«\u202FJadis"))) throw new Error(`${ID}: the first piece does not open with its «`);
  return [first, ...carriedSections(rest, { id: ID, reopened: REOPENED })].map(({ label, paragraphs }) => [label, paragraphs]);
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "A Season in Hell",
  language: "fr",
  author: "Arthur Rimbaud",
  category: "plays-epics",
  yearLabel: "1873",
  description: "Neuf proses où un damné raconte sa saison en enfer, son sang païen, les délires de la Vierge folle et de l'Époux infernal et l'alchimie du verbe, avant de vouloir être absolument moderne.",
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
