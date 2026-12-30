// Der Stechlin, Theodor Fontane (1819–1898): the novel in its first book edition, Berlin: F. Fontane & Co., 1899 (out
// in October 1898), 517 pages, after its first printing in the weekly Über Land und Meer (1897–1898); Fontane finished
// the text for the book before he died, and the book is his final text.
//
// Source: the Deutsches Textarchiv's TEI file fontane_stechlin_1899 (copy: BBAW, DWB/B4), read from its core-corpus
// Belletristik ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins by SHA-256, the file pinned besides
// (TEI_SHA256). The DTA read it by OCR and had native speakers correct it against the print under its transcription
// rules; its XML is CC BY-SA 4.0, credited (`credit`). Gutenberg's #53628 is S. Fischer's printing of 1922, whose
// spelling is modernised ("Zirkus", "Doktor"), and serves only as a second reading (below).
//
// Cleaning, by the Fontane reader of effi-briest.mjs (novelText and readNovel, and bunte-steine.mjs's DTA reader):
// _dta.mjs's spelling rule (ſ becomes s, a word broken at a line's end joined); the print's spelling and punctuation
// stay ("Thür", "giebt", "Comtesse", "scharmant", "Liquerkasten", "verwogen"), and so do the speech of its characters
// (the Low German of Engelke and the Globsow people, Wrschowitz's "Krittikk", Dubslav's "is" and "nich"). The print's
// own slips stay too ("Da haben wie beispielsweise", "gehört zu habe", "Ermytrud", "natülich", "Dubslaw", "Dublav",
// "Cujacias", "Rechtanwalt", "unser ihnen die Herren"); the DTA takes the print's corrections where it marks a misprint
// (forty, most of them turned letters: "uud", "nnd"). Fixes in the TEI (TEI_FIXES): the two letters the novel quotes
// (Armgard's from Rome, Woldemar's to Lorenzen), which the DTA keys as floating texts, are read as the chapter's own
// paragraphs, so that their dateline, salutation and signature stand on lines of their own. Typography (readNovel): the
// print's apostrophe, keyed straight, is the curved one; Fraktur sets the low single quotation mark like a comma, and
// where the transcription keys it as one before a word (",Wortlaut‘") it is the mark (‚) again; the closing single
// mark, which it keys straight or as ‛ in places, is the print's ‘ (ERRATA). Five paragraphs leave their single marks
// unpaired as printed (one mark closing two quotations, a quotation never closed: SINGLES), and keep them so. Errata
// (ERRATA): the transcription's slips, found by collating the text with Gutenberg's (above), whose disagreements were
// each read on the DTA's page image: among them "mir" for the print's "wir", eight times, which Fraktur's w and m make
// easy to misread.
//
// Left out: the half-title and the title page; the list of Fontane's works facing the title, the copyright line, the
// printer's line and the publisher's advertisements at the end. The novel has no notes, preface or apparatus.
//
// Sections: the forty-six chapters, each labelled with the part it stands in and its own heading, as the print heads
// them ("Schloß Stechlin, Erstes Kapitel" … "Verweile doch. Tod. Begräbnis. Neue Tage, Sechsundvierzigstes Kapitel").
// The print parts the scenes inside a chapter with an asterism, which the DTA marks as a rule: each is a scene break,
// and the passage after it opens after a hard break (`breakBefore`), which no merge crosses. The Sorrento fishermen's
// song is verse.
//
// Passages: each chapter grouped scene by scene with novelUnits (effi-briest.mjs: groupBlocks, which cuts a sentence
// longer than a card at its clauses, joins a fragment too short for a passage to a neighbour, and reads every passage
// back against the text, so that nothing is left out). A quotation in „…“, one in „…“ inside it (Der Stechlin has
// many), and one in ‚…‘ that a passage cuts is closed and reopened.

import { dtaTei } from "./_dta.mjs";
import { ORDINALS, novelUnits, readNovel } from "./effi-briest.mjs";

const ID = "der-stechlin";
export const DTA_DIR = "fontane_stechlin_1899";
export const TEI_SHA256 = "ce8730e44ffb9509305c3014194da95cbd42e946b78e8ededc681525fd08e9e9";

/** The parts, as headed, and how many chapters each holds. */
export const PARTS = [
  ["Schloß Stechlin", 6],
  ["Kloster Wutz", 4],
  ["Nach dem „Eierhäuschen“", 5],
  ["Wahl in Rheinsberg-Wutz", 5],
  ["In Mission nach England", 4],
  ["Verlobung. Weihnachtsreise nach Stechlin", 7],
  ["Hochzeit", 4],
  ["Sonnenuntergang", 4],
  ["Verweile doch. Tod. Begräbnis. Neue Tage", 7],
];

/** The chapters' labels: the part's heading and the chapter's, "Schloß Stechlin, Erstes Kapitel". */
export const LABELS = PARTS.flatMap(([part, count], p) => {
  const first = PARTS.slice(0, p).reduce((sum, [, n]) => sum + n, 0);
  return ORDINALS.slice(first, first + count).map((ordinal) => `${part}, ${ordinal} Kapitel`);
});

/** Fixes in the TEI, [as the file has it, as read, how many times]: the letters' floating texts, read as paragraphs. */
export const TEI_FIXES = [
  ['<floatingText><body><div type="letter">', ""],
  ['<floatingText rendition="#et"><body><div type="letter">', ""],
  ["</div></body></floatingText>", "", 2],
];

/** Errata, [as read, as printed, how many times (1 if not given)], each read on the DTA's page image (see the header). */
export const ERRATA = [
  // "mir" for the print's "wir" (pp. 242, 252, 357, 418, 447, 468, 483).
  ["daß mir unsern Auslug", "daß wir unsern Auslug"],
  ["Wackelstege, drauf mir hier", "Wackelstege, drauf wir hier"],
  ["einzige Stelle, wo mir den Mund", "einzige Stelle, wo wir den Mund"],
  ["Da waren mir den andern voraus", "Da waren wir den andern voraus"],
  ["was mir so gemeinschaftlich", "was wir so gemeinschaftlich"],
  ["See, den mir auf unserer", "See, den wir auf unserer"],
  ["daß mir nicht auch Bescheid", "daß wir nicht auch Bescheid"],
  ["„Ja, Uncke, mir haben", "„Ja, Uncke, wir haben"],
  // Other misreadings (pp. 40, 66, 206, 223, 390, 393, 425) and a word left out (p. 402).
  ["Und nun hatten Sie sehen sollen", "Und nun hätten Sie sehen sollen"],
  ["mit einem motanartigen", "mit einem wotanartigen"],
  ["daß es ein mildes Land ist", "daß es ein wildes Land ist"],
  ["dann müßt' ich bestimmt", "dann wüßt' ich bestimmt"],
  ["mußt' ich, welchem Elend", "wußt' ich, welchem Elend"],
  ["sehr zu patz kam", "sehr zu paß kam"],
  ["ein richtger Lindwurm", "ein richtiger Lindwurm"],
  ["werde ich Ihnen diesem", "werde ich Ihnen bei diesem"],
  // The print's turned and misplaced letters, which the DTA corrects elsewhere (pp. 235, 397: "Ihe" with its n set
  // above the line).
  ["lieber Lorenzeu", "lieber Lorenzen"],
  ["an die sich Inhen", "an die sich Ihnen"],
  // The space the transcription leaves out after a comma (p. 88).
  ["„Nun ja,Cromwell", "„Nun ja, Cromwell"],
  // A closing mark the print sets as “ where its ‚ is open, the „ around it running on (p. 201).
  ["kleine Heft hier. Höre.“ Und nun", "kleine Heft hier. Höre.‘ Und nun"],
  // Single marks: one the transcription leaves out (p. 102), one it keys as a comma before „ (p. 500: the print's
  // „‚), and the closing one, which it keys as an apostrophe or as ‛.
  ["Satansstuhl genannt. Das", "Satansstuhl genannt‘. Das"],
  [",„Wer seinen Weg", "„‚Wer seinen Weg"],
  ["ging nicht anders‛.", "ging nicht anders‘."],
  ["den andern auf'.“", "den andern auf‘.“"],
  ["das hier nich'.“", "das hier nich‘.“"],
  ["seinen ‚Chef’ hat", "seinen ‚Chef‘ hat"],
  ["‚excelsior’ ist", "‚excelsior‘ ist"],
  ["‚Ankratz‛", "‚Ankratz‘"],
];

/** Paragraphs whose single marks the print leaves unpaired (a snippet of each): kept so, untracked (novelUnits). */
export const SINGLES = ["long, long ago‘", "‚Dieser Joao de Deus,‘", "und nicht für sich.‘““", "nicht schöner geworden‘", "‚beautifying for ever‘"];

/** The novel as chapters [{ label, scenes }] (readNovel in effi-briest.mjs). */
export const readStechlin = (xml) =>
  readNovel(xml, {
    what: ID,
    sha256: TEI_SHA256,
    fixes: TEI_FIXES,
    errata: ERRATA,
    expected: {},
    openers: 21,
    labels: LABELS,
    parts: true,
    lines: ["dateline", "opener", "closer"],
    singles: SINGLES,
  });

export default {
  id: ID,
  title: "Der Stechlin",
  englishTitle: "The Stechlin",
  language: "de",
  author: "Theodor Fontane",
  category: "novels",
  yearLabel: "1898",
  description:
    "Der alte Major Dubslav von Stechlin plaudert auf seinem märkischen Schloss am See, der bei großen Erschütterungen der Welt aufsprudelt, mit Gästen und Nachbarn über alte und neue Zeit, verliert die Reichstagswahl an einen Sozialdemokraten und stirbt, nachdem sein Sohn Woldemar Armgard von Barby geheiratet hat.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DTA_DIR}` },
  books: [
    {
      title: "Der Stechlin",
      load: () => dtaTei("kernBelletristik", DTA_DIR),
      units: (xml, helpers) => novelUnits(readStechlin(xml), helpers, ID, { singles: SINGLES }),
    },
  ],
};
