// La Belle et la Bête, Jeanne-Marie Leprince de Beaumont (1711–1780): the tale first printed in her Magasin des enfants
// (Londres, 1756), in a later printing of the tales of that book: Contes moraux pour l'instruction de la jeunesse,
// Paris, Barba, 1806, tome I, pp. 1–32.
//
// Source: the BnF's copy (Gallica bpt6k56883806), as Commons holds it ("Beaumont - Contes moraux, tome 1, Barba,
// 1806.djvu"), read from Commons' renderings of its pages, 1920 pixels wide, DjVu pp. 5–36 (the tale), saved as a
// folder of page images pinned by its sha256.txt in scripts/ocr/queue.json (job la-belle-et-la-bete), read with Surya
// 2.5 by scripts/ocr/ocr.py and corrected by the French rules of scripts/ocr/correct.mjs against the fr.wikisource
// transcription of this scan that was left out ("Contes moraux pour l'instruction de la jeunesse/La Belle et la Bête",
// rev 13172823; the witness text made of it has SHA-256
// b0b024249459406960c30e333fa00a69d92fd0678677ebf9c85eecbe3e79a198), the one witness of this printing (see "French" in
// scripts/ocr/README.md). The corrected text and its page index are vendored as
// scripts/sources/la-belle-et-la-bete/barba-1806-ocr.zip, read with ocrSources (scripts/lib/sources/ocr.mjs) and pinned
// by its SHA-256 (SHA256 below). The print sets no notes.
//
// Settled on the page images: of the 150 places where the transcription read otherwise than Surya, the rules took 6
// ("celte", "Dicu", "parfirez" for cette, Dieu, partirez) and left 144 to be read; every one was read on its page, and
// what the print sets otherwise than the text is in ERRATA (page numbers in the comments are the DjVu file's): the
// marks Surya put on letters the print has bare, reading its specks as accents ("appôrtait", "luî", "grând",
// "dirènt", "disàit"), the words a line's end broke ("ca-" / "resses", "puis-" / "qu'elle"), "due" and "Ali" for duc
// and Ah, and the commas it read in specks. The transcription follows another text of the tale in places ("jouait",
// "temps", "mes larmes" for the print's "touchait", "tems", "cela"), and where the print has what Surya read, nothing is
// changed: its spelling ("enfans", "tems", "abbaissé", "ajustemens", "complimens", "heurler", "apperçurent"), its accents ("coîffures", "bagâtelles", "déjeûner", "A la fin"), its own
// slips ("je me trouve forte heureuse", "dans grande salle") and its marks. The guillemet the print sets at the start
// of each line of a quotation ("« elles ne / » méritent pas qu'on les plaigne ; nous / » sommes bien aises") goes, as
// today's typography reads it.
//
// Caution: the words are the OCR's as corrected and settled, and the text has not been proofread against the scan as a
// whole, so a few may still be wrong, which the reader is told (`caution: "ocr"`). Measured on the built book: fourteen
// passages drawn at random (seed 1806 of the drawing), each found through the page index on its pages and read there
// word by word and mark by mark, 714 words: one fault, "vue" where the print has "vûe" (p. 13; the print's other three
// "vue" are bare), which Surya and the transcription both read so; about 1.4 in 1,000, against the bar of about 2. It
// is put right (the last erratum). The print's spaced hyphens ("Est - ce") are set as hyphens, and the quotation marks
// grouping adds at a passage's edges are not counted.
//
// Typography: the print sets a space before every comma and inside its brackets ("son père , pendant", "( car je
// vous ai dit … )"), which goes; dashes are "—", straight apostrophes "’", and French spacing is set on every line
// (frenchSpacing in scripts/lib/french-spacing.mjs).
//
// Sections: the tale has no parts of its own and is short (about 5,600 words), so it is a short tale (SHORT_TALES in
// src/data/books.test.ts), its passages cited by the stage of the story they fall in, divided into five equal runs:
// Début, Première partie, Milieu, Dernière partie, Fin (TALE_STAGES.fr in scripts/lib/corpus-rules.mjs, byStage of
// boule-de-suif.mjs), and grouped at the usual size. Left out: the volume's title over the tale ("CONTES MORAUX POUR
// L'INSTRUCTION DE LA JEUNESSE."), the rule of ornaments under it, the tale's title and the word "CONTE." over it.
//
// Grouping: _illustrated.mjs's illustratedUnits (its quotations carried, then grouped with madame-bovary.mjs's
// groupSection, which records the quotation marks it adds at a passage's edges, `opens` and `closes`, so that a join
// can drop them, and reads the passages back against the text).
import { fileURLToPath } from "node:url";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { ocrSources } from "../../lib/sources/ocr.mjs";
import { ABBREVIATIONS, illustratedUnits } from "./_illustrated.mjs";
import { byStage } from "./boule-de-suif.mjs";

const ID = "la-belle-et-la-bete";
const TITLE = "La Belle et la Bête";
const SOURCE = fileURLToPath(new URL("../../sources/la-belle-et-la-bete/barba-1806-ocr.zip", import.meta.url));
const SHA256 = "a1427fa12652b3d57e3967704c83137efd1326007986f5a4ab5742caf1a8f695";

/** The paragraphs before the tale: the volume's title, its ornaments (as Surya read them), the tale's title. */
export const FURNITURE = ["CONTES MORAUX", "POUR", "L'INSTRUCTION", "DE", "LA JEUNESSE.", "●●●●●●●●●●●●●●●●●●●●●●●●●<|431|>", "LA BELLE ET LA BÊTE.", "C O N T E."];

// ── errata (generated from the places read) ──
/** [as the text has it, as the page prints it], each found exactly once (see the header): the places read on the scan. */
export const ERRATA = [
  // p. 5
  ["E.\n\nIL", "E.\n\nIl"],
  ["étaient trèsbelles ; ", "étaient très-belles ; "],
  // p. 6
  ["cadette ; ", "cadette , "],
  ["un due", "un duc"],
  // p. 7
  ["ne » ", "ne "],
  ["nous » ", "nous "],
  ["orgueil\n» ", "orgueil "],
  // p. 8
  ["les da-\n» mes , ", "les dames , "],
  ["fâchés »\n", "fâchés "],
  ["bonne »\n", "bonne "],
  ["fortune.\n\nQuandils ", "fortune.\n\nQuand ils "],
  // p. 9
  ["l'amê", "l'ame"],
  // p. 11
  ["ses seours", "ses sœurs"],
  ["Il neigeaît", "Il neigeait"],
  // p. 12
  ["marcha vèrs", "marcha vers"],
  // p. 13
  ["sien , ", "sien "],
  ["Fée , qui", "Fée qui"],
  // p. 15
  ["vos, ", "vos "],
  ["porter-chez-", "porter chez "],
  // p. 16
  ["leurs carresses", "leurs caresses"],
  ["il appôrtait", "il apportait"],
  ["et luî", "et lui"],
  // p. 17
  ["et dirènt", "et dirent"],
  // p. 18
  ["peu dé", "peu de"],
  ["parce. ", "parce "],
  // p. 19
  ["son cour le", "son cœur le"],
  ["l'appercurent", "l'apperçurent"],
  // p. 20
  ["manger , puis-qu'", "manger , puisqu'"],
  ["elle êtait", "elle était"],
  ["retira. Ali", "retira. Ah"],
  // p. 21
  ["récompense.». ", "récompense ». "],
  // p. 22
  ["vous étes", "vous êtes"],
  // p. 23
  ["un grând", "un grand"],
  ["venaient audevant ", "venaient au-devant "],
  ["ne pût", "ne put"],
  ["je sortirait", "je sortirai"],
  // p. 24
  ["pense. , ", "pense , "],
  // p. 28
  ["plein plein ", "plein "],
  // p. 31
  ["méchante , disàit", "méchante , disait"],
  // p. 13, found when the built book was measured: the print's "vûe", where Surya and the transcription read "vue"
  ["la vue. Il rentra", "la vûe. Il rentra"],
];
// ── end of errata ──

/** Applies ERRATA, each of which must be found exactly once. */
export function applyErrata(text) {
  let out = text;
  for (const [from, to] of ERRATA) {
    const found = out.split(from).length - 1;
    if (found !== 1) throw new Error(`${ID}: erratum ${JSON.stringify(from)} found ${found} times`);
    out = out.replace(from, () => to);
  }
  return out;
}

/**
 * A paragraph's typography: the line breaks Surya kept are spaces; the space the print sets before a comma or a stop,
 * after an opening bracket and before a closing one, and around the hyphen of "disaient - elles", goes; the dash is "—", a straight apostrophe "’"; then French
 * spacing.
 */
export function typography(paragraph) {
  return frenchSpacing(
    paragraph
      .replace(/\s*\n\s*/g, " ")
      .replace(/ +([,.)])/g, "$1")
      .replace(/\( +/g, "(")
      // The hyphen the print sets between spaces ("disaient - elles", "sommes - nous").
      .replace(/(\p{L}) - (?=\p{L})/gu, "$1-")
      .replace(/(^| )-(?= )/g, "$1—")
      .replace(/'/g, "’"),
  );
}

/**
 * The speeches the print opens with « in the narration and never closes, the narration running on after them in the
 * same paragraph ("… pour demander pardon à Dieu. Le marchand se jeta à genoux"), as the print of 1806 does: each closed
 * with » after these words, as today's typography reads the print's mark. Each is met once.
 */
export const CLOSED = ["pardon à Dieu.", "il lui faut faire de grandes caresses", "vivre sans vous voir."];

/** What the quotations must meet (illustratedUnits): the Belle's speech, which runs on into the next paragraph. */
const QUOTATIONS = { continues: ["Vous m’avez fait voir que mes sœurs"] };

/** The tale's paragraphs, { text, glued, kind, before } as _illustrated.mjs's illustratedUnits takes them. */
export function paragraphsOf(source) {
  const paragraphs = applyErrata(source.text)
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const head = paragraphs.slice(0, FURNITURE.length);
  if (JSON.stringify(head) !== JSON.stringify(FURNITURE)) throw new Error(`${ID}: unexpected title page ${JSON.stringify(head)}`);
  const closed = new Set();
  const out = paragraphs.slice(FURNITURE.length).map((paragraph) => {
    if (!/^\p{Lu}/u.test(paragraph) || /^[^\p{Ll}]+$/u.test(paragraph)) throw new Error(`${ID}: an unexpected paragraph ${JSON.stringify(paragraph.slice(0, 60))}`);
    let raw = paragraph;
    for (const words of CLOSED) {
      if (!raw.includes(words)) continue;
      if (closed.has(words) || raw.indexOf(words) !== raw.lastIndexOf(words)) throw new Error(`${ID}: "${words}" is met more than once`);
      closed.add(words);
      raw = raw.replace(words, `${words} »`);
    }
    const text = typography(raw);
    return { text, glued: text, kind: "prose", before: " " };
  });
  for (const words of CLOSED) if (!closed.has(words)) throw new Error(`${ID}: no speech ends "${words}"`);
  return out;
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Beauty and the Beast",
  language: "fr",
  author: "Jeanne-Marie Leprince de Beaumont",
  category: "fairy-tales-kids",
  yearLabel: "1756",
  description:
    "Pour sauver son père, qui a cueilli une rose dans le jardin d'un monstre, la Belle va vivre au château de la Bête, apprend à aimer sa bonté sous sa laideur, et son amour rompt l'enchantement qui retenait un prince.",
  caution: "ocr",
  books: [
    {
      title: TITLE,
      load: () => ocrSources(SOURCE, SHA256)[0],
      units: (source, helpers) => {
        const units = byStage(illustratedUnits([{ label: TITLE, paragraphs: paragraphsOf(source) }], helpers, { id: ID, abbreviations: ABBREVIATIONS, quotations: QUOTATIONS }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
