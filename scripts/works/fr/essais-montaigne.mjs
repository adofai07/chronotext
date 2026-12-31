// Essais, Michel de Montaigne: the three books in the text of the posthumous edition of 1595 (Paris, Abel L'Angelier),
// which Marie de Gournay made from Montaigne's last additions.
//
// Source: Project Gutenberg #48529, #49168 and #58801, "Essais de Montaigne (self-édition)", volumes I to III (Paris,
// Firmin-Didot, 1907; produced by Claudine Corbasson and the Online Distributed Proofreading Team), the files fetchText
// caches as .cache/gutenberg/<id>.txt, each pinned by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs).
// The edition, by "Général M." (Michaud), prints each volume's original text, then his translation into the French of
// his day; its note under "Au lecteur" says the original was collated on the Bibliothèque nationale's copy of the 1595
// edition (Payen collection, no. 15). Edition: the 1595 text, Montaigne's final text, the standard one for three
// centuries and the base of the Pléiade of 2007; the Bordeaux copy and Villey's text have no clean transcription. Its
// spelling is the print's, the u and v, i and j used as the sixteenth century used them ("vn Liure", "ie l'ay voué",
// "auoit"); the transcribers kept it, took the edition's errata into account and changed a few words, which they list
// at the end of each volume.
//
// What is taken, the original text only: "Au lecteur" and the 107 chapters of the three books, from "C'est icy vn Liure
// de bonne foy, Lecteur." to the end of "De l'Experience", with the verse Montaigne quotes (Latin, Italian, French),
// each line a line, the dedication set under the title of the second book's eighth chapter ("A Madame d'Estissac."; the
// two set in a title, "De l'Institution des enfans, à Madame Diane de Foix…", are part of its label), and the
// twenty-nine sonnets of Estienne de La Boétie that the 1595 text prints in chapter XXVIII of the first book, with
// Montaigne's letter to Madame de Grammont before them. Left out, as Michaud's: his translation (the second half of
// each volume), with the summaries set into it, his "Avertissement", his table of chapters and its alphabetical annex,
// his notes under "Au lecteur" ("Nota.— Ce texte a été collationné…"), the title pages, the pictures and their
// captions, the lines that carry a book over to the next volume ("LIVRE SECOND. (Suite).") and those that close a book
// ("FIN DV PREMIER LIVRE."), and volume IV (#58706: his notice, notes, variants and glossary), which is not fetched.
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—, once, opening a line of Tasso); the wider spaces of three the print leaves inside a paragraph (where Michaud's
// facing translation opens a new one) are spaces; French spacing is set on every paragraph and line as it is read
// (frenchSpacing in scripts/lib/french-spacing.mjs: U+202F before ; ! ? and U+00A0 before :). The print sets the first
// word of each chapter's prose in capitals ("LA plus commune façon", "QVAND nous", "I'AY souuent"), a typographic
// opening, which is set as a word opening a sentence, in the print's own lower-case spelling, a v at the start of a
// word and a u inside it ("Quand", "I'ay", "Ceux", "L'empereur"); 105 chapters open so. One parenthesis is set in
// square brackets ("[qui luy estoit merueilleusement à main]"), which stays as printed.
//
// Books and sections: the three books as Michaud heads them ("Livre premier", "Livre second", "Livre troisième"), and
// in each its chapters, cited by their numerals as printed and their titles ("Chapitre XXV. De l'Institution des
// enfans, à Madame Diane de Foix, Contesse de Gurson"); "Au lecteur" opens the first book.
//
// Grouping: groupBlocks (scripts/lib/sources/prose-verse.mjs) per chapter: the prose as paragraphs, as Michaud breaks
// it, and each quotation in verse as a block of its lines, which a passage keeps together and ends only where a line
// does (the prose after a quotation often carries the sentence on, and starts a line); the sonnets each as their
// numeral and their stanzas, a blank line between two, and each grouped on its own, the first passage of each after
// the first opening after a hard break (`breakBefore`), which no merge crosses. It groups with groupCut, as groupProse
// does, after cutting each sentence longer than a card at its clauses, after a comma where no ; or : will do, since
// Montaigne's periods run on over many; a fragment too short for a passage of its own joins a neighbour. Each passage
// is read back against the blocks, character by character, which proves that nothing is lost, repeated or changed.
// Nothing of the Essais is left out: the module throws if anything would be.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { groupBlocks, proseBlock, verseBlock } from "../../lib/sources/prose-verse.mjs";

const ID = "essais-montaigne";

/**
 * The three volumes: the Gutenberg file and its pin, and where its original text starts and ends (the translation that
 * follows opens with a heading set flush left).
 */
export const VOLUMES = [
  { gutenberg: 48529, sha256: "92a463bcda0dfaf7a068f1a9a43e532dd7c1de6609d901a8601ec16123079979", start: /^ {2}AV LECTEVR$/m, end: /^L'AUTEUR AU LECTEUR$/m },
  { gutenberg: 49168, sha256: "54c4b0fdc26e4c3066d60fb10881bbb249ccbd9254e851b1c3c941893ae1c382", start: /^ {2}LIVRE SECOND\.$/m, end: /^LIVRE SECOND\.$/m },
  { gutenberg: 58801, sha256: "1a917c775a55536b332e31ea67e29e765ecb8a00604f2a940cf45bfa773ae7dd", start: /^ {2}LIVRE SECOND\. \(ORIGINAL\)$/m, end: /^LIVRE SECOND\. \(TRADUCTION\)$/m },
];
/** The books: the heading that opens each in the original text, its title, and how many chapters it has. */
export const BOOKS = [
  { heading: "LIVRE PREMIER.", title: "Livre premier", chapters: 57 },
  { heading: "LIVRE SECOND.", title: "Livre second", chapters: 37 },
  { heading: "LIVRE TROISIÈME. (ORIGINAL)", title: "Livre troisième", chapters: 13 },
];
/** The section of "AV LECTEVR". */
export const TO_THE_READER = "Au lecteur";
/**
 * Michaud's blocks in the original text, which are left out (see the header), each found as often as it says: his note
 * under "Au lecteur", the heading that carries the second book over into the next two volumes, and the lines that
 * close the first two books and the Essais.
 */
const MICHAUD = [
  [/^=Nota\.=--Ce texte a été collationné/, 1],
  [/^LIVRE SECOND\.(?: \(ORIGINAL\))? \(_Suite\.?_\)\.?$/, 2],
  [/^FIN DV PREMIER LIVRE\.$/, 1],
  [/^FIN DV SECOND LIVRE\. \(ORIGINAL\)$/, 1],
  [/^FIN DES ESSAIS\. \(ORIGINAL\)$/, 1],
];
/**
 * The share of passages as cut that may open in lower case: Montaigne's periods run on through colons and semicolons,
 * and those longer than a card are cut at their clauses, so the next passage opens on the clause ("et", "mais",
 * "car"): 81 of the 9,154 passages as cut (0.88%), a little under this limit. For the corpus tests.
 */
export const START_LIMIT = 0.009;
/** The chapter of La Boétie's sonnets, and the heading over them. */
const SONNETS = { chapter: 28, heading: "SONNETS", count: 29 };

/** A numeral as a number. */
const romanToInt = (roman) =>
  [...roman].reduceRight((sum, ch, i, all) => {
    const value = { I: 1, V: 5, X: 10, L: 50 }[ch];
    return value < ({ I: 1, V: 5, X: 10, L: 50 }[all[i + 1]] ?? 0) ? sum - value : sum + value;
  }, 0);

/** A line or paragraph as the print sets it: no italics marks, the dash for "--", one space between words, French spacing. */
const clean = (text) => frenchSpacing(text.replaceAll("_", "").replaceAll("--", "—").replace(/\s+/g, " ").trim());

/**
 * A word the print sets in capitals as the opening of a chapter, in its own lower-case spelling: the first letter
 * stays a capital, and a V is a v at the start of a word (after an apostrophe or a hyphen too) and a u inside it.
 */
export function openingWord(word) {
  return [...word]
    .map((ch, i) => {
      if (i === 0) return ch;
      const lower = ch.toLowerCase();
      if (ch !== "V") return lower;
      return /['’-]/.test(word[i - 1]) ? "v" : "u";
    })
    .join("");
}

/** The text's blocks: runs of lines between blank lines, each as its lines as printed. */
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
 * The Essais as sections [{ book, label, blocks }] in reading order, each block groupBlocks' { text, verse, before },
 * from the three volumes' texts without their boilerplate, in order.
 */
export function sectionsOf(texts) {
  const sections = [];
  const openings = [];
  let book = -1;
  let chapter = 0;
  let current = null;
  let sonnets = false;
  const skipped = MICHAUD.map(() => 0);
  for (const [v, raw] of texts.entries()) {
    const text = raw.replace(/\r\n?/g, "\n");
    const { start, end } = VOLUMES[v];
    const from = text.search(start);
    const to = text.search(end);
    if (from < 0 || to < from) throw new Error(`${ID}: the original text of volume ${v + 1} is not found`);
    const blocks = blocksOf(text.slice(from, to));
    for (let b = 0; b < blocks.length; b++) {
      const lines = blocks[b].map((line) => line.trim());
      const joined = lines.join(" ");
      const michaud = MICHAUD.findIndex(([re]) => re.test(joined));
      if (michaud >= 0) {
        skipped[michaud]++;
        continue;
      }
      const bookAt = BOOKS.findIndex(({ heading }) => joined === heading);
      if (joined === "AV LECTEVR") {
        current = { book: BOOKS[0].title, label: TO_THE_READER, blocks: [] };
        sections.push(current);
        continue;
      }
      if (bookAt >= 0) {
        // The second book's heading opens it, and again each volume it runs on into.
        if (bookAt === book) continue;
        if (bookAt !== book + 1) throw new Error(`${ID}: "${joined}" after book ${book + 1}`);
        if (book >= 0 && chapter !== BOOKS[book].chapters) throw new Error(`${ID}: ${BOOKS[book].title} has ${chapter} chapters`);
        book = bookAt;
        chapter = 0;
        current = null;
        continue;
      }
      const heading = /^CHAPITRE ([IVXL]+)\.$/.exec(joined);
      if (heading) {
        chapter++;
        if (romanToInt(heading[1]) !== chapter) throw new Error(`${ID}: chapter ${heading[1]} of ${BOOKS[book].title} where ${chapter} was expected`);
        // The title, in italics over one or more blocks.
        let title = "";
        do title = `${title} ${blocks[++b].map((line) => line.trim()).join(" ")}`.trim();
        while (!/_\.?$/.test(title));
        if (!/^_[^_]+_\.?$/.test(title)) throw new Error(`${ID}: the title of chapter ${heading[1]} of ${BOOKS[book].title}: "${title}"`);
        current = { book: BOOKS[book].title, label: `Chapitre ${heading[1]}. ${clean(title).replace(/\.$/, "")}`, blocks: [] };
        sections.push(current);
        sonnets = false;
        continue;
      }
      if (!current) throw new Error(`${ID}: text outside a chapter in volume ${v + 1}: "${lines[0]}"`);
      const indent = Math.min(...blocks[b].map((line) => line.length - line.trimStart().length));
      if (indent < 2) throw new Error(`${ID}: a line set flush left in ${current.label}: "${lines[0]}"`);
      const previous = current.blocks.at(-1);
      if (book === 0 && chapter === SONNETS.chapter && joined === SONNETS.heading) {
        sonnets = true;
        current.blocks.push(verseBlock([joined], "\n"));
      } else if (sonnets) {
        // A sonnet's numeral, or a stanza: each line a line, a stanza after another set apart.
        const numeral = lines.length === 1 && /^[IVXL]+$/.test(lines[0]);
        current.blocks.push(verseBlock(lines.map(clean), numeral || /^[IVXL]+$/.test(previous.text) || previous.text === SONNETS.heading ? "\n" : "\n\n"));
      } else if (indent >= 4) {
        // Verse quoted, each line a line.
        current.blocks.push(verseBlock(lines.map(clean), "\n"));
      } else if (lines.length === 1 && /^_[^_]+_\.?$/.test(joined) && current.blocks.length === 0) {
        // A dedication set under the title.
        current.blocks.push(verseBlock([clean(joined)], " "));
      } else {
        let paragraph = clean(lines.join(" "));
        // The opening in capitals of the chapter's first paragraph of prose.
        const word = current.blocks.some((block) => !block.verse) ? null : /^([A-ZÀ-ÖØ-Þ][A-ZÀ-ÖØ-Þ'’-]*[A-ZÀ-ÖØ-Þ])(?=['’]?[\s,.;:!?]|$)/.exec(paragraph);
        if (word) {
          openings.push(word[1]);
          paragraph = openingWord(word[1]) + paragraph.slice(word[1].length);
        }
        current.blocks.push(proseBlock(paragraph, previous && previous.verse ? "\n" : " "));
      }
    }
  }
  for (const [i, [re, times]] of MICHAUD.entries()) if (skipped[i] !== times) throw new Error(`${ID}: ${re} is found ${skipped[i]} times, not ${times}`);
  if (book !== BOOKS.length - 1 || chapter !== BOOKS[book].chapters) throw new Error(`${ID}: the text ends in book ${book + 1}, chapter ${chapter}`);
  for (const section of sections) {
    if (!section.blocks.length) throw new Error(`${ID}: ${section.book}, ${section.label} is empty`);
    section.blocks[0] = { ...section.blocks[0], before: " " };
  }
  const sonnetNumerals = sections[SONNETS.chapter].blocks.filter((block) => /^[IVXL]+$/.test(block.text)).length;
  if (sonnetNumerals !== SONNETS.count) throw new Error(`${ID}: ${sonnetNumerals} sonnets`);
  return { sections, openings };
}

/**
 * One section's units: groupBlocks', with the book and section. La Boétie's sonnets are grouped one at a time, each
 * from its numeral (the first with the chapter's prose and the heading over them), and the first unit of each sonnet
 * after the first opens after a hard break (`breakBefore`), so that no passage and no merge runs the end of one sonnet
 * into the next, as none runs one fable into the next.
 */
function groupChapter({ book, label, blocks }, helpers) {
  const group = (run) => groupBlocks(run, helpers, { what: `${ID}: ${book}, ${label}`, quoteStyle: "frenchAngle", commas: true, fragments: "before" });
  const sonnets = blocks.some((block) => block.verse && block.text === SONNETS.heading);
  const numerals = sonnets ? blocks.flatMap((block, i) => (block.verse && /^[IVXL]+$/.test(block.text) ? [i] : [])) : [];
  const starts = [0, ...numerals.slice(1)];
  const units = starts.flatMap((start, k) =>
    group(blocks.slice(start, starts[k + 1]).map((block, i) => (i === 0 ? { ...block, before: " " } : block))).map((unit, i) => (k > 0 && i === 0 ? { ...unit, breakBefore: true } : unit)),
  );
  return units.map((unit) => ({ book, section: label, ...unit }));
}

export default {
  id: ID,
  title: "Essais",
  englishTitle: "Essays",
  language: "fr",
  author: "Michel de Montaigne",
  category: "memoirs-letters",
  yearLabel: "1580–1588",
  description: "Les trois livres où Montaigne s'essaie sur l'amitié, les cannibales, l'éducation des enfants, la mort, l'expérience et sur lui-même, dans le texte de 1595.",
  books: [
    {
      title: BOOKS[0].title,
      load: async (helpers) => Promise.all(VOLUMES.map(({ gutenberg, sha256 }) => gutenbergText(helpers, gutenberg, sha256))),
      units: (texts, helpers) => {
        const units = sectionsOf(texts).sections.flatMap((section) => groupChapter(section, helpers));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
