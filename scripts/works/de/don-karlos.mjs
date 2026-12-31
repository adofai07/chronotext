// Dom Karlos, Infant von Spanien, Friedrich Schiller (1759–1805): the dramatic poem in its first edition, Leipzig:
// Georg Joachim Göschen, 1787, in five acts (bound in two parts, "Erste" and "Zweite Abtheilung").
//
// Source: the Deutsches Textarchiv's transcription schiller_domkarlos_1787, keyed twice by native speakers, read with
// scripts/works/de/_dta.mjs from its core corpus's Belletristik ZIP of 10 February 2026, which that helper pins by
// SHA-256; the TEI file's own digest is pinned here too (TEI_SHA256). The printing is the Zentral- und Landesbibliothek
// Berlin's copy, in Fraktur. Licence: the DTA's XML is CC BY-SA 4.0 and the text itself is in the public domain
// (Schiller died in 1805), so the DTA is credited (`credit`).
//
// Edition: the play's final text is that of the "Theater von Schiller", Bd. 1 (Tübingen: Cotta, 1805), a reworked and
// much shorter version; no transcription of it exists, its old printings are in Fraktur, and the one keyed text of a
// modern printing (TextGrid's textgrid:tx4z.0, from Hanser's Sämtliche Werke, 1962) does not give it: collated with two
// OCR readings of two copies of the 1805 print (MDZ bsb10119206 and bsb11722519), it departs from the 1805 text in
// whole lines and readings ("Verdien ich diesen Argwohn, Sire?" for "Wenn ich Sie / Beleidigt habe, mein Gemahl —";
// "Für meine Völker haftet mir mein Schwert, / Dies Auge nur" for "Für meine Völker kann mein Schwert mir haften / Und
// — Herzog Alba: dieses Auge nur"; a line it leaves out, "Und seiner Liebe stumme Mienensprache"), besides keying
// slips. So the play is given in Schiller's first edition, the clean earlier text the German works take where the final
// one cannot be had (see "Editions" in the German conventions), labelled as such in its title and description: "Dom
// Karlos", as the print names it. It was measured against the DTA's page images: six pages read word by word and mark
// by mark (pp. 4, 61, 152, 246, 329, 445; about 750 words) showed no departure from the print.
//
// Spelling: as printed, the typography normalised by _dta.mjs (ſ becomes s, the small e over a vowel ä, ö or ü, a word
// broken at a line's end is joined, but for one hyphen the print sets at a verse's end for a dash: FIXES), and the
// DTA's corrections of seven misprints taken ("uur" → "nur"). The print's spelling stays ("Königinn", "dieß",
// "Thräne", "wiederhohlt", lines that open in lower case). Its straight apostrophe becomes ’. The print opens a
// quotation with „ and repeats it at the start of each line of a letter read aloud ("Dieser Schlüssel öffnet / „die
// hintern Zimmer"): settleQuotes (die-raeuber.mjs) drops the repeats.
//
// Lines: the small octavo sets a verse line too long for its measure over two printed lines, the rest of it under the
// end of the line ("Der Arm der Könige reicht weit — Wär’s / möglich?"), which the DTA keys as two lines with nothing
// to tell them from two verses. A printed line is read as the rest of the one before (wrapped) by the measure of the
// verse, blank verse of ten or eleven syllables: a line of four syllables or fewer after a line of the same paragraph
// at least 30 characters long, the two together thirteen syllables or fewer; and a line after a half line the print
// indents (the end of a verse another speaker began) when the two together come to nine syllables or fewer ("Ich bin /
// allein."). On the six pages measured, the rule reads every wrapped line as the print sets it (nine, among them
// "Brüder / durch" and "Mein / war er,"), and every half line and the verse after it ("Von dem Infanten! Und das sagen
// / Sie mir?"). The rule was also read against the verse lines of the 1805 text (TextGrid's) where they tell: of 3,751
// pairs of printed lines, it agrees with them on 3,687 and differs on 64, most of them lines the 1805 text recasts. The
// signature under the letter Karlos reads aloud, which the rule would join to the letter's last line, stays apart
// (NOT_JOINED).
//
// Left out: the title pages (with the second part's, bound before the third act), the list of characters, the setting
// each act and scene opens with, the running heads and catchwords, and the stage directions, as in the other plays of
// the catalog: those between speeches, after a speaker's name and inside a speech (withoutDirections, die-raeuber.mjs),
// and the two lists of who is on stage the DTA keys as paragraphs of text (CAST_LINES). Asides the print sets in
// parentheses inside a speech ("(Beim wunderbaren Gott! — Das Weib ist schön!)") are spoken, and stay.
//
// Speakers: in capitals, as the print heads them, which varies by scene ("Philipp." and "König.", "Prinzessinn." and
// "Eboli."): KARLOS, MARQUIS, KÖNIGINN, PRINZESSINN, GROSSINQUISITOR (ß written SS, as German capitals write it). NAMES
// writes out the heading of two who speak together ("Alba. Domingo." → ALBA, DOMINGO). Four monologues are keyed as
// paragraphs outside any speech, after the direction that names their speaker (UNNAMED).
//
// Passages: the play is in verse, and each line keeps its line. groupPlayLines (scripts/lib/chunker.mjs, bound to
// German) groups the lines of a scene, two to six of a speech or a short exchange of several, each speech opening with
// its speaker's name, and keeps going to the end of the speaker's sentence; a quotation it cuts is closed and reopened
// after the next passage's first speaker's name. A passage that carries on the speech the one before it ends with names
// its speaker again and records the seam (speechSeams, scripts/lib/repeats.mjs). Nothing is left out.
//
// Sections: one for each scene, labelled with the act and the scene as the print heads them, in its spelling: "Erster
// Akt, Erster Auftritt" to "Fünfter Akt, Letzter Auftritt" ("Funfzehnter Auftritt", "Ein und zwanzigster Auftritt").

import { speechSeams } from "../../lib/repeats.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { dtaTei, sections, teiDocument } from "./_dta.mjs";
import { capitals, settleQuotes, withoutDirections } from "./die-raeuber.mjs";

const ID = "don-karlos";
export const DTA_DIR = "schiller_domkarlos_1787";
export const TEI_SHA256 = "00ec172e5baba1d231abb4cf0f298614d6865af0bd878fa94797e25a56345107";

/** U+E050 (private use): the start of a paragraph the print indents (a verse another speaker began), while it is read. */
const INDENT = "\uE050";
/** U+E000 and U+E001 (private use): where a stage direction set in a speech opens and closes (withoutDirections). */
const STAGE_OPEN = "\uE000";
const STAGE_CLOSE = "\uE001";

/** The paragraphs the DTA keys as text that list who is on stage, left out with the directions. */
export const CAST_LINES = ["Königinn. Prinzessinn von Eboli.\nMarquisinn von Mondekar und Marquis\nvon Posa.", "Karlos und Marquis von Posa."];
/** The scenes whose speaker's lines the DTA gives as paragraphs outside any speech, and who speaks them. */
export const UNNAMED = {
  "Zweiter Akt, Neunter Auftritt": "PRINZESSINN",
  "Zweiter Akt, Eilfter Auftritt": "PRINZESSINN",
  "Vierter Akt, Sechster Auftritt": "MARQUIS",
  "Vierter Akt, Neunzehnter Auftritt": "KÖNIGINN",
};
/** The headings the cards cannot read as printed, written out. */
export const NAMES = { "Alba. Domingo": "ALBA, DOMINGO" };

/**
 * Fixes made in the TEI before it is read, [as keyed, as read], each found once: the print's hyphen (⸗) at the end of
 * a verse that ends a clause (Vierter Akt, Sechzehnter Auftritt, p. 365: "ich weiß es wohl⸗ / schwer hab’ ich Dich
 * beleidigt"), which the reader would take for a word broken at the line's end and join to the next verse
 * ("wohlschwer"); it is read as the dash the print sets for such a pause, the two verses kept apart as the print and
 * the text of 1805 ("ich weiß es wohl! / Schwer hab’ ich dich beleidigt") set them.
 */
export const FIXES = [["ich weiß es wohl-<lb/>", "ich weiß es wohl —<lb/>"]];

/** The syllables of a line, counted by its vowel groups (a diphthong is one). */
export const syllables = (line) => (line.toLowerCase().replace(/(ei|ey|ai|au|eu|äu|ie|aa|ee|oo)/g, "a").match(/[aeiouyäöü]+/g) ?? []).length;

/** Printed lines the rule would read as the rest of the line before, which are lines of their own: [end before, line]. */
export const NOT_JOINED = [["bescheidnen Dulder.“", "E."]];

/**
 * Whether a printed line is the rest of the line before it, wrapped (see the header): `first` when the line before
 * opens the paragraph, `indented` when the print indents it.
 */
export function wraps(before, line, { first, indented }) {
  const named = (list) => list.some(([end, next]) => before.endsWith(end) && line === next);
  if (named(NOT_JOINED)) return false;
  const a = syllables(before);
  const b = syllables(line);
  if (first && indented) return a + b <= 9;
  return b <= 4 && a + b <= 13 && before.length >= 30;
}

/**
 * A paragraph's printed lines (joined by "\n", the directions inside it out) as its verse lines: each wrapped line
 * joined to the one before with a space. `stats.wraps` counts the joins.
 */
export function verseLines(text, indented, stats) {
  const printed = text.split("\n");
  const lines = [printed[0]];
  for (let i = 1; i < printed.length; i++) {
    if (wraps(lines.at(-1), printed[i], { first: lines.length === 1 && i === 1, indented })) {
      lines[lines.length - 1] = `${lines.at(-1)} ${printed[i]}`;
      stats.wraps += 1;
    } else lines.push(printed[i]);
  }
  return lines;
}

/** The section label for a scene's headings: "Erster Akt, Erster Auftritt". */
const sceneLabel = (path) => path.slice(1).map((head) => head.replace(/\.$/, "").trim()).join(", ");

/**
 * The play as scenes: [{ label, speeches: [{ speaker, lines }] }], the stage directions left out, with `stats` (the
 * wraps joined, the quotation marks the print repeats at a line's start, dropped).
 */
export function readPlay(xml) {
  pinned(xml, TEI_SHA256, `${ID}: ${DTA_DIR}`);
  const fixed = FIXES.reduce((out, [from, to]) => {
    if (out.split(from).length !== 2) throw new Error(`${ID}: the fix "${from}" is found ${out.split(from).length - 1} times`);
    return out.replace(from, to);
  }, xml);
  const marked = fixed.replace(/<p>(\s*)<hi rendition="#et">/g, `<p>$1<hi rendition="#et">${INDENT}`);
  const doc = teiDocument(marked, { lineBreaks: "keep", lineQuotes: "keep", inlineStage: (text) => `${STAGE_OPEN}${text}${STAGE_CLOSE}` });
  const stats = { wraps: 0, repeats: 0, castLines: 0, ...doc.stats };
  const scenes = [];
  const usedUnnamed = new Set();
  /** A paragraph as verse lines: the directions out, the straight apostrophe curved, the wrapped lines joined. */
  const paragraphLines = (text) => {
    const indented = text.startsWith(INDENT);
    const clean = withoutDirections(text.replaceAll(INDENT, "")).replace(/'/g, "’");
    return clean ? verseLines(clean, indented, stats) : [];
  };
  for (const run of sections(doc.body)) {
    if (run.path.length !== 3) {
      // The list of characters, an act's setting, and the second part's title page.
      if (run.blocks.some((b) => b.kind === "sp" || (b.kind === "p" && !/Zweite Abtheilung/.test(b.text)))) throw new Error(`${ID}: text under "${run.path.join(" / ")}"`);
      continue;
    }
    const label = sceneLabel(run.path);
    const speeches = [];
    for (const block of run.blocks) {
      if (block.kind === "stage") continue;
      if (block.kind === "p") {
        if (CAST_LINES.includes(block.text.replaceAll(INDENT, ""))) {
          stats.castLines += 1;
          continue;
        }
        const speaker = UNNAMED[label];
        if (!speaker) throw new Error(`${ID}: ${label}: a paragraph outside any speech: "${block.text.slice(0, 60)}"`);
        usedUnnamed.add(label);
        const lines = paragraphLines(block.text);
        const last = speeches.at(-1);
        if (last?.monologue) last.paragraphs.push(lines);
        else speeches.push({ speaker, paragraphs: [lines], monologue: true });
        continue;
      }
      if (block.kind !== "sp") throw new Error(`${ID}: ${label}: a ${block.kind} block`);
      const printed = (block.speaker ?? "").replace(/[\s.,:;]+$/, "").trim();
      const speaker = NAMES[printed] ?? capitals(printed);
      if (!/^\p{Lu}[\p{Lu}\p{M}ß’', -]*(?: und \p{Lu}[\p{Lu}\p{M}ß’', -]*)*(?:\p{Lu}|ß)$/u.test(speaker)) throw new Error(`${ID}: ${label}: no name the cards read for "${block.speaker}"`);
      const paragraphs = block.parts.filter((part) => part.kind === "p").map((part) => paragraphLines(part.text)).filter((lines) => lines.length);
      if (paragraphs.length) speeches.push({ speaker, paragraphs });
    }
    // The quotation marks settled speech by speech, the repeats at a line's start dropped.
    const settled = speeches.map(({ speaker, paragraphs }) => {
      const state = { open: false, repeats: 0 };
      const lines = paragraphs.flatMap((lines) => settleQuotes(lines, { closers: "" }, state));
      if (state.open) throw new Error(`${ID}: ${label}: a quotation left open at the end of a speech of ${speaker}`);
      stats.repeats += state.repeats;
      return { speaker, lines };
    });
    if (!settled.length) throw new Error(`${ID}: ${label} has no speech`);
    scenes.push({ label, speeches: settled });
  }
  for (const label of Object.keys(UNNAMED)) if (!usedUnnamed.has(label)) throw new Error(`${ID}: no monologue in ${label}`);
  if (stats.castLines !== CAST_LINES.length) throw new Error(`${ID}: ${stats.castLines} cast lines found`);
  for (const { label, speeches } of scenes) for (const { lines } of speeches) for (const line of lines) {
    if (/[\uE000-\uE0FF'¬]|\s{2}|^\s|\s$/.test(line)) throw new Error(`${ID}: ${label}: a line left unclean: "${line}"`);
  }
  return { scenes, stats };
}

/**
 * The longest sentence a passage keeps whole, in characters and in lines (groupPlayLines keeps 520 characters, scaled
 * for German, and 12 lines unless told so): Posa's and the King's long periods.
 */
const SENTENCE_MAX = 640;
const SENTENCE_MAX_LINES = 16;

/** The play's units: each scene's speeches grouped, each passage with the seams it keeps for a later merge. */
export function playUnits(scenes, groupPlayLines) {
  return scenes.flatMap((scene) => {
    const passages = groupPlayLines(scene.speeches, { sentenceMax: SENTENCE_MAX, sentenceMaxLines: SENTENCE_MAX_LINES });
    const seams = speechSeams(passages, scene.speeches, { what: `${ID}: ${scene.label}` });
    return passages.map((text, i) => ({ section: scene.label, text, ...seams[i] }));
  });
}

export default {
  id: ID,
  title: "Dom Karlos, Infant von Spanien",
  englishTitle: "Don Carlos",
  language: "de",
  author: "Friedrich Schiller",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1787",
  description: "Von den Tagen in Aranjuez über den Bund des Infanten mit dem Marquis von Posa und Posas Opfer bis zur Auslieferung des Prinzen an den Großinquisitor, das dramatische Gedicht in seiner ersten Ausgabe von 1787.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DTA_DIR}` },
  // Lines of verse stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: "Dom Karlos, Infant von Spanien",
      load: () => dtaTei("kernBelletristik", DTA_DIR),
      units: (xml, { groupPlayLines }) => playUnits(readPlay(xml).scenes, groupPlayLines),
    },
  ],
};
