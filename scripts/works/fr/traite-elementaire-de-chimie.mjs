// Traité élémentaire de chimie, présenté dans un ordre nouveau et d'après les découvertes modernes, Antoine-Laurent
// Lavoisier (Paris, Cuchet, 1789, two tomes).
//
// Source: Project Gutenberg #52487 (tome I) and #52488 (tome II) (released 3 July 2016, updated 23 October 2024,
// produced by Claudine Corbasson and the Online Distributed Proofreading Team from the Internet Archive's images), the
// files fetchText caches as .cache/gutenberg/<id>.txt, each pinned by its SHA-256 (TOMES; gutenbergText in
// scripts/lib/sources/gutenberg.mjs). Their title pages read "A Paris, chez Cuchet … M. DCC. LXXXIX": the first edition,
// the one Lavoisier published (the later ones appeared after his death). The transcribers set the long s as s, took in
// the corrections of the errata the print sets at the end of tome II ("Fautes à corriger"), and mended a few slips,
// which they list; the spelling is the print's ("connoître", "tems", "&").
//
// What is taken: the Discours préliminaire; the first part (seventeen chapters, "De la formation des fluides aériformes
// … de la formation des acides"); the second part's Avertissement and the Observations Lavoisier sets after each of its
// tables; the third part ("Description des appareils & des opérations manuelles de la Chimie"), its Introduction and
// eight chapters. Left out, as not running text, the tables: the second part's forty-odd tables of
// substances and salts with their captions and the notes under them, and in the other parts the tables and the
// calculations the print sets out in columns (the weights of the materials and products of the vinous fermentation,
// the heat given off in the combustions, the corrections of a gas's volume), with the lines that head them ("Pour le
// produit A."). Also left out: the transcribers' notes and list of corrections, the title pages, the tables of contents,
// the plates and the "Explication des planches" (illustrations), the "Tables à l'usage des chimistes" (tables) and the
// table of matters at the end of tome II, the extracts from the registers of the Académie des sciences, the Société
// royale de médecine and the Société royale d'agriculture (their reports on the book, not Lavoisier's text), the
// errata list, Lavoisier's footnotes with their calls (the catalog leaves out notes, the author's own among them; two
// of them, [A] and [B], are notes the errata add), and every heading: each part's, chapter's and section's heading and
// title become its section or mark a hard break.
//
// Cleaning, typography only: the transcription's _underscores_ for italics go, and its "--" is the dash the print sets
// (—); French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash). The print sets the first word of each chapter and section in capitals ("C'EST un phénomène", "JE n'avois",
// "L'OXYGÈNE est"), a typographic opening, which is set as a word opening a sentence ("C'est", "L'oxygène"; "JUSQU'A" as
// "Jusqu'à"). The lists the print sets one item to a line in the text (the bases salifiables, the vegetable acids) keep
// their lines (LISTS). Condillac's passages quoted at the end of the Discours préliminaire are prose, each paragraph a
// paragraph, the second carried on with the guillemet de suite.
//
// Sections: "Discours préliminaire", "Première partie, chapitre premier" … "Première partie, chapitre XVII", "Seconde
// partie, avertissement", "Seconde partie, observations" (the Observations on all the tables, each opening after a
// hard break), "Troisième partie, introduction", "Troisième partie, chapitre premier" … "Troisième partie, chapitre
// VIII". Inside a chapter the print sets headings of its own (the experiments of chapter VIII and their "Préparation",
// "Effet", "Réflexions"; the combustions of chapter IX; the bases of chapter XVI; the §§ of the third part): no passage
// runs across one, and the passage after it opens after a hard break (`breakBefore`), which no merge crosses
// (reviewable in scripts/lib/review.mjs); so does the text after a table left out.
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per section and per scene, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour, and
// lines set apart are grouped with what follows them. The print's references to its plates, figures and sections
// ("planche IV, fig. 3", "pl. VI", "§. V") and its weights ("3 liv. 9 onces") end no sentence (REFERENCE). Two sentences run on into a table that is left out ("…sont eux-mêmes
// composés de", "…pesant savoir,"), and their passages end where the text leaves off. Nothing of the text taken is
// left out: the module throws if anything would be, and each passage is read back against the text, character by character, which proves that
// nothing is lost, repeated or changed. The only characters a passage may add are the guillemets grouping sets where
// it cuts a quotation, with their narrow no-break space, recorded as its `opens` and `closes`.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { BREAK, carriedSections, groupSection, typography } from "./madame-bovary.mjs";

const ID = "traite-elementaire-de-chimie";
const TITLE = "Traité élémentaire de chimie";

/** The two tomes: the Gutenberg file and the runs of text taken, each from its heading to the heading it ends before. */
export const TOMES = [
  {
    gutenberg: 52487,
    sha256: "5f040b767ef4d2ccb49459d1e1cde2f197435ac77f47af6d60d1ae1e2ea1fd4b",
    ranges: [
      [["DISCOURS", "PRÉLIMINAIRE."], ["TABLE", "DES CHAPITRES", "DU TOME PREMIER."]],
      [["PREMIERE PARTIE."], ["_Fin du Tome premier._"]],
    ],
  },
  {
    gutenberg: 52488,
    sha256: "d86bcc62976e4164feee5a6d9907d6326423ceb0d8119d0edb9fdcc9dbbf9121",
    ranges: [[["TROISIÈME PARTIE."], ["_FIN._"]]],
  },
];

/** The parts, as the print heads them. */
const PARTS = { "PREMIERE PARTIE.": "Première partie", "SECONDE PARTIE.": "Seconde partie", "TROISIÈME PARTIE.": "Troisième partie" };
/** The half-titles before a part. */
const HALF_TITLES = new Set(["TRAITÉ | ÉLÉMENTAIRE | DE CHIMIE."]);
/** The headings that open a section of their own (under the part, where there is one). */
const NAMED = { "DISCOURS | PRÉLIMINAIRE.": "Discours préliminaire", "AVERTISSEMENT.": "avertissement", "INTRODUCTION.": "introduction", OBSERVATIONS: "observations" };
/**
 * The blocks set in from the margin that are text, by their first line: the lists the print sets one item to a line
 * ("lines"), and Condillac's passages ("prose"). Every other block set in from the margin is a table, a calculation set
 * out in columns, a line that heads one, or a note under a table, and is left out.
 */
const LISTS = new Map([
  ["«Au lieu d'observer les choses que nous voulions connoître, nous", "prose"],
  ["»Ce moyen est d'autant plus difficile, qu'on se croit plus instruit.", "prose"],
  ["«Mais enfin les sciences ont fait des progrès, parce que les", "prose"],
  ["Oxide hydro-carboneux.", "lines"],
  ["Oxide carbone-hydreux.", "lines"],
  ["Acide hydro-carboneux.", "lines"],
  ["Acide carbone-hydreux.", "lines"],
  ["L'acide acét_eux_.", "lines"],
  ["L'acide lactique.", "lines"],
  ["La potasse.", "lines"],
  ["Trois alkalis.", "lines"],
]);
/** How many blocks set in from the margin each tome leaves out as tables (see LISTS). */
const TABLE_BLOCKS = [279, 17];
/** The first words the print sets in capitals that are not read letter for letter in lower case. */
const OPENINGS = new Map([["JUSQU'A", "Jusqu'à"]]);
/** Paragraphs that reopen with « a quotation the one before leaves open: Condillac's second passage opens with ». */
const REOPENED = 0;
/**
 * The print's references to its plates, figures, sections and pages ("planche IV, fig. 3", "pl. VI", "Chapitre II, §.
 * V & VI", "Voy. Mém. Acad. année 1784, pag. 593") and its weights before a figure ("3 liv. 9 onces", "2 liv. 9 onc. 1
 * gros"), whose full stops end no sentence; "plan." only before a plate's number ("plan. XII"), since it ends one as a
 * word ("sur le même plan. Ce"). While the text is grouped, U+2060 WORD JOINER stands between such a full
 * stop and the space after it, so that the sentence rules see no sentence end there; groupSection takes it out again.
 */
const REFERENCE = /(?<![\p{L}])((?:fig|pl|planc|pag|Voy|Mém|Acad|Académ)\.|plan\.(?= [IVXL]+[,.])|§\.(?= [IVXL]+\b| \d)|(?:liv|livr|onc|gr)\.(?= \d))( )/gu;
const GLUE = "\u2060";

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

/** A chapter's or a section's number as the print gives it: "premier", or its Roman numeral. */
const number = (word) => (word === "PREMIER" ? "premier" : word);
/** The first word of a chapter or a section, set in capitals by the print, as a word opening a sentence. */
function opening(text) {
  return text.replace(/^([A-ZÀ-ÝŒ]+(?:'[A-ZÀ-ÝŒ]+)?)(?=[\s,]|$)/u, (word) => {
    if (word.length < 2) return word;
    if (OPENINGS.has(word)) return OPENINGS.get(word);
    const lower = word.toLowerCase();
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  });
}

/**
 * One tome as sections [{ label, paragraphs }] (see the header): paragraphs { text, kind, before } or BREAK. Throws on a
 * block it does not expect.
 */
function readTome(text, tome, stats) {
  const volume = `Gutenberg #${tome.gutenberg}`;
  const blocks = blocksOf(text);
  const sections = [];
  let b = 0;
  let part = null;
  let current = null;
  let pendingBreak = false;
  let openWord = false;
  let skipNext = false;
  const newSection = (label) => {
    current = { label: label.charAt(0).toUpperCase() + label.slice(1), paragraphs: [] };
    sections.push(current);
    pendingBreak = false;
    openWord = true;
  };
  const breakHere = () => {
    if (current?.paragraphs.length) pendingBreak = true;
    openWord = true;
  };
  for (const [open, close] of tome.ranges) {
    let start = -1;
    for (let at = b; at < blocks.length && start < 0; at++) if (headingAt(blocks, at, open)) start = at;
    if (start < 0) throw new Error(`${ID}: "${open.join(" | ")}" is not found in ${volume}`);
    for (b = start; b < blocks.length && !headingAt(blocks, b, close); b++) {
      const block = blocks[b];
      const lines = trimmed(block);
      const joined = lines.join(" | ");
      const where = `line ${block.at} of ${volume}`;
      const indented = block.lines.every((line) => /^\s/.test(line));
      if (skipNext) {
        // The paragraph of a note the errata add, after its "Ajout dans l'errata du tome 2:".
        skipNext = false;
        continue;
      }
      if (/^\[Illustration/.test(lines[0])) continue;
      // Lavoisier's footnotes.
      if (/^\[(?:\d+|[A-Z])\] /.test(lines[0])) {
        skipNext = /:$/.test(joined);
        stats.notes++;
        continue;
      }
      const section = /^§\. (PREMIER|[IVX]+)\.(?: _.*_)?$/.exec(joined);
      if (section) {
        breakHere();
        continue;
      }
      if (!indented && !/\p{Ll}/u.test(joined.replace(/_/g, ""))) {
        // A heading in capitals.
        const chapter = /^CHAPITRE (PREMIER|[IVXL]+)\.$/.exec(joined);
        if (HALF_TITLES.has(joined)) continue;
        if (PARTS[joined]) {
          part = PARTS[joined];
          current = null;
        } else if (chapter) newSection(`${part}, chapitre ${number(chapter[1])}`);
        else if (NAMED[joined]) {
          const label = part ? `${part}, ${NAMED[joined]}` : NAMED[joined];
          if (current?.label === label.charAt(0).toUpperCase() + label.slice(1)) breakHere();
          else newSection(label);
        } else if (/^(?:EXPÉRIENCE PREMIÈRE|EXPÉRIENCE SECONDE|TROISIÈME EXPÉRIENCE|QUATRIÈME EXPÉRIENCE)\.$/.test(joined)) breakHere();
        else if (/^_TABLEAU [^a-z]*_$/.test(joined)) {
          stats.captions++;
          breakHere();
        } else throw new Error(`${ID}: a heading it does not know at ${where}: "${joined}"`);
        continue;
      }
      if (!indented && /^_[^_]*_\.?$/s.test(lines.join(" ").replace(/_\s+_/g, " "))) {
        // A title or a caption in italics: a part's, a chapter's or an Observation's title under its heading, a
        // heading inside a chapter, or a table's caption.
        if (/^_(?:TABLEAU|RÉCAPITULATION|Matériaux|Détail|Récapitulation)/.test(lines[0])) stats.captions++;
        breakHere();
        continue;
      }
      if (!current) throw new Error(`${ID}: text outside a section at ${where}: "${lines[0]}"`);
      let kind = "prose";
      if (indented) {
        kind = LISTS.get(lines[0]);
        if (!kind) {
          stats.tables[tome.index]++;
          stats.left.push(`${volume}:${block.at} ${joined.slice(0, 90)}`);
          breakHere();
          continue;
        }
        stats.lists.add(lines[0]);
      } else if (block.lines.some((line) => /^\s/.test(line))) throw new Error(`${ID}: a block partly set in at ${where}: "${lines[0]}"`);
      const clean = (line) => frenchSpacing(typography(line.replace(/\[(?:\d+|[A-Z])\]/g, "")).replace(/\s+/g, " ").trim());
      let paragraph = kind === "lines" ? { text: lines.map(clean).join("\n"), kind } : { text: clean(lines.join(" ")), kind };
      if (/[[\]{}|]/.test(paragraph.text)) throw new Error(`${ID}: a mark of the transcription left at ${where}: "${paragraph.text.slice(0, 80)}"`);
      if (openWord) {
        paragraph = { ...paragraph, text: opening(paragraph.text) };
        openWord = false;
      }
      if (pendingBreak) {
        current.paragraphs.push(BREAK);
        pendingBreak = false;
      }
      const previous = current.paragraphs.findLast((p) => p !== BREAK);
      paragraph.before = kind === "prose" ? (previous && previous.kind !== "prose" ? "\n" : " ") : "\n";
      current.paragraphs.push(paragraph);
    }
    if (b >= blocks.length) throw new Error(`${ID}: "${close.join(" | ")}" is not found in ${volume}`);
  }
  return sections;
}

/** The work as [label, paragraphs] in reading order, from the two tomes' texts. */
export function sectionsOf(texts) {
  const stats = { notes: 0, captions: 0, tables: [0, 0], left: [], lists: new Set() };
  const sections = TOMES.flatMap((tome, index) => readTome(texts[index].replace(/\r\n?/g, "\n"), { ...tome, index }, stats));
  for (const [t, n] of stats.tables.entries()) if (n !== TABLE_BLOCKS[t]) throw new Error(`${ID}: ${n} blocks of tables left out of tome ${t + 1}, not ${TABLE_BLOCKS[t]}`);
  for (const key of LISTS.keys()) if (!stats.lists.has(key)) throw new Error(`${ID}: the list "${key}" is not found`);
  for (const section of sections) {
    while (section.paragraphs.at(-1) === BREAK) section.paragraphs.pop();
    if (!section.paragraphs.length) throw new Error(`${ID}: the section "${section.label}" is empty`);
  }
  return carriedSections(sections, { id: ID, reopened: REOPENED }).map(({ label, paragraphs }) => {
    for (const paragraph of paragraphs) if (paragraph !== BREAK) paragraph.glued = paragraph.glued.replace(REFERENCE, `$1${GLUE}$2`);
    return [label, paragraphs];
  });
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Elements of Chemistry",
  language: "fr",
  author: "Antoine-Laurent Lavoisier",
  category: "history-documents",
  yearLabel: "1789",
  description:
    "Du calorique et de l'analyse de l'air à la décomposition de l'eau, à la fermentation et aux appareils du laboratoire, Lavoisier expose la chimie nouvelle, l'oxygène et sa nomenclature.",
  books: [
    {
      title: TITLE,
      load: (helpers) => Promise.all(TOMES.map((tome) => gutenbergText(helpers, tome.gutenberg, tome.sha256))),
      units: (texts, helpers) => {
        const units = sectionsOf(texts).flatMap(([section, paragraphs]) => groupSection(paragraphs, helpers, { id: ID, section }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
