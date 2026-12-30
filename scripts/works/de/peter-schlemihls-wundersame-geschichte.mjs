// Peter Schlemihls wundersame Geschichte, Adelbert von Chamisso (1781–1838): the tale first published by Fouqué
// (Nürnberg: Schrag, 1814), here in Chamisso's final text, with the poem he set before it in 1834, as Philipp Reclam
// jun., Leipzig, printed it (undated).
//
// Source: Project Gutenberg #31538, "Peter Schlemihls wundersame Geschichte" (released 7 March 2010, prepared by
// Norbert H. Langkau, Evelyn Kawrykow and the Online Distributed Proofreading Team from page images of the print),
// read from Gutenberg's mirror: the ebook's HTML (pg31538-images.html) and its plain-text file
// (.cache/gutenberg/31538.txt), each pinned by its SHA-256 (loadEbook in frau-jenny-treibel.mjs). The text is the
// HTML's, which sets the print's apostrophe ’ where the plain text writes '; the plain text is read against it word by
// word and mark by mark (checkAgainstText in frau-jenny-treibel.mjs), and the two agree throughout, but where the
// plain text sets the publisher's footnotes, and at the two places ERRATA names.
//
// Edition: Reclam's printing of the text as Chamisso last revised it (the poem "An meinen alten Freund Peter
// Schlemihl" is dated August 1834), in the spelling of 1901 ("Tür", "teuer"). The Deutsches Textarchiv's
// chamisso_schlemihl_1814 is the first edition, which Chamisso revised later; the final text, here proofread against
// an old printing of it, is the source. The transcribers mended a misprint ("fürcherlichen") and a footnote's stop,
// which they list at the end of the file.
//
// Cleaning, typography only: the transcribers' marks for letter-spaced, bold and Antiqua words (the HTML's <em>) go,
// and so do the page numbers; the HTML sets the print's dash as an en dash (the plain text's "--"), which is the dash,
// —, as the corpus sets it. Errata (ERRATA), each where the HTML departs from the plain text: the full stop after
// Chamisso's signature under his letter, which the HTML leaves out (the print sets one after each signature, "Fouqué."
// and "Eduard Hitzig."), and the one quotation inside a quotation, the grey man's message as Bendel repeats it, which
// the HTML sets in English marks (‘…’) and the plain text in the single guillemets of the print's style (›…‹).
//
// What is taken: Chamisso's own pieces, the story and the frame he set around it, as an author's own prefaces and frame
// pieces stay: his poem to Schlemihl (1834), his letter to Julius Eduard Hitzig with its place, date, signature and
// postscript (1813), and the eleven chapters of Schlemihl's story. Left out: the letters of Fouqué to Hitzig (1814) and
// of Hitzig to Fouqué (1827), and Fouqué's poem "An Adelbert von Chamisso" after the story, which are theirs, not
// Chamisso's; the "Explicit." under the story and the "Ende." after the volume, which say only that it ends; the
// publisher's three footnotes and the call of the one in Chamisso's letter; the title page, the table of contents,
// Reclam's advertisements, and the transcribers' notes.
//
// Sections: the poem ("An meinen alten Freund Peter Schlemihl"), the letter ("An Julius Eduard Hitzig von Adelbert von
// Chamisso"), and the story's chapters as the print numbers them ("1" … "11"). The poem is verse, each stanza after a
// blank line; a letter's place and date and its signature, and the name Schlemihl reads on the tablet ("PETER
// SCHLEMIHL"), are lines of their own, and so is the prose after them.
//
// Passages: each section grouped with quotedUnits (frau-jenny-treibel.mjs: groupBlocks, which cuts a sentence longer
// than a card at its clauses, joins a fragment too short for a passage to a neighbour and reads every passage back
// against the text, so that nothing is left out). A quotation in »…«, and a ›…‹ inside it, that a passage cuts is
// closed where the passage ends and reopened where the next begins.

import { blockText, checkAgainstText, ebookBlocks, errataFor, joinRepeats, loadEbook, PICTURE, quotedUnits, typography } from "./frau-jenny-treibel.mjs";
import { scenesOf } from "./die-elixiere-des-teufels.mjs";

const ID = "peter-schlemihls-wundersame-geschichte";
const GUTENBERG = 31538;
const SHA256 = "7219c972b8805730b41e6000f2f5f81abd14b2bdb92b82a9e9759ee5c3eeca8f";
const HTML_SHA256 = "56379e602261613a37f8939de4c156b2bbbfe6f3dfda262b97efe6ea5339492c";

/** The sections: Chamisso's poem, his letter to Hitzig, and the story's chapters. */
export const LABELS = ["An meinen alten Freund Peter Schlemihl", "An Julius Eduard Hitzig von Adelbert von Chamisso", ...Array.from({ length: 11 }, (_, i) => String(i + 1))];
/** The headings of the pieces left out, which are not Chamisso's (see the header). */
export const LEFT_OUT = ["An Ebendenselben von Fouqué", "An Fouqué von Hitzig", "An Adelbert von Chamisso"];
/** The story's title, set over its first chapter, and the lines that close it and the volume, left out. */
const STORY = "Peter Schlemihls wundersame Geschichte";
const CLOSING = ["Explicit.", "Ende."];
/** How the plain text sets the HTML's marks (the Latin-1 file has no ’ and writes the dash "--"). */
export const MARKS = { "’": "'", "–": "--", "—": "--" };
/** The publisher's footnotes, which the plain text sets after Hitzig's letter and the HTML at the end. */
const FOOTNOTES =
  "   Fußnoten:\n\n   [1] Das hier erwähnte Bild befand sich bei den ersten Ausgaben des\n   Schlemihl.\n\n   [2] Phantasiestücke in Callots Manier, im letzten Teil. Vgl. auch:\n   Aus Hoffmanns Leben und Nachlaß. Bd. #II#, S. 112.\n\n   [3] Die zweite Ausgabe des Peter Schlemihl hatte einen Anhang von\n   Liedern und Balladen des Dichters, worauf sich dies bezog.\n";
/**
 * Where the plain text sets the HTML's text otherwise, [plain text, HTML with its marks as the plain text sets them,
 * times]: the footnotes and their calls, which the HTML sets apart, the signature's full stop and the single marks of
 * the grey man's message (see ERRATA).
 */
export const DIFFERENCES = [
  [FOOTNOTES, "", 1],
  ["geschenkt.[1]", "geschenkt.", 1],
  ["Silvesternacht,[2]", "Silvesternacht,", 1],
  ["kennen zu lernen,[3]", "kennen zu lernen,", 1],
  ["_Adelbert von Chamisso_.", "_Adelbert von Chamisso_", 1],
  [">Sagen Sie dem", "‘Sagen Sie dem", 1],
  ["meines Dankes.< Ich frug", "meines Dankes.' Ich frug", 1],
];
/** Errata, [as the HTML has it, as read, how many times (1 if not given)] (see the header). */
export const ERRATA = [
  ["Adelbert von Chamisso", "Adelbert von Chamisso."],
  ["‘Sagen Sie dem", "›Sagen Sie dem"],
  ["meines Dankes.’ Ich frug", "meines Dankes.‹ Ich frug"],
];
/** The lines set apart, by their classes in the HTML: a place and date, a signature, the name on the tablet. */
const LINES = new Set(["ort", "sig", "center"]);

/** A heading's text as a section's label: its lines joined with a space, without the full stop that ends it. */
const labelOf = (heading) => blockText(heading).split("\n").join(" ").replace(/\.$/, "");

/** Chamisso's poem, letter and story as sections [{ label, scenes }] (scenesOf; none has a scene break). */
export function readSchlemihl({ text, html }) {
  const blocks = ebookBlocks(html, ID);
  checkAgainstText(blocks, text, { what: ID, from: "An meinen alten Freund", to: "Explicit.", marks: MARKS, markup: /[_#+]/g, differences: DIFFERENCES });
  const errata = errataFor(ERRATA, ID);
  const read = (raw) => errata.apply(typography(blockText(raw), { dash: true }));
  const first = blocks.findIndex((block) => block.kind === "p" && block.tag === "h2" && labelOf(block.text) === LABELS[0]);
  const last = blocks.findIndex((block) => block.kind === "p" && block.tag === "h3" && block.text.trim() === "Ende.");
  if (first < 0 || last < first) throw new Error(`${ID}: the poem or the volume's end is not found`);
  const sections = [];
  const left = [];
  let current = null;
  let stanza = null;
  for (const block of blocks.slice(first, last + 1)) {
    if (block.kind === "hr") continue;
    if (block.kind === "p" && /^h[23]$/.test(block.tag)) {
      const label = labelOf(block.text);
      if (LEFT_OUT.includes(label)) left.push((current = { label, items: [] }));
      else if (label === STORY) current = null;
      else if (label === "Ende") current = null;
      else sections.push((current = { label, items: [] }));
      continue;
    }
    if (!current) throw new Error(`${ID}: text outside a section: "${block.text?.slice(0, 40)}"`);
    if (left.includes(current)) {
      current.items.push(block);
      continue;
    }
    if (block.kind === "line") {
      if (stanza?.id !== block.stanza) current.items.push((stanza = { id: block.stanza, lines: [] }));
      stanza.lines.push(read(block.text));
      continue;
    }
    stanza = null;
    if (block.kind !== "p" || block.tag !== "p" || block.text.includes(PICTURE)) throw new Error(`${ID}: a ${block.kind} block in ${current.label}`);
    if (block.within.some((name) => !/^div(\.textbody)?$/.test(name))) throw new Error(`${ID}: a paragraph in ${block.within.join(" ")}`);
    if (block.notes && !(current.label === LABELS[1] && block.text.trim().startsWith("P. S."))) throw new Error(`${ID}: a footnote call in ${current.label}`);
    const kind = block.classes.join(" ");
    const text = read(block.text);
    if (CLOSING.includes(text)) continue;
    if (LINES.has(kind)) current.items.push({ text, line: true });
    else if (kind === "" || kind === "blockquot") current.items.push({ text });
    else throw new Error(`${ID}: a paragraph of class "${kind}" in ${current.label}`);
  }
  errata.check();
  if (sections.map((section) => section.label).join("|") !== LABELS.join("|")) throw new Error(`${ID}: the sections are ${sections.map((s) => s.label).join(", ")}`);
  if (left.map((piece) => piece.label).join("|") !== LEFT_OUT.join("|")) throw new Error(`${ID}: the pieces left out are ${left.map((p) => p.label).join(", ")}`);
  return sections.map(({ label, items }) => ({
    label,
    scenes: scenesOf(items.map((item) => (item.id ? { lines: item.lines } : item)), (item) => item, `${ID}: ${label}`),
  }));
}

export default {
  id: ID,
  title: "Peter Schlemihls wundersame Geschichte",
  englishTitle: "Peter Schlemihl's Remarkable Story",
  language: "de",
  author: "Adelbert von Chamisso",
  category: "novels",
  yearLabel: "1814",
  description:
    "Peter Schlemihl verkauft dem geheimnisvollen Mann im grauen Rock seinen Schatten für einen nie leer werdenden Glückssäckel, wird als Schattenloser von den Menschen gemieden und verliert seine Braut Mina, weist aber den Tausch seiner Seele gegen den Schatten zurück und durchwandert mit Siebenmeilenstiefeln als Naturforscher die Welt.",
  books: [
    {
      title: "Peter Schlemihls wundersame Geschichte",
      load: (helpers) => loadEbook(helpers, { id: ID, gutenberg: GUTENBERG, sha256: SHA256, htmlSha256: HTML_SHA256 }),
      units: (source, helpers) => joinRepeats(quotedUnits(readSchlemihl(source), helpers, ID), ID),
    },
  ],
};
