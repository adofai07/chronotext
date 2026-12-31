// Michael Kohlhaas, Heinrich von Kleist (1777–1811): "Michael Kohlhaas. (Aus einer alten Chronik.)", the story that
// opens the first volume of Kleist's Erzählungen (Berlin: Realschulbuchhandlung, 1810), pp. 1–215, the only complete
// printing in his lifetime and his final text; the Phöbus (Dresden, 1808, sixth number) had printed its first part.
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed text "Michael Kohlhaas" (textgrid:r0th.0),
// fetched once from TextGrid's public tgcrud endpoint and pinned by SHA-256 (scripts/works/de/_textgrid.mjs). Its
// header names the printing it was keyed from: Heinrich von Kleist, Werke und Briefe in vier Bänden, edited by
// Siegfried Streller with Peter Goldammer, Wolfgang Barthel, Anita Golz and Rudolf Loch, Band 3, Berlin and Weimar:
// Aufbau, 1978, the text of the 1810 book in modernised spelling. Edition: no transcription of an old printing exists
// (the Erzählungen of 1810 and every printing of the next hundred years are in Fraktur, which the German works do not
// read by OCR), and the 1978 edition prints the author's text and was published before 2002, so that its editors' right
// under § 70 UrhG has run out, which the German works may take (editionCheck); its markup is CC BY 3.0 DE, credited
// (`credit`), the text itself in the public domain.
//
// Measured against the scan: the keyed text was collated word by word and mark by mark with Gutenberg's #6645 (Projekt
// Gutenberg-DE's text, which names no edition and is used only as a witness), and every place where the two differ was
// read against the MDZ's OCR of the 1810 print (Bayerische Staatsbibliothek, bsb00013537), the modern spelling folded
// away, and wherever the OCR did not settle it, on the MDZ's page images. The keyed text departs from the print in 27
// places in about 34,100 words, about 0.8 in 1,000, each put right (ERRATA): six words the 1978 printing broke at a
// line's end, keyed with a blank ("er widerte", "ma chen", "Man dat", "da durch", "hin setzen", "deiner seits"), the
// misread "Verlast" for "Verlust", "dem" for "den", "Aufrechterhaltung" for Kleist's "Aufrechthaltung" (twice), and the
// print's colons, semicolons, commas and full stops keyed otherwise, added or dropped ("d.h." as "d. h." among them,
// and the full stop after Luther's signature, with the „ the print sets before its dateline). Eight pages drawn at
// random (pp. 2, 21, 39, 41, 62, 167, 182, 191; about 1,300 words) read word by word and mark by mark showed no other
// departure. Read as the 1978 edition gives them, and kept: its modern spelling ("Roßhändler", "gibt's",
// "Kaufkontrakt", "Ihr" and "Euch" in address), its "O!" set as "Oh!", and its emendations of the print's slips:
// "furchtbarer Regenguß" for the print's "fruchtbarer" (p. 62), the quotation marks it adds where the print opens a
// speech once and goes on after the inquit ("»Habt demnach die Güte«, schloß er, »den Roßhändler …«", p. 118) or closes
// a speech it never opened (p. 182), and the full stop it sets after a quotation that ends a sentence of the narrative
// (p. 64).
//
// Cleaning: Directmedia's additions go (the "Entstanden …" note, the page numbers, the italics of the names). The
// edition's spelling and punctuation stay; its marks are set as the print sets them (printedMarks): »…« as „…“, ›…‹ as
// ‚…‘, the dash as the print's long dash, the apostrophe as the curved one.
//
// Left out: the title and the subtitle over the story ("Aus einer alten Chronik"), and nothing of the story.
//
// Sections: the story has no parts of its own, so its passages are cited by the stage of the story they fall in, the
// passages divided into five equal runs: Anfang, Erster Teil, Mitte, Letzter Teil, Schluss (byStage in
// der-untertan.mjs). The print parts no scenes.
//
// Passages: grouped by storyUnits (bunte-steine.mjs), which groups with sectionUnits (die-elixiere-des-teufels.mjs:
// groupBlocks, which cuts a sentence longer than a card at its clauses, joins a fragment too short for a passage to a
// neighbour, closes and reopens a quotation a passage cuts, Luther's placard among them, which runs over three
// paragraphs, and reads every passage back against the text, so that nothing is left out). "etc." ends no sentence
// ("Wir etc. etc. Kurfürst von Sachsen", ABBREVIATIONS), and no passage is cut between the initials of the name the
// castellan will not say ("wenn der H... A... die Pferde", KEEP_BLANKS). The placard's dateline and signature, which
// the keyed text sets as two paragraphs, are one ("„Wittenberg, usw. Martin Luther.“", JOINS).
//
// The reader below (keyedParagraphs, printedMarks, storyWork) is shared with die-marquise-von-o and
// das-erdbeben-in-chili, the other two stories of the 1810 volume, keyed from the same edition.

import { sections } from "./_dta.mjs";
import { editionCheck, textgridData, textgridDocument } from "./_textgrid.mjs";
import { storyUnits } from "./bunte-steine.mjs";
import { scenesOfBlocks } from "./das-schloss.mjs";
import { byStage, withAbbreviations } from "./der-untertan.mjs";
import { errataFor } from "./die-elixiere-des-teufels.mjs";
import { keepBlanks, keptOnce, unglue } from "./die-waffen-nieder.mjs";

const ID = "michael-kohlhaas";

// ── Shared: the stories of the Erzählungen of 1810, keyed from the Aufbau edition of 1978 ─────────────────────────

/** The year of the printing the keyed texts name: Werke und Briefe in vier Bänden, Berlin and Weimar: Aufbau, 1978. */
export const EDITION_YEAR = 1978;

/**
 * A story's paragraphs as keyed, after its headings (`headings`, as keyed), checked to be paragraphs and nothing else,
 * and the printing it was keyed from checked to be the 1978 edition, which editionCheck lets the German works take.
 */
export function keyedParagraphs(tei, { what, headings }) {
  const doc = textgridDocument(tei);
  const check = editionCheck(doc.edition);
  if (!check.passes || doc.edition.year !== EDITION_YEAR || !doc.edition.title.includes("Werke und Briefe in vier Bänden")) {
    throw new Error(`${what}: the keyed text's printing is ${JSON.stringify(doc.edition)}`);
  }
  const runs = [doc.front, doc.body, doc.back].flat().filter(Boolean).flatMap((div) => sections(div));
  if (runs.length !== 1 || JSON.stringify(runs[0].path) !== JSON.stringify([headings.join(" ")])) {
    throw new Error(`${what}: the keyed text reads ${JSON.stringify(runs.map((run) => run.path))}`);
  }
  for (const block of runs[0].blocks) if (block.kind !== "p" || !block.text) throw new Error(`${what}: a ${block.kind} block in the story`);
  return runs[0].blocks.map((block) => ({ kind: "p", text: block.text }));
}

/**
 * The keyed text's marks as the print sets them, each change counted in `counts`: its guillemets as „…“ (`quotes`), its
 * single ones as ‚…‘ (`singles`), its en dash as the long dash (`dashes`), its straight apostrophe as the curved one
 * (`apostrophes`).
 */
export function printedMarks(text, counts) {
  const count = (key) => {
    counts[key] = (counts[key] ?? 0) + 1;
  };
  return text
    .replace(/»/g, () => (count("quotes"), "„"))
    .replace(/«/g, () => (count("quotes"), "“"))
    .replace(/›/g, () => (count("singles"), "‚"))
    .replace(/‹/g, () => (count("singles"), "‘"))
    .replace(/–/g, () => (count("dashes"), "—"))
    .replace(/'/g, () => (count("apostrophes"), "’"));
}

/**
 * Paragraphs with each that opens with one of `joins` joined to the paragraph before it with a blank (a dateline and
 * signature the print sets on lines of their own, which belong together); each must be found once.
 */
export function joinLines(paragraphs, joins, what) {
  const found = joins.map(() => 0);
  const out = [];
  for (const paragraph of paragraphs) {
    const k = joins.findIndex((opening) => paragraph.text.startsWith(opening));
    if (k >= 0 && out.length) {
      found[k] += 1;
      out[out.length - 1] = { ...out.at(-1), text: `${out.at(-1).text} ${paragraph.text}` };
    } else out.push(paragraph);
  }
  found.forEach((n, i) => {
    if (n !== 1) throw new Error(`${what}: the paragraph "${joins[i]}" to join found ${n} times, not once`);
  });
  return out;
}

/**
 * A story's units: its paragraphs (keyedParagraphs) with their marks set (printedMarks, as often as `expected` says)
 * and the errata made (each once, after the marks), grouped by storyUnits (bunte-steine.mjs) with `abbreviations`,
 * cited by the stage of the story they fall in (byStage). `keep`: the blanks no passage may be cut at (keepBlanks in
 * die-waffen-nieder.mjs), where the dots that stand for a name the story withholds are followed by a capital or a
 * figure that goes on the sentence ("wenn der H... A... die Pferde"), each found once.
 */
export function storyWork(tei, helpers, { what, headings, errata, expected, abbreviations = new Set(), keep = [], joins = [] }) {
  const made = errataFor(errata, what);
  const counts = {};
  const used = [];
  const read = (text) => keepBlanks(made.apply(printedMarks(text, counts)), keep, used);
  const scenes = scenesOfBlocks(joinLines(keyedParagraphs(tei, { what, headings }), joins, what), read, { what });
  made.check();
  keptOnce(keep, used, what);
  const keys = [...new Set([...Object.keys(counts), ...Object.keys(expected)])];
  if (keys.some((key) => (counts[key] ?? 0) !== (expected[key] ?? 0))) throw new Error(`${what}: the marks set were ${JSON.stringify(counts)}, not ${JSON.stringify(expected)}`);
  return byStage(unglue(storyUnits(scenes, withAbbreviations(helpers, abbreviations), { section: what, what })));
}

// ── Michael Kohlhaas ──────────────────────────────────────────────────────────────────────────────────────────────

/** The keyed text in the TextGrid Repository, and the SHA-256 of its TEI as served. */
export const TEXTGRID = { uri: "textgrid:r0th.0", sha256: "56b78db2a75413a3b1d8a2363aab5ab188ec20eea2e28fc9e178bb45725acd78" };
/** The headings the keyed text sets over the story: the title and the subtitle. */
export const HEADINGS = ["Michael Kohlhaas", "Aus einer alten Chronik"];
/** Abbreviations the story uses that German's own list does not end no sentence after: "Wir etc. etc. Kurfürst". */
export const ABBREVIATIONS = new Set(["etc"]);
/** The paragraphs joined to the one before them: the signature under Luther's placard, after its dateline (p. 79). */
export const JOINS = ["Martin Luther«"];
/** The blank between the two initials of the Junker's name the castellan will not say ("der H... A..."), kept. */
export const KEEP_BLANKS = [["der H...", "A... die Pferde"]];
/** The keyed text's marks set as the print sets them (printedMarks), as often as the text has each. */
const EXPECTED = { quotes: 162, singles: 10, dashes: 138, apostrophes: 15 };

/**
 * Errata, [as keyed (with the print's marks), as the 1810 print has it], each read on the page images of the scan;
 * page numbers are the print's.
 */
export const ERRATA = [
  // Words the 1978 printing broke at a line's end, keyed with a blank.
  ["Der Schloßvogt er widerte: weil", "Der Schloßvogt erwiderte: weil"], // p. 14
  ["keine großen Umstände ma chen würde", "keine großen Umstände machen würde"], // p. 39
  ["„Kohlhaasisches Man dat“", "„Kohlhaasisches Mandat“"], // p. 58
  ["indem sie da durch, bei des Junkers", "indem sie dadurch, bei des Junkers"], // p. 111
  ["Licht hin setzen, damit", "Licht hinsetzen, damit"], // p. 143
  ["deiner seits Genugtuung zu geben", "deinerseits Genugtuung zu geben"], // p. 213
  // Misread words.
  ["durch diesen Verlast erbittert", "durch diesen Verlust erbittert"], // p. 73
  ["die über dem Roßhändler schwebte", "die über den Roßhändler schwebte"], // p. 136
  ["zur bloßen Aufrechterhaltung und Sicherheit", "zur bloßen Aufrechthaltung und Sicherheit"], // p. 132
  ["das Vorgeben desselben, zur Aufrechterhaltung der an ihm", "das Vorgeben desselben zur Aufrechthaltung der an ihm"], // p. 135
  // The print's marks, keyed otherwise or dropped.
  ["den Reukauf, d.h. die Leistung", "den Reukauf, d. h. die Leistung"], // p. 39
  ["mit heißen Küssen seine Brust „Nun also!“", "mit heißen Küssen seine Brust. „Nun also!“"], // p. 45
  ["schon in Flammen, so warf Kohlhaas", "schon in Flammen; so warf Kohlhaas"], // p. 56
  ["daß der Junker sich entblößt von aller", "daß der Junker sich, entblößt von aller"], // p. 57
  ["man ihm antwortete: ja, so ließ er", "man ihm antwortete: ja: so ließ er"], // p. 60
  // The placard's dateline and signature, which the print sets on lines of their own and opens with the „ it sets at
  // the start of each paragraph of a quotation (JOINS), and the full stop after the name.
  ["Wittenberg, usw. Martin Luther“", "„Wittenberg, usw. Martin Luther.“"], // p. 79
  ["in seiner zerrissenen Brust herum; — denn", "in seiner zerrissenen Brust herum: — denn"], // p. 79
  ["unterschrieben war, — als Sternbald", "unterschrieben war: — als Sternbald"], // p. 80
  ["es erblicken würde: finster und", "es erblicken würde; finster und"], // p. 80
  ["stand: ob, er Kohlhaas, der Roßhändler", "stand: ob er Kohlhaas, der Roßhändler"], // p. 104
  ["befindlichen Papiere, ließ sich von ihm", "befindlichen Papiere; ließ sich von ihm"], // p. 105
  ["anschaffen müsse um ihm einen solchen", "anschaffen müsse, um ihm einen solchen"], // p. 122
  ["nicht gefallen lassen wolle selbst auf das", "nicht gefallen lassen wolle, selbst auf das"], // p. 146
  ["Kuchen und Brot, an; und schon", "Kuchen und Brot an; und schon"], // p. 163
  ["Wiederherstellung bei dem Gerichtshof", "Wiederherstellung, bei dem Gerichtshof"], // p. 181
  ["Knechts Herse den Kohlhaas, mit Erlaubnis", "Knechts Herse, den Kohlhaas, mit Erlaubnis"], // p. 199
  ["bezeichnet war; bemerkte er an dem", "bezeichnet war, bemerkte er an dem"], // p. 200
];

export default {
  id: ID,
  title: "Michael Kohlhaas",
  englishTitle: "Michael Kohlhaas",
  language: "de",
  author: "Heinrich von Kleist",
  category: "novels",
  yearLabel: "1810",
  description:
    "Der Rosshändler Michael Kohlhaas, dem ein sächsischer Junker zwei Rappen abnimmt und auf dem Feld zugrunde richtet, sucht vergeblich sein Recht, wird zum Mordbrenner, der Wittenberg und Leipzig anzündet, und geht, als ihm endlich Recht geschieht, auf das Schafott, nicht ohne den Zettel der Zigeunerin vor den Augen des Kurfürsten von Sachsen zu verschlucken.",
  credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:r0th.0" },
  books: [
    {
      title: "Michael Kohlhaas",
      load: () => textgridData(TEXTGRID.uri, { sha256: TEXTGRID.sha256 }),
      units: (tei, helpers) => {
        const units = storyWork(tei, helpers, { what: ID, headings: HEADINGS, errata: ERRATA, expected: EXPECTED, abbreviations: ABBREVIATIONS, keep: KEEP_BLANKS, joins: JOINS });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
