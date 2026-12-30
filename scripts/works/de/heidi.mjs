// Heidis Lehr- und Wanderjahre, Johanna Spyri (1827–1901): the first part of Heidi, "Heidi's Lehr- und Wanderjahre.
// Eine Geschichte für Kinder und auch für Solche, welche die Kinder lieb haben", Gotha: Friedrich Andreas Perthes,
// 1880, the first edition, the third volume of the "Kleine Geschichten" (its signature line), in fourteen chapters.
//
// Source: the Deutsches Textarchiv's TEI file spyri_heidi_1880 (copy: SBB-PK, 53 MA 501813 R), read from its
// core-corpus Belletristik ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins by SHA-256, the file pinned
// besides (TEI_SHA256). The DTA read it by OCR and had native speakers correct it against the print under its
// transcription rules; its XML is CC BY-SA 4.0, credited (`credit`). Edition: the first printing, Spyri's text; the
// German Gutenberg texts (7500, 7511) come from Projekt Gutenberg-DE, in the 1996 spelling and with words changed
// ("Maienfeld" for "Mayenfeld"), and are not used. The second part, "Heidi kann brauchen, was es gelernt hat" (1881),
// is not in this work: its old printings are in Fraktur, and none has a transcription.
//
// Cleaning, by the DTA prose reader of bunte-steine.mjs (dtaText): _dta.mjs's spelling rule (ſ becomes s, a word broken
// at a line's end joined); the print's spelling and punctuation stay ("Alm-Oehi", "Gaißenpeter", "Mayenfeld", "Thür",
// "Capitel", "das Heidi … es", the Swiss "Dörfli", "Schneehöppli"), and the print's apostrophe, keyed straight, is the
// curved one ("Wart’ einen Augenblick", "geht’s"). The DTA's corrections of misprints are taken ("Augenbraunen",
// "Strafe", "gewöhnlich", "Tage vorübergehen", "Nun", "würden"). Fix (TEI_FIXES): the third chapter's number, which the
// transcription keys as two ("Capitel I II."), is one ("Capitel III."), as the table of contents and the page image
// have it. Errata (ERRATA), each read on the DTA's page images: a word the transcription leaves out ("lächelte der
// Großvater.", p. 236), a capital it misreads ("Beitstanz" for the print's "Veitstanz", p. 182), two misprints that
// make no word, which the DTA's corrections would have made as they made the others ("sprachles" and "Can-" / "dat" for
// "Candidat", both p. 129), and two quotations inside a quotation that it opens with a comma or closes with an
// apostrophe (",Es ist mir zu hart'", p. 85; "‚Alm-Oehi’", p. 9), set as the print's other ones are, ‚…‘. The print's
// other forms stay, its dialect and its slips that make a word among them ("Nu, Sebastian", "zu hopfen", "noch harter
// angefahren", "fiel ihn um den Hals"). The text was read against the modernised Gutenberg text (7500), word by word,
// to find the places to look at, and the words the DTA's other texts never have were looked at too.
//
// Left out: the title page, the table of contents, the signature line of the series ("Kleine Geschichten. III.", which
// _dta.mjs leaves out with the other signatures) and the printer's line at the end ("Druck von Friedr. Andr. Perthes in
// Gotha.").
//
// Sections: the fourteen chapters, each labelled with its heading and the title the print sets under it ("Capitel I,
// Zum Alm-Oehi hinauf"). The print sets a rule under each heading and after each chapter, and none inside one: no scene
// breaks. The hymn Heidi reads to the grandmother in the last chapter (Paul Gerhardt's "Die güldne Sonne") is verse,
// each line on a line of its own and each stanza apart.
//
// Passages: each chapter grouped by storyUnits (bunte-steine.mjs), which groups with sectionUnits (die-elixiere-des-
// teufels.mjs: groupBlocks, which cuts a sentence longer than a card at its clauses, keeps a line of verse whole, joins
// a fragment too short for a passage to a neighbour, and reads every passage back against the text, so that nothing
// is left out).

import { dtaTei, sections } from "./_dta.mjs";
import { BREAK, curlyApostrophes, headingLabel, scenesOf } from "./die-elixiere-des-teufels.mjs";
import { dtaText, storyUnits } from "./bunte-steine.mjs";

const ID = "heidi";
export const DTA_DIR = "spyri_heidi_1880";
export const TEI_SHA256 = "790440332158954a514b83f352a8dc7087fe7b3b758f86368e97ec44873acb2d";

/** The third chapter's number, keyed as two ("I II"), as the print sets it: [as the file has it, as read]. */
export const TEI_FIXES = [['Capitel <hi rendition="#aq #b">I</hi> <hi rendition="#aq">II</hi>.', 'Capitel <hi rendition="#aq">III</hi>.']];

/**
 * Errata, [as read, as printed or meant]: a word the transcription leaves out (p. 236), a capital it misreads (p. 182),
 * two misprints that make no word (p. 129), and two quotations inside a quotation opened with a comma or closed with an
 * apostrophe (pp. 9, 85), each read on the DTA's page image.
 */
export const ERRATA = [
  ["„Meinst du“, lächelte der „Ja,", "„Meinst du“, lächelte der Großvater. „Ja,"],
  ["Beitstanz", "Veitstanz"],
  ["sprachles vor Entsetzen", "sprachlos vor Entsetzen"],
  ["Der Herr Candat stand", "Der Herr Candidat stand"],
  ["der ‚Alm-Oehi’.“", "der ‚Alm-Oehi‘.“"],
  ["sagt: ,Es ist mir zu hart';", "sagt: ‚Es ist mir zu hart‘;"],
];

/** The chapters' numbers, in order, as their headings print them. */
const NUMBERS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV"];
/** The printer's line at the end, left out. */
const PRINTER = "Druck von Friedr. Andr. Perthes in Gotha.";

/**
 * The story as sections [{ label, scenes }]: the fourteen chapters, each labelled with its heading and its title
 * ("Capitel I, Zum Alm-Oehi hinauf"), each one scene of paragraphs and the hymn's stanzas.
 */
export function readStory(xml) {
  const text = dtaText(xml, { what: ID, sha256: TEI_SHA256, fixes: TEI_FIXES, errata: ERRATA });
  const out = [];
  for (const run of sections(text.doc.body)) {
    if (run.path.length !== 1) throw new Error(`${ID}: text under ${JSON.stringify(run.path)}`);
    const heading = /^Capitel ([IVX]+)\. (.+)$/.exec(run.path[0]);
    if (!heading) throw new Error(`${ID}: the heading "${run.path[0]}"`);
    const scenes = scenesOf(
      run.blocks,
      (block) => {
        if (block.kind === "break") return BREAK;
        if (block.kind === "p" && !block.within?.length) return { text: text.read(block.text) };
        if (block.kind === "lg" && !block.within?.length) return { lines: block.lines.map(text.read) };
        throw new Error(`${ID}: a ${block.kind} block in ${run.path[0]}`);
      },
      `${ID}: ${run.path[0]}`,
    );
    // A rule stands only under a chapter's heading and at its end.
    if (scenes.length !== 1) throw new Error(`${ID}: ${run.path[0]} reads as ${scenes.length} scenes`);
    out.push({ number: heading[1], label: `Capitel ${heading[1]}, ${curlyApostrophes(headingLabel(heading[2]))}`, scenes });
  }
  const back = sections(text.doc.back).flatMap((run) => run.blocks);
  if (back.length !== 1 || back[0].text !== PRINTER) throw new Error(`${ID}: the back matter is not the printer's line`);
  text.check();
  if (out.map((section) => section.number).join() !== NUMBERS.join()) throw new Error(`${ID}: the chapters are ${out.map((section) => section.number).join(", ")}`);
  return out;
}

export default {
  id: ID,
  title: "Heidis Lehr- und Wanderjahre",
  englishTitle: "Heidi",
  language: "de",
  author: "Johanna Spyri",
  category: "fairy-tales-kids",
  yearLabel: "1880",
  description: "Die verwaiste Heidi wächst beim grimmigen Alm-Oehi in den Bündner Bergen auf, hütet mit dem Geißenpeter die Ziegen, wird als Gespielin der gelähmten Klara nach Frankfurt geholt und kehrt, krank vor Heimweh, auf die Alm zurück.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DTA_DIR}` },
  books: [
    {
      title: "Heidis Lehr- und Wanderjahre",
      load: () => dtaTei("kernBelletristik", DTA_DIR),
      units: (xml, helpers) => readStory(xml).flatMap(({ label, scenes }) => storyUnits(scenes, helpers, { section: label, what: ID })),
    },
  ],
};
