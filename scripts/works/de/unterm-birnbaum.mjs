// Unterm Birnbaum, Theodor Fontane (1819–1898): the crime novella first printed in Die Gartenlaube in 1885 and
// published as a book the same year, here in that first book edition: Berlin, G. Grote'sche Verlagsbuchhandlung, 1885,
// the twenty-third volume of its "Grote'sche Sammlung von Werken zeitgenössischer Schriftsteller".
//
// Source: Project Gutenberg #26686, "Unterm Birnbaum" (released 21 September 2008, updated 4 January 2021, prepared by
// Markus Brenner and the Online Distributed Proofreading Team from page images of the Klassik Stiftung Weimar /
// Herzogin Anna Amalia Bibliothek), read from Gutenberg's mirror: the ebook's HTML (pg26686-images.html) and its
// plain-text file (.cache/gutenberg/26686.txt), each pinned by its SHA-256 (loadEbook in frau-jenny-treibel.mjs). The
// text is the HTML's, which sets the print's marks as it sets them: the single guillemets ›…‹ and the apostrophe ’,
// which the plain text, made for Latin-1, writes alike as '. The plain text is read against it word by word and mark by
// mark (checkAgainstText in frau-jenny-treibel.mjs), and the two agree throughout, but at the three decorated initials
// named in ERRATA.
//
// Edition: the first book edition, Fontane's final text, in the print's spelling ("Thür", "Materialwaarengeschäft",
// "giebt", "Hradscheck’s"). The Deutsches Textarchiv's fontane_birnbaum_1885 is the Gartenlaube's serial, read by OCR
// and corrected; the book is the author's final text, and so the source.
// The transcribers mended six misprints ("Werft und Weidengestrüpp", "still'.", "Geelhar", "amen", a comma for a full
// stop, "Hradschreck"), which they list at the end of the file, and set the print's Ae, Oe and Ue as Ä, Ö and Ü.
//
// Cleaning, typography only: the transcribers' marks for letter-spaced, bold and Antiqua words (the HTML's <em>) go,
// and so do the page numbers; the HTML sets the print's dash as an en dash (the plain text's "--"), which is the dash,
// —, as the corpus sets it. Errata (ERRATA), each where the HTML departs from the plain text: two decorated initials
// whose picture shows the » that opens the chapter's first words, which the HTML's text leaves out ("»He möt et joa
// weeten," and "»De Franzos is rutscht,"), and one whose capital A the HTML follows with "engstigungen", the print's
// Ae in a decorated initial, which the transcribers set as Ä, as they say they did throughout ("Ängstigungen").
//
// Left out: the title page and its back (the copyright and printer's lines), the title over the first chapter, the
// publisher's advertisements at the end, and the transcribers' notes. The novella has no preface or notes.
//
// Sections: the twenty chapters, as the print numbers them ("I" … "XX"). The print parts the scenes inside a chapter
// with three asterisks, which the HTML sets as paragraphs of their own: each is a scene break, and the passage after
// it opens after a hard break (`breakBefore`), which no merge crosses. The rhymes and songs (the verse on the Tschechin
// worthies, the song of the fourth regiment, the children's song "Morgenroth!", Julchen's wedding rhyme) are verse,
// each line on a line of its own; the heading lines of the Krakau firm's letter (its place and date, its address) and
// its signature are lines of their own, which no passage cuts inside, and the prose after them starts a line.
//
// Passages: each chapter grouped scene by scene with quotedUnits (frau-jenny-treibel.mjs: groupBlocks, which cuts a
// sentence longer than a card at its clauses, joins a fragment too short for a passage to a neighbour and reads every
// passage back against the text, so that nothing is left out). A quotation in »…«, and a ›…‹ inside it, that a passage
// cuts is closed where the passage ends and reopened where the next begins; the Krakau letter, which the print quotes
// whole with one » before its place and date and one « after its signature, is closed and reopened so too (SPANS). The
// "pp." of officialese before a name ends no sentence (ABBREVIATIONS).

import { BREAK, scenesOf } from "./die-elixiere-des-teufels.mjs";
import { blockText, checkAgainstText, ebookBlocks, errataFor, quotedUnits, joinRepeats, loadEbook, PICTURE, typography } from "./frau-jenny-treibel.mjs";

const ID = "unterm-birnbaum";
const GUTENBERG = 26686;
const SHA256 = "9985a53294b52143f37167b56b73bb793ea76ead6f140c0c4724529e85e4fabe";
const HTML_SHA256 = "e532117eabd6fcdb111404299299446d5f466a3f538d275f98cc37a653359390";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
/** The chapters' labels, as the print numbers them. */
export const LABELS = ROMAN;
/** The scene breaks inside the chapters (the print's three asterisks). */
export const SCENE_BREAKS = 25;
/** How the plain text sets the HTML's marks (the Latin-1 file has no › ‹ ’ and writes the dash "--"). */
export const MARKS = { "’": "'", "›": "'", "‹": "'", "–": "--", "—": "--" };
/**
 * Where the plain text and the HTML set the same words otherwise, [plain text, HTML, times]: the three decorated
 * initials (see the header and ERRATA).
 */
export const DIFFERENCES = [
  ["»He möt et joa weeten,« hatte", "He möt et joa weeten,« hatte", 1],
  ["»De Franzos is rutscht,« hatte", "De Franzos is rutscht,« hatte", 1],
  ["Ängstigungen und Ärgernisse", "Aengstigungen und Ärgernisse", 1],
];
/** Errata, [as the HTML has it, as read, how many times (1 if not given)]: its decorated initials (see the header). */
export const ERRATA = [
  ["He möt et joa weeten,« hatte", "»He möt et joa weeten,« hatte"],
  ["De Franzos is rutscht,« hatte", "»De Franzos is rutscht,« hatte"],
  ["Aengstigungen und Ärgernisse", "Ängstigungen und Ärgernisse"],
];
/**
 * The quotation the print opens once over several paragraphs (quotedUnits' `spans`): the Krakau firm's letter, from
 * its place and date to its signature.
 */
export const SPANS = [["»Krakau, den 9. November 1831.", "Olszewski-Goldschmidt & Sohn.«"]];
/**
 * The words whose full stop ends no sentence, besides the language's (quotedUnits' `abbreviations`): the "pp." of
 * officialese before a name ("daß er den pp. Haitzinger … gefunden habe").
 */
export const ABBREVIATIONS = new Set(["pp"]);
/** The lines of the Krakau firm's letter set apart: its place and date, its address, its signature. */
const LINES = new Set(["place", "address", "signature"]);

/** The novella as chapters [{ label, scenes }], each chapter's scenes parted at the print's asterisks (scenesOf). */
export function readBirnbaum({ text, html }) {
  const blocks = ebookBlocks(html, ID);
  checkAgainstText(blocks, text, { what: ID, from: "Vor dem in dem großen", to: "Grote'sche Sammlung", marks: MARKS, differences: DIFFERENCES, skip: (block) => block.classes?.includes("tb") });
  const errata = errataFor(ERRATA, ID);
  const read = (raw) => errata.apply(typography(blockText(raw), { dash: true }));
  const first = blocks.findIndex((block) => block.kind === "p" && block.tag === "h2");
  const last = blocks.findIndex((block) => block.within?.includes("div.advertisements"));
  if (first < 0 || last < first) throw new Error(`${ID}: the chapters are not found`);
  const chapters = [];
  let breaks = 0;
  let stanza = null;
  for (const block of blocks.slice(first, last)) {
    const chapter = chapters.at(-1);
    if (block.kind === "p" && block.tag === "h2") {
      chapters.push({ label: blockText(block.text).replace(/\.$/, ""), items: [] });
      continue;
    }
    if (block.kind === "hr" && block.within.join() === "div.chapterend") continue;
    if (block.kind === "img" && block.within.join() === "div.figcenter") continue;
    if (block.kind === "line") {
      if (stanza?.id !== block.stanza) chapter.items.push((stanza = { id: block.stanza, lines: [] }));
      stanza.lines.push(read(block.text));
      continue;
    }
    stanza = null;
    if (block.kind !== "p" || block.tag !== "p" || block.text.includes(PICTURE)) throw new Error(`${ID}: a ${block.kind} block in ${chapter?.label}`);
    const [kind = "", ...more] = block.classes;
    if (more.length) throw new Error(`${ID}: a paragraph of classes "${block.classes.join(" ")}" in ${chapter.label}`);
    if (kind === "tb") {
      chapter.items.push(BREAK);
      breaks++;
    } else if (LINES.has(kind)) {
      // Lines set apart that follow one another are one block of lines, so that none is cut inside ("in Tschechin.
      // Oderbruch.").
      const previous = chapter.items.at(-1);
      if (previous?.set) previous.lines.push(read(block.text));
      else chapter.items.push({ lines: [read(block.text)], set: true });
    }
    else if (kind === "" || kind === "dropcapsection") {
      if (block.within.length && block.within.join() !== "div.blockquote") throw new Error(`${ID}: a paragraph in ${block.within.join(" ")}`);
      chapter.items.push({ text: read(block.text) });
    } else throw new Error(`${ID}: a paragraph of class "${kind}" in ${chapter.label}`);
  }
  errata.check();
  if (chapters.map((chapter) => chapter.label).join("|") !== LABELS.join("|")) throw new Error(`${ID}: the chapters are ${chapters.map((c) => c.label).join(", ")}`);
  if (breaks !== SCENE_BREAKS) throw new Error(`${ID}: ${breaks} scene breaks, not ${SCENE_BREAKS}`);
  return chapters.map(({ label, items }) => ({
    label,
    scenes: scenesOf(items.map((item) => (item.lines ? { lines: item.lines } : item)), (item) => item, `${ID}: ${label}`),
  }));
}

export default {
  id: ID,
  title: "Unterm Birnbaum",
  englishTitle: "Under the Pear Tree",
  language: "de",
  author: "Theodor Fontane",
  category: "novels",
  yearLabel: "1885",
  description:
    "Der verschuldete Kaufmann und Gastwirt Abel Hradscheck im Oderbruchdorf Tschechin ermordet mit Hilfe seiner Frau den polnischen Handlungsreisenden Szulski, lenkt den Verdacht mit dem alten Gerippe eines Franzosen unter seinem Birnbaum geschickt von sich ab und wird am Ende tot im Keller gefunden, wo er die Leiche ausgraben wollte.",
  books: [
    {
      title: "Unterm Birnbaum",
      load: (helpers) => loadEbook(helpers, { id: ID, gutenberg: GUTENBERG, sha256: SHA256, htmlSha256: HTML_SHA256 }),
      units: (source, helpers) => joinRepeats(quotedUnits(readBirnbaum(source), helpers, ID, { spans: SPANS, abbreviations: ABBREVIATIONS }), ID),
    },
  ],
};
