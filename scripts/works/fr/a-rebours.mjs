// À rebours, Joris-Karl Huysmans (Paris, Charpentier, 1884), with the preface Huysmans wrote for the edition of 1903,
// "Préface écrite vingt ans après le roman".
//
// Source: Project Gutenberg #56149 (https://www.gutenberg.org/ebooks/56149, released 9 December 2017, updated 2024,
// produced by Clarity, Eleni Christofaki and the Online Distributed Proofreading Team from page images of The Internet
// Archive's Canadian Libraries), the file fetchText caches as .cache/gutenberg/56149.txt, pinned by its SHA-256
// (gutenbergText in scripts/lib/sources/gutenberg.mjs). It transcribes the Librairie des Amateurs' illustrated edition
// (Paris, A. Ferroud, 1920; etchings by Auguste Leroux, engraved by E. Decisy), which prints the text of 1903 with its
// preface. Edition: Huysmans's final text, the preface his own and kept; fr.wikisource has a validated transcription of
// the Crès edition of 1922, and one pinned download is taken. The transcribers mended the printer's obvious errors and
// kept the printing's spelling unharmonised.
//
// Cleaning: everything before the preface (the transcribers' note, the statement of the print run, the title pages) and
// from the "TABLE DES HORS-TEXTE" on (the list of plates and the colophon) goes, and so does every [Illustration: …]
// caption. The print sets the first word of the preface and of each chapter in capitals ("JE pense", "PLUS de deux
// mois", "CAHIN-CAHA, quelques jours"), a typographic opening, which is set as a word opening a sentence ("Je pense").
// Typography only: the transcribers' _underscores_ for italics go and their "--" is the dash the print sets (—); French
// spacing is set at load (frenchSpacing: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side
// of a dash, U+00A0 after one that opens a line or follows punctuation), paragraph by paragraph and line by line, in
// place of the transcription's unspaced marks and of the dashes it runs together with the words on either side. The
// print sets a quotation of several paragraphs or lines in the old way, each reopening it with « (the Gospel of St.
// Matthew in chapter V, Flaubert's Chimera and Sphinx, Mallarmé's verses in chapter XIV): those marks become the » that
// carries a quotation on (the guillemet de suite), as French sets it now and as the corpus reads it (REOPENED counts
// them).
//
// Set apart, on lines of their own as on the page (the line before each ends there, the text after starts a new line,
// and no passage ends inside a line): the preface's signature ("J.-K. HUYSMANS." over "(1903.)"), the verses of Verlaine (with the dotted line that
// stands for those left out), Corbière and Mallarmé in chapter XIV, each line a line, and the doctor's prescription in
// chapter XV, each ingredient a line, its columns one space apart.
//
// Sections: the preface ("Préface écrite vingt ans après le roman"), the notice on des Esseintes's family ("Notice")
// and the sixteen chapters, numbered as the print numbers them ("Chapitre I"). The preface and chapter X each have a
// part the print sets apart with a row of asterisks; each part is grouped by itself.
//
// Grouping: groupCut (scripts/lib/sources/long-sentences.mjs) per part, which groups as groupProse does after cutting
// each sentence longer than a card at its clauses, after a comma where no ; or : will do; a fragment too short for a
// passage of its own joins a neighbour (groupProse's `fragments`). Where such a cut falls inside a quotation, the marks
// groupCut adds are given the narrow no-break spaces French sets inside « » (frenchMarks), and each unit records
// those at its start and end as `opens` and `closes` (see joinUnits in scripts/lib/repeats.mjs). A quotation inside
// another is kept whole in its passage, since groupProse closes and reopens only the outer one, and so is the title of
// Baudelaire's prose poem in chapter I, whose English and French halves a dash parts after a stop (TITLE_STOP). Nothing
// of the novel is left out: the module throws if anything would be, and checks that every letter of each part arrives.

import { keepMarks } from "../../lib/chunker.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { romanToInt } from "../../lib/parsers.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { groupCut } from "../../lib/sources/long-sentences.mjs";

const ID = "a-rebours";
const GUTENBERG = 56149;
const SHA256 = "cbc8a9beabecf40f52e4f06af813745b7ca378f99f3c6488ea1b3b68416c7e4b";
const TITLE = "À rebours";

/** The preface's heading, over its subtitle, and the section it is cited as. */
const PREFACE = ["PRÉFACE", "ÉCRITE VINGT ANS APRÈS LE ROMAN"];
const PREFACE_LABEL = "Préface écrite vingt ans après le roman";
/** The notice's heading, and the section it is cited as. */
const NOTICE = "NOTICE";
const NOTICE_LABEL = "Notice";
/** How many chapters the novel has, numbered by the print in Roman numerals alone. */
const CHAPTERS = 16;
/** The row of asterisks the print parts a section with. */
const BREAK = /^\s+\*(?:\s+\*){4}$/;

/**
 * The words in capitals the print opens the preface and each chapter with, a typographic opening set as a word that
 * opens a sentence (each checked, in order).
 */
const OPENINGS = ["JE", "PLUS", "APRÈS", "UNE", "UNE", "EN", "ENFONCÉ", "DEPUIS", "IL", "CES", "PENDANT", "LES", "DURANT", "LA", "CAHIN-CAHA", "ALLUMÉ", "DES"];

/**
 * The runs of indented lines the novel sets apart, by their first line, and how each is read: `lines`, each line of
 * its own, its columns one space apart.
 */
const SET_APART = new Map([
  ["J.-K. HUYSMANS.", "lines"],
  ["_Le soir tombait, un soir équivoque d'automne:", "lines"],
  ["_Car nous voulons la nuance encore,", "lines"],
  ["_Obscène confesseur des dévotes mort-nées_.", "lines"],
  ["_Éternel féminin de l'éternel jocrisse_,", "lines"],
  ["«.....                          _O miroir!_", "lines"],
  ["«_Alors m'éveillerai-je à la ferveur première,_", "lines"],
  ["_Huile de foie de morue_   20 _grammes_", "lines"],
]);

/**
 * How many paragraphs (or lines of a run set apart) reopen with « a quotation the one before leaves open, as the
 * print sets a quotation of several paragraphs or lines. Each becomes the guillemet de suite that carries the quotation
 * on (carryQuotations).
 */
const REOPENED = 15;

/**
 * U+2063 INVISIBLE SEPARATOR, at the end of a paragraph or a line that a line break follows on the page (before a run
 * set apart, between its lines, and after it): grouping joins the next paragraph after it with a space, and the two
 * become a line break. It keeps the sentence rules from seeing a sentence end there, so a run set apart stays whole
 * with the text that introduces it.
 */
const LINE = "\u2063";
/**
 * U+2060 WORD JOINER, between a sentence's end and the space after it inside a quotation that stands inside another,
 * and inside a line set apart, while the text is grouped: groupProse closes and reopens only the outer quotation where
 * a passage cuts it, so the one inside is kept whole in its passage, and a line is never cut (the sentence rules see no
 * sentence end there). Taken out again after grouping.
 */
const GLUE = "\u2060";
/** A passage that ends where the page breaks a line: LINE, and the » that closes a quotation it cuts, if any. */
const ENDS_LINE = /\u2063(\u202F»)?$/;
/**
 * The one stop inside a quotation that ends no sentence: the title of Baudelaire's prose poem in chapter I, in English
 * and then in French with a dash between them ("Any where out of the world. — N'importe où, hors du monde"), which
 * stays whole in its passage (GLUE after the stop).
 */
const TITLE_STOP = "«\u202FAny where out of the world. —";

/** A text's letters and figures alone. */
const wordsOf = (text) => text.replace(/[^\p{L}\p{N}]/gu, "");

/** The transcription's typography as the print's: no _underscores_ for italics, and the dash for its "--". */
const typography = (text) => text.replaceAll("_", "").replaceAll("--", "—");

/** The text's paragraphs: runs of lines between blank lines, each as its lines. */
const blocksOf = (lines) => {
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
};

/** True when every line of a block is indented. */
const indented = (block) => block.every((line) => /^\s/.test(line));

/**
 * One part's blocks as its paragraphs ({ text, apart }): the text's own, and the runs set apart as SET_APART reads them
 * (`apart`), French spacing set, and LINE where the page breaks a line.
 */
function paragraphsOf(blocks, section, seen) {
  const out = [];
  const spaced = (text) => frenchSpacing(typography(text));
  for (let i = 0; i < blocks.length; i++) {
    if (!indented(blocks[i])) {
      const text = spaced(blocks[i].map((line) => line.trim()).join(" "));
      if (text.includes(TITLE_STOP)) seen.add(TITLE_STOP);
      out.push({ text: text.replace(TITLE_STOP, TITLE_STOP.replace(". —", `.${GLUE} —`)), apart: false });
      continue;
    }
    const run = [blocks[i]];
    while (i + 1 < blocks.length && indented(blocks[i + 1])) run.push(blocks[++i]);
    const first = run[0][0].trim();
    if (!SET_APART.has(first)) throw new Error(`${ID}: an indented run in ${section} that the module does not know: "${first}"`);
    seen.add(first);
    // The line before the run ends there, each line of the run ends a line, and so does the run.
    if (out.length) out[out.length - 1].text += LINE;
    // No sentence ends inside a line of verse or of the prescription (the dots before Mallarmé's "O miroir!").
    const lines = run.flat().map((line) => spaced(line.trim().replace(/\s{2,}/g, " ")).replace(/([.!?…][\u00A0\u202F]?[»”’)]*) (?=\S)/g, `$1${GLUE} `));
    out.push({ text: lines.map((line) => `${line}${LINE}`).join(" "), apart: true });
  }
  return out;
}

/**
 * A section's parts with their quotations as the corpus reads them: a paragraph, or a line of a run set apart, that
 * reopens with « a quotation the one before leaves open carries it on with the guillemet de suite instead (counted in
 * `stats.reopened`), and every quotation opens and closes within the part. A paragraph of narration inside an open
 * quotation (where the print forgot a closing mark, or closed two with one; a run set apart may stand inside one), a
 * closing mark with no quotation open, and a part that ends inside one go to `stats.faults`. The sentences of a
 * quotation inside another are glued together (GLUE).
 */
function carryQuotations(paragraphs, section, stats) {
  let depth = 0;
  const out = paragraphs.map(({ text: paragraph, apart }) =>
    paragraph
      .split(`${LINE} `)
      .map((line, i) => {
        let text = line;
        if (depth > 0 && text.startsWith("«\u202F")) {
          stats.reopened++;
          text = `»${text.slice(1)}`;
        } else if (depth > 0 && i === 0 && !apart && !/^[»—–]/.test(text)) stats.faults.push(`${section}: narration inside a quotation: "${text.slice(0, 60)}"`);
        let built = "";
        for (const [k, ch] of [...text].entries()) {
          if (ch === "«") depth++;
          else if (ch === "»" && !(k === 0 && depth > 0)) {
            if (depth === 0) stats.faults.push(`${section}: a closing mark with none open: "${text.slice(Math.max(0, k - 50), k + 1)}"`);
            depth = Math.max(0, depth - 1);
          }
          // Inside a quotation inside another, a sentence's end is glued to the next (see GLUE).
          built += ch === " " && depth >= 2 && /[.!?…][\u00A0\u202F]?[»”’)]*$/.test(built) ? `${GLUE} ` : ch;
        }
        return built;
      })
      .join(`${LINE} `),
  );
  if (depth !== 0) stats.faults.push(`${section}: ends inside a quotation`);
  return out;
}

/** A number in Roman numerals. */
function numeral(number) {
  const digits = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  let rest = number;
  for (const [value, letters] of digits) {
    while (rest >= value) {
      out += letters;
      rest -= value;
    }
  }
  return out;
}

/**
 * The novel as [section, parts] in reading order, each part the paragraphs between two rows of asterisks (one part in
 * most sections).
 */
export function sectionsOf(body) {
  const start = body.search(/^PRÉFACE\n\nÉCRITE VINGT ANS APRÈS LE ROMAN$/m);
  const end = body.search(/^TABLE DES HORS-TEXTE$/m);
  if (start < 0 || end < start) throw new Error(`${ID}: the novel is not found between the preface and the list of plates`);
  let text = body.slice(start, end);
  const captions = text.match(/\[Illustration[^\]]*\]/g) ?? [];
  text = text.replace(/\[Illustration[^\]]*\]/g, "");
  if (text.includes("[Illustration") || captions.length < 30) throw new Error(`${ID}: ${captions.length} illustrations`);
  if (/[[\]*{}^]/.test(text.replace(/^\s+\*(?:\s+\*){4}$/gm, ""))) throw new Error(`${ID}: a mark of the transcription is left`);
  const sections = [];
  const blocks = blocksOf(text.split("\n"));
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    const first = block.length === 1 ? block[0] : null;
    const chapter = first && /^([IVX]+)$/.exec(first);
    if (first === PREFACE[0] && blocks[i + 1]?.join(" ") === PREFACE[1]) {
      sections.push({ label: PREFACE_LABEL, parts: [[]] });
      i++;
    } else if (first === NOTICE) sections.push({ label: NOTICE_LABEL, parts: [[]] });
    else if (chapter) {
      const number = romanToInt(chapter[1]);
      if (number !== sections.length - 1) throw new Error(`${ID}: chapter ${chapter[1]} after ${sections.length - 2}`);
      sections.push({ label: `Chapitre ${number}`, number, parts: [[]] });
    } else if (!sections.length) throw new Error(`${ID}: text before the preface`);
    else if (first !== null && BREAK.test(first)) sections.at(-1).parts.push([]);
    else sections.at(-1).parts.at(-1).push(block);
  }
  if (sections.length !== CHAPTERS + 2 || sections[1].label !== NOTICE_LABEL) throw new Error(`${ID}: ${sections.length} sections`);
  // The capitals each section but the notice opens with.
  const openings = [];
  for (const section of sections) {
    if (section.label === NOTICE_LABEL) continue;
    const firstBlock = section.parts[0][0];
    const word = /^([A-ZÀ-ÖØ-Þ][A-ZÀ-ÖØ-Þ-]+)(?=[ ,])/.exec(firstBlock[0]);
    if (!word) throw new Error(`${ID}: ${section.label} does not open with a word in capitals`);
    openings.push(word[1]);
    firstBlock[0] = word[1][0] + word[1].slice(1).toLowerCase() + firstBlock[0].slice(word[1].length);
  }
  if (openings.join("|") !== OPENINGS.join("|")) throw new Error(`${ID}: the sections open with ${openings.join(", ")}`);
  const seen = new Set();
  const stats = { reopened: 0, faults: [] };
  const out = sections.map(({ label, number, parts }) => {
    const section = number ? `Chapitre ${numeral(number)}` : label;
    return [section, parts.map((part) => carryQuotations(paragraphsOf(part, section, seen), section, stats))];
  });
  for (const first of SET_APART.keys()) if (!seen.has(first)) throw new Error(`${ID}: the run set apart "${first}" is not found`);
  if (!seen.has(TITLE_STOP)) throw new Error(`${ID}: the title of Baudelaire's prose poem is not found`);
  if (stats.faults.length) throw new Error(`${ID}: quotations out of order:\n${stats.faults.join("\n")}`);
  if (stats.reopened !== REOPENED) throw new Error(`${ID}: ${stats.reopened} quotations reopened with «, not ${REOPENED}`);
  return out;
}

/**
 * The marks groupCut adds where it cuts a sentence inside a quotation, with the narrow no-break space French sets
 * inside « »: it reopens the quotation with a bare « at the start of a passage (the passage's `opens`, which takes
 * the space too), and leaves the space of the » it took out before a piece that shares its passage with the piece
 * before.
 */
const frenchMarks = ({ text, opens, closes }) => ({
  text: text.replace(/^«(?!\u202F)/, "«\u202F").replace(/\u202F (?![;!?»])/g, " "),
  ...(opens ? { opens: opens === "«" ? "«\u202F" : opens } : {}),
  ...(closes ? { closes } : {}),
});

/**
 * One part's paragraphs as passages: each sentence longer than a card cut at its clauses and each fragment joined to a
 * neighbour; throws if groupProse would still leave anything out, or if a letter goes missing.
 */
function groupPart(paragraphs, helpers, section) {
  const onDrop = (text) => {
    throw new Error(`${ID}: "${text.slice(0, 80)}…" in ${section} would be left out`);
  };
  const passages = groupCut(paragraphs, helpers, { quoteStyle: "frenchAngle", commas: true, fragments: "before", onDrop, marks: true }).map(frenchMarks);
  const units = passages.map(({ text: passage, opens, closes }, i) => {
    // A passage that ends where the page breaks a line leaves the break to the next, which a merge puts back.
    const opensLine = i > 0 && ENDS_LINE.test(passages[i - 1].text);
    const text = passage.replace(ENDS_LINE, "$1").replaceAll(`${LINE} `, "\n").replaceAll(GLUE, "");
    if (text.includes(LINE)) throw new Error(`${ID}: a line mark is left in "${text.slice(0, 80)}…"`);
    // With the marks grouping added at its edges, for a merge (keepMarks).
    return { section, text, ...(opensLine ? { joinBefore: "\n" } : {}), ...keepMarks({ opens, closes }, text) };
  });
  if (wordsOf(units.map((unit) => unit.text).join(" ")) !== wordsOf(paragraphs.join(" "))) throw new Error(`${ID}: the passages of ${section} lose or change its text`);
  return units;
}

export default {
  id: ID,
  title: "À rebours",
  englishTitle: "Against Nature",
  language: "fr",
  author: "Joris-Karl Huysmans",
  category: "novels",
  yearLabel: "1884",
  description: "Retiré à Fontenay, le duc Jean des Esseintes, dernier rejeton d'une race épuisée, se compose une vie d'artifices, de livres, de parfums et de pierreries, jusqu'à ce que la maladie le rende à Paris.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (body, helpers) => {
        // The first passage of a part after a row of asterisks opens after a hard break, which no merge crosses.
        const units = sectionsOf(body).flatMap(([section, parts]) =>
          parts.flatMap((paragraphs, k) => groupPart(paragraphs, helpers, section).map((unit, i) => (k > 0 && i === 0 ? { ...unit, breakBefore: true } : unit))),
        );
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
