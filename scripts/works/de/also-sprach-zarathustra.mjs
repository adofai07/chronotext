// Also sprach Zarathustra, Friedrich Nietzsche (1844–1900): "Also sprach Zarathustra. Ein Buch für Alle und Keinen", in
// its four parts as first printed: the first and second (Chemnitz: Ernst Schmeitzner, 1883), the third (Schmeitzner,
// 1884) and the fourth and last (Leipzig: C. G. Naumann, 1891), which Nietzsche had printed privately in 1885 in a few
// copies and which first came out in 1891.
//
// Source: the Deutsches Textarchiv's TEI files nietzsche_zarathustra01_1883, 02_1883, 03_1884 and 04_1891, read from
// its core-corpus Wissenschaft ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins by SHA-256, each file
// pinned besides (PARTS). The DTA read them by OCR and had native speakers correct them against the prints under its
// transcription rules; its XML is CC BY-SA 4.0, credited (`credit`); the text itself is in the public domain.
// Edition: the first printings, Nietzsche's own text, set in Antiqua; the Gutenberg text (7205) names no edition. The
// fourth part's 1891 text is that of the private printing of 1885.
//
// Cleaning, by the DTA prose reader of bunte-steine.mjs (dtaText) and die-elixiere-des-teufels.mjs (readDta): the German
// works' spelling rule (a word broken at a line's end joined); the print's spelling and punctuation stay ("dass",
// "Diess", "gieng", "Thier", "Zarathustra's", "Welt-Verleumder"), and so does Nietzsche's way of setting the words
// that say who speaks inside the speech's marks ("„Solcherlei denkt man wohl auch unter uns, sagte der König zur
// Rechten, aber man spricht es nicht aus.“"). The DTA's corrections of misprints are taken. Typography (typography
// in bunte-steine.mjs): the print's apostrophe, keyed straight, is the curved one; the space the print sets before a
// colon, semicolon, question or exclamation mark goes. The quotation marks the print repeats at the start of each line
// of a song a speaker sings (the midnight's song in the last section of "Das Nachtwandler-Lied") go, as the README's
// rule for such marks has it (LINE_QUOTES), the quotation opened once and closed once. The print's slips are put right
// (PARTS' fixes): a full stop it leaves out. The words that occur in no other of the DTA's texts were looked at, and
// those one confusable letter from a common word read in context.
//
// Left out: the title pages, the printer's and the publisher's lines, the contents at the end of each part, and the
// line the 1891 volume sets after the last speech ("Ende von Also sprach Zarathustra."), as the end of a volume; and
// the Dionysos-Dithyramben, Nietzsche's cycle of poems the 1891 volume adds after the fourth part's contents, which is
// another work.
//
// Books and sections: one book for each part ("Erster Theil" … "Vierter und letzter Theil"). The sections are the
// speeches and chapters, labelled with their titles as the print heads them, without the full stop ("Von den drei
// Verwandlungen", "Der hässlichste Mensch"), those the print numbers in parts with each part's number ("Zarathustra's
// Vorrede, 1", "Von alten und neuen Tafeln, 30"; the figures the DTA keys as letters, "I." and "IO.", are read as the
// figures the print sets); the heading the print sets once over the speeches of the first part ("Die Reden
// Zarathustra's.") is not repeated in each label, as Zarathustra is cited. The words Nietzsche sets as a motto before
// the second, third and fourth parts, with the place he quotes them from on a line of its own under them, are a
// section of their own ("Motto"). The
// print parts the numbered pieces of a speech with a rule; a speech's own scenes the print parts no further.
//
// Passages: each section grouped with storyUnits (bunte-steine.mjs), which cuts a sentence longer than a card at its
// clauses, joins a fragment too short for a passage to a neighbour, keeps a line of verse whole and reads every passage
// back against the text, so that nothing is left out; a quotation inside another is closed and reopened where a
// passage cuts it, as the outer one is.

import { dtaTei, sections } from "./_dta.mjs";
import { dtaText, storyUnits } from "./bunte-steine.mjs";
import { BREAK, curlyApostrophes, headingLabel, scenesOf } from "./die-elixiere-des-teufels.mjs";
import { verseBlock } from "../../lib/sources/prose-verse.mjs";
import { GLUE, unglue } from "./die-waffen-nieder.mjs";

const ID = "also-sprach-zarathustra";

/**
 * The four parts: their books' titles, their TEI files and digests, the typography each needs (dtaText) and the fixes
 * made in its TEI file, [as the file has it, as read]: the full stop the print leaves out after the "Also sprach
 * Zarathustra" that closes "Vom Gesindel" (second part, p. 25), as it sets one after every other, read on the page image.
 */
export const PARTS = [
  { title: "Erster Theil", dirName: "nietzsche_zarathustra01_1883", sha256: "70ecefe6b23e059fc5d22cfe996dc9187a61b9dd4460eb8e15019380bc61d986", expected: { commas: 2 } },
  { title: "Zweiter Theil", dirName: "nietzsche_zarathustra02_1883", sha256: "978abb7158a0a0f8e5b373d269fdb484fd1ddeeb7ba9ad3fa47a668e319f02ea", expected: {}, fixes: [["den Wind zu speien!“</p><lb/>\n<p>Also sprach Zarathustra</p>", "den Wind zu speien!“</p><lb/>\n<p>Also sprach Zarathustra.</p>"]] },
  { title: "Dritter Theil", dirName: "nietzsche_zarathustra03_1884", sha256: "f2e2e75cdea9f177400fa72f75d6e70bfae3030c93a0fcab5c6497b5c5bd4175", expected: { dashes: 2 } },
  { title: "Vierter und letzter Theil", dirName: "nietzsche_zarathustra04_1891", sha256: "b21375992fae8bafab26337357bb7a1f4d52956ae11a68512d948c73c0efc20e", expected: {} },
];

/**
 * The songs whose quotation the print opens again at the start of each of its lines, by section, and how many marks
 * that repeat the opening go (dropLineQuotes): the Sibyl's verses the king sings, and the midnight's song twice, the
 * second time with the strokes of the clock between its lines.
 */
export const LINE_QUOTES = { "Das andere Tanzlied, 3": 8, "Gespräch mit den Königen, 1": 3, "Das Nachtwandler-Lied, 12": 8 };
/**
 * The strokes of the clock in "Das andere Tanzlied", 3, each centred on a line of its own over a line of the song: at a
 * paragraph's start, or after the comma that ends the line before it ("Weh —, Acht!"), not inside a line ("Gieb Acht!").
 */
const STROKES = /(?:^|(?<=, ))(Eins|Zwei|Drei|Vier|Fünf|Sechs|Sieben|Acht|Neun|Zehn|Elf|Zwölf)! ?/g;

/**
 * Lines of verse without the „ a print repeats at the start of a line inside a quotation an earlier line opened (one
 * that opens a quotation of its own after a line that closed one stays); `count(n)` is told how many went.
 */
export function dropLineQuotes(lines, count) {
  let depth = 0;
  let dropped = 0;
  const out = lines.map((line) => {
    let text = line;
    if (depth > 0 && text.startsWith("„")) {
      text = text.slice(1);
      dropped++;
    }
    for (const mark of text) {
      if (mark === "„") depth++;
      else if (mark === "“" && depth > 0) depth--;
    }
    return text;
  });
  count(dropped);
  return out;
}

/**
 * "Das andere Tanzlied", 3, as the print sets it: the twelve strokes of the clock, each on a line of its own over the
 * line of the midnight's song it brings (the transcription runs each stroke into its line, and two strokes into one
 * paragraph across a page), as one block of verse; the song's quotation, opened at the third stroke and opened again
 * on every line after (dropLineQuotes), is closed where the song ends, before the twelfth stroke, which the print
 * leaves out.
 */
function strokes(paragraphs) {
  const lines = [];
  for (const paragraph of paragraphs) {
    const parts = paragraph.split(STROKES);
    if (parts[0] !== "") throw new Error(`${ID}: a line of the midnight's song with no stroke: "${paragraph}"`);
    for (let i = 1; i < parts.length; i += 2) lines.push(`${parts[i]}!`, ...(parts[i + 1].trim() ? [parts[i + 1].trim()] : []));
  }
  if (lines.filter((line) => /^\p{Lu}\p{Ll}+!$/u.test(line)).length !== 12 || lines.at(-1) !== "Zwölf!") throw new Error(`${ID}: the strokes are ${lines.join(" / ")}`);
  if (lines.at(-2) !== "„— will tiefe, tiefe Ewigkeit!") throw new Error(`${ID}: the song ends "${lines.at(-2)}"`);
  lines[lines.length - 2] += "“";
  return lines;
}

/** The line the fourth part's volume sets after the last speech, under a rule: left out, as the end of a volume. */
const END = "Ende von Also sprach Zarathustra.";

/** The heading the print sets once over the first part's speeches. */
const SPEECHES = "Die Reden Zarathustra's.";
/** The poems the fourth part's volume adds after its contents, left out: their heading. */
const DITHYRAMBS = "Dionysos -Dithyramben.";

/**
 * A numbered piece's heading as its number: the figures the print sets ("2.", "30."), which the DTA sometimes keys as
 * the letters they look like ("I." for 1, "IO." for 10, "II." for 11); `expected` is the piece's place in its speech,
 * which the heading must give.
 */
function pieceNumber(heading, expected, what) {
  const figures = heading.replace(/I/g, "1").replace(/O/g, "0");
  if (!/^\d+\.$/.test(figures) || Number(figures.slice(0, -1)) !== expected) throw new Error(`${what}: the piece "${heading}" is not number ${expected}`);
  return expected;
}

/**
 * One part as sections [{ label, scenes }] in reading order (see the header): the motto, then each speech (or each
 * numbered piece of one), its blocks read by `read` as scenesOf takes them.
 */
export function partSections(xml, part) {
  const what = `${ID}: ${part.dirName}`;
  const text = dtaText(xml, { what, sha256: part.sha256, fixes: part.fixes ?? [], expected: part.expected });
  const out = [];
  const pieces = new Map();
  const dropped = new Map();
  let dithyrambs = false;
  let ended = false;
  for (const run of sections(text.doc.body)) {
    if (run.type === "contents") continue;
    if (run.path[0] === DITHYRAMBS || dithyrambs) {
      dithyrambs = true;
      continue;
    }
    let blocks = run.blocks.filter((block) => block.kind !== "break");
    if (blocks.at(-1)?.text === END) {
      blocks = blocks.slice(0, -1);
      ended = true;
    }
    if (!blocks.length) continue;
    let label;
    if (!run.path.length) {
      if (run.type !== "body" || !blocks.every((block) => block.within?.[0] === "cit")) throw new Error(`${what}: text outside the speeches`);
      label = "Motto";
      // The place the motto is quoted from, under its last line, joined to it (GLUE), so that no passage holds it alone.
      const [source, ...more] = blocks.filter((block) => block.within.join() === "cit");
      if (!source || more.length || blocks.at(-1) !== source) throw new Error(`${what}: the motto's source is not under it`);
      blocks = [...blocks.slice(0, -2), { ...blocks.at(-2), text: `${blocks.at(-2).text}${GLUE}${source.text}` }];
    } else {
      const path = run.path[0] === SPEECHES ? run.path.slice(1) : run.path;
      if (!path.length || path.length > 2) throw new Error(`${what}: text under ${JSON.stringify(run.path)}`);
      const speech = curlyApostrophes(headingLabel(path[0]));
      if (path.length === 2) {
        const n = (pieces.get(speech) ?? 0) + 1;
        pieces.set(speech, pieceNumber(path[1], n, what));
        label = `${speech}, ${n}`;
      } else label = speech;
    }
    const count = (n) => dropped.set(label, (dropped.get(label) ?? 0) + n);
    const scenes =
      label === "Das andere Tanzlied, 3"
        ? [[verseBlock(dropLineQuotes(strokes(blocks.map((block) => text.read(block.text))), count), "\n")]]
        : scenesOf(
            blocks,
            (block) => {
              if (block.kind === "break") return BREAK;
              if (block.kind === "p" && (!block.within?.length || block.within.join() === "cit,quote")) return { text: text.read(block.text) };
              if (block.kind === "lg" && !block.within?.length) return { lines: dropLineQuotes(block.lines.map(text.read), count) };
              throw new Error(`${what}: a ${block.kind} block in ${label}`);
            },
            `${what}: ${label}`,
          );
    if (out.at(-1)?.label === label) out.at(-1).scenes.push(...scenes);
    else {
      if (out.some((section) => section.label === label)) throw new Error(`${what}: the section "${label}" twice`);
      out.push({ label, scenes });
    }
  }
  // A speech's subtitle, which the print centres under its heading before its first numbered piece ("Die sieben Siegel.
  // (Oder: das Ja- und Amen-Lied.)"), opens that piece, a line of its own.
  for (let i = out.length - 2; i >= 0; i--) {
    if (out[i + 1].label !== `${out[i].label}, 1`) continue;
    const intro = out[i].scenes.flat();
    if (intro.length !== 1 || intro[0].verse) throw new Error(`${what}: the text over ${out[i + 1].label} is not one line`);
    const [first, ...rest] = out[i + 1].scenes;
    out[i + 1].scenes = [[intro[0], { ...first[0], before: "\n" }, ...first.slice(1)], ...rest];
    out.splice(i, 1);
  }
  if (part.dirName.endsWith("04_1891") !== ended) throw new Error(`${what}: the line "${END}" ${ended ? "found" : "not found"}`);
  if (part.dirName.endsWith("04_1891") !== dithyrambs) throw new Error(`${what}: the Dionysos-Dithyramben ${dithyrambs ? "found" : "not found"}`);
  for (const [label, n] of dropped) {
    if (n !== (LINE_QUOTES[label] ?? 0)) throw new Error(`${what}: ${n} repeated quotation marks dropped in ${label}, not ${LINE_QUOTES[label] ?? 0}`);
  }
  for (const label of Object.keys(LINE_QUOTES)) if (out.some((section) => section.label === label) && !dropped.has(label)) throw new Error(`${what}: no song in ${label}`);
  text.check();
  return out;
}

export default {
  id: ID,
  title: "Also sprach Zarathustra",
  englishTitle: "Thus Spoke Zarathustra",
  language: "de",
  author: "Friedrich Nietzsche",
  category: "plays-epics",
  yearLabel: "1883–1885",
  description:
    "Zarathustra steigt nach zehn Jahren der Einsamkeit von seinem Berg herab, lehrt den Übermenschen, den Willen zur Macht und die ewige Wiederkunft, zieht sich in seine Höhle zurück und empfängt dort zuletzt die höheren Menschen.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${PARTS[0].dirName}` },
  books: PARTS.map((part) => ({
    title: part.title,
    load: () => dtaTei("kernWissenschaft", part.dirName),
    units: (xml, helpers) => partSections(xml, part).flatMap(({ label, scenes }) => unglue(storyUnits(scenes, helpers, { section: label, what: ID }))),
  })),
};
