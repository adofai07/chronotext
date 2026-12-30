// Reise in die Aequinoktial-Gegenden des neuen Kontinents, Alexander von Humboldt (1769–1859): the German version of
// the "Relation historique du Voyage aux Régions équinoxiales du Nouveau Continent" (Paris, 1814–1825), "In deutscher
// Bearbeitung von Hermann Hauff. Nach der Anordnung und unter Mitwirkung des Verfassers. Einzige von A. von Humboldt
// anerkannte Ausgabe in deutscher Sprache", Stuttgart: Cotta, in four volumes, first published 1859–1860, with
// Humboldt's own preface of 26 March 1859. Hauff (1800–1865) translated it under Humboldt's direction and condensed its
// scientific matter, as the preface says, so that it is an abridgement Humboldt authorised, not a translation of every
// page.
//
// Source: the Deutsches Textarchiv's TEI files humboldt_aequinoktial01_1859 to humboldt_aequinoktial04_1859 (copies:
// BBAW, Hu 44336), read from its core-corpus Wissenschaft ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins
// by SHA-256, each file pinned besides (VOLUMES). The DTA keyed them twice and compared the two keyings; its XML is CC
// BY-SA 4.0, credited (`credit`). Edition: the DTA dates its copy by the first edition, 1859, but its copy is a later
// printing of the same text: its title pages carry no year and name the publisher "J. G. Cotta’sche Buchhandlung
// Nachfolger", the firm's name from 1889, and it is spelt by the school rules of 1880 ("Teil", "Tier", "Kontinent",
// "-nis", "-ieren", but "Thal", "thun"), where the earlier printings spelt "Theil" and "Continent". It is Hauff's text
// with Humboldt's preface, complete in its four volumes and twenty-seven chapters. The other transcription, Gutenberg's
// (#22492, #24746, #28280, #38638, of the 1865 printing), is not proofread (it keeps its scan's misreadings, "mit
// seinen, zarten Blättern" for "mit feinen zarten", "aus den Horizont" for "auf") and is not used.
//
// Cleaning, by the reader of gedanken-und-erinnerungen.mjs (readVolume, textReader): _dta.mjs's spelling rule (ſ
// becomes s, a word broken at a line's end joined); the printing's spelling and punctuation stay ("Kolonieen", "Thal",
// "Cumana", "Orinoko", "Pater Richler"), and so do the words and verses Humboldt quotes in Spanish, Latin and Italian
// ("Jo mi volsi", as printed). The notes go before the text is read (withoutNotes). A capital J the transcription keys
// before a consonant is the I Fraktur sets with it ("San Miguel de Iparanna"; frakturI). Fixes in the TEI (VOLUMES'
// `fixes`), each read on the DTA's page images: two chapters' headings the transcription misreads ("Nennzehntes",
// "fünfundzwanzigstes"). Errata (VOLUMES' `errata`), each read on the DTA's page images: the transcription's
// misreadings of the letters Fraktur sets alike ("Achnlichkeit", "Anfichten", "Neiz", "burchbohrt"), found by swapping
// those letters against a word list of the DTA's core corpus; three misprints of the print that make no word ("San
// Cartos", "nnd", and "Cacacas" in a chapter's summary); a dot the transcription keys over an n and a bar for the tilde
// of the Spanish ñ ("Marañon"); and the ditto marks below.
//
// Left out: the title pages and the printer's lines; Hauff's preface ("Vorrede des Herausgebers"), the editor's; the
// table of contents of the fourth volume; and every footnote, Humboldt's and Hauff's, as the notes of every work are.
// Kept: Humboldt's preface ("Vorwort"), with its date and signature on lines of their own.
//
// Books and sections: the four volumes are the books, "Erster Band" to "Vierter Band". Each chapter is cited by its
// heading and the summary the print sets under it ("Erstes Kapitel, Vorbereitungen. — Abreise von Spanien. — Aufenthalt
// auf den Kanarischen Inseln"), as printed, without the final full stop. The print sets a rule after each chapter, and
// none inside one. The tables the print sets in the text (words of the Guanches and the Berbers, of the Chaymas and the
// Tamanacos) give a line for each row, its cells parted by a space, and so do the items of a list (Europe's yearly
// consumption of cocoa, tea, coffee and sugar), each run of them one block of lines (rows), whose ditto marks the print
// sets as „ there and the transcription keys elsewhere in this print as 〃, the ditto mark, as which they are set here,
// so that they are not read as quotation marks. The verses Humboldt quotes are verse, each line a line of its own.
//
// Passages: each chapter grouped by chapterUnits (gedanken-und-erinnerungen.mjs), which groups with sectionUnits
// (die-elixiere-des-teufels.mjs: groupBlocks, which cuts a sentence longer than a card at its clauses, after a comma
// where no ; or : will do, keeps a line of verse whole, joins a fragment too short for a passage to a neighbour, and
// reads every passage back against the text, so that nothing is left out). "heil." before a saint's name ("dem heil.
// Saturnin", "des heil. Franz") ends no sentence (ABBREVIATIONS).
//
// Year: the Relation historique's, 1814–1825, as a translation gives its original's (the README's rule).

import { dtaTei, sections } from "./_dta.mjs";
import { BREAK, scenesOf } from "./die-elixiere-des-teufels.mjs";
import { chapterUnits, keepTogether, readVolume, textReader } from "./gedanken-und-erinnerungen.mjs";

const ID = "reise-in-die-aequinoktial-gegenden";

/**
 * The four volumes: their books' titles, their TEI files and digests (pinned besides the ZIP's), the fixes made in the
 * TEI, the errata made in the text as read, the typographic changes expected (textReader), the spaces and stops
 * withoutNotes takes out, how many lines letterLines sets apart, and the chapters each holds.
 */
export const VOLUMES = [
  {
    title: "Erster Band",
    dirName: "humboldt_aequinoktial01_1859",
    sha256: "e1140fcc39b188ce070322d362cb4f43247a22747429226692b2e2e1f9b980c8",
    fixes: [],
    errata: [
      // The transcription's misreadings of the letters Fraktur sets alike (ſ and f, n and u, c and e, N and R, b and d),
      // found by swapping those letters against a word list of the DTA's core corpus, each read on the page images.
      ["Glimmerschieser", "Glimmerschiefer"],
      // A dot the transcription keys over an n (p. 97).
      ["Geschwi\u1E45digkeit", "Geschwindigkeit"],
    ],
    expected: {},
    notes: { spaces: 1 },
    lines: { signed: 1, salute: 9 },
    chapters: [1, 8],
  },
  {
    title: "Zweiter Band",
    dirName: "humboldt_aequinoktial02_1859",
    sha256: "978aa9e4390067836839c29429386d1e8ca91183ad22b37a44379ea05fd8c355",
    fixes: [],
    errata: [
      // The transcription's misreadings of the letters Fraktur sets alike (ſ and f, n and u, c and e, N and R, b and d),
      // found by swapping those letters against a word list of the DTA's core corpus, each read on the page images.
      ["Achnlichkeit", "Aehnlichkeit"],
      ["Neiz", "Reiz"],
      ["oftwärts", "ostwärts"],
      // The print's misprint in the summary of the fifteenth chapter (p. [168]), the departure from Caracas.
      ["Abreise von Cacacas", "Abreise von Caracas"],
      // The ditto marks of the list of Europe's consumption (p. 253), which the print sets as „ (see the header).
      ["das Pfund 128000000 „", "das Pfund 128000000 〃"],
      ["den Ztr. 159600000 „", "den Ztr. 159600000 〃"],
      ["den Ztr. 243000000 „", "den Ztr. 243000000 〃"],
    ],
    expected: {},
    notes: { spaces: 1 },
    lines: { signed: 0, salute: 9 },
    chapters: [9, 17],
  },
  {
    title: "Dritter Band",
    dirName: "humboldt_aequinoktial03_1859",
    sha256: "cbba0bbce8be7731ccfe669de9dfec39bb60cd1d670464cd7f1b85f4e91276dd",
    // The chapter's heading, which the transcription misreads (p. [39]).
    fixes: [['<hi rendition="#b">Nennzehntes Kapitel.</hi>', '<hi rendition="#b">Neunzehntes Kapitel.</hi>']],
    errata: [
      // The transcription's misreadings of the letters Fraktur sets alike (ſ and f, n and u, c and e, N and R, b and d),
      // found by swapping those letters against a word list of the DTA's core corpus, each read on the page images.
      ["burchbohrt", "durchbohrt"],
      ["fofort", "sofort"],
      ["Fernando hahe", "Fernando habe"],
      ["magnctischen", "magnetischen"],
      ["öftlichen", "östlichen"],
      // The tilde of the Spanish ñ, which the transcription keys as a bar over the n (p. 291).
      ["Maran\u0305on", "Marañon"],
    ],
    expected: {},
    notes: {},
    lines: { signed: 0, salute: 7 },
    chapters: [18, 23],
  },
  {
    title: "Vierter Band",
    dirName: "humboldt_aequinoktial04_1859",
    sha256: "b351d8377d404cc2b86366499d5ace0a745e3eba394185baa3018240c329dbad",
    // The chapter's heading, which the transcription begins in lower case (p. [54]).
    fixes: [['<hi rendition="#b">fünfundzwanzigſtes Kapitel.</hi>', '<hi rendition="#b">Fünfundzwanzigſtes Kapitel.</hi>']],
    errata: [
      // The transcription's misreadings of the letters Fraktur sets alike (ſ and f, n and u, c and e, N and R, b and d),
      // found by swapping those letters against a word list of the DTA's core corpus, each read on the page images.
      ["Anfichten", "Ansichten"],
      ["Nervensysten", "Nervensystem"],
      ["fumpfigen", "sumpfigen"],
      ["scheindar", "scheinbar"],
      ["znsammengesetzt", "zusammengesetzt"],
      ["öftlichen", "östlichen"],
      ["oftwärts", "ostwärts"],
      ["gesaßt", "gefaßt"],
      // The print's misprints that make no word (pp. 21, 140): the fort San Carlos on the Rio Negro, and "und".
      ["Cartos", "Carlos"],
      ["nnd", "und"],
    ],
    expected: {},
    notes: { spaces: 1 },
    lines: { signed: 0, salute: 5 },
    chapters: [24, 27],
  },
];

/** The chapters' ordinals as the print heads them, "Erstes" to "Siebenundzwanzigstes". */
export const ORDINALS = [
  ...["Erstes", "Zweites", "Drittes", "Viertes", "Fünftes", "Sechstes", "Siebentes", "Achtes", "Neuntes", "Zehntes", "Elftes", "Zwölftes"],
  ...["Dreizehntes", "Vierzehntes", "Fünfzehntes", "Sechzehntes", "Siebzehntes", "Achtzehntes", "Neunzehntes", "Zwanzigstes"],
  ...["Ein", "Zwei", "Drei", "Vier", "Fünf", "Sechs", "Sieben"].map((unit) => `${unit}undzwanzigstes`),
];

/** The heading over the chapters of every volume, the work's title. */
const RUNNING = "Reise in die Aequinoktial-Gegenden.";
/** The front matter: Humboldt's preface, kept, and Hauff's, left out, with the date line of Humboldt's. */
const PREFACE = "Vorwort.";
const EDITORS_PREFACE = "Vorrede des Herausgebers.";
const PREFACE_DATE = "Berlin, 26. März 1859.";

/**
 * A volume's sections [{ label, readings }] in reading order, as scenesOf reads them: Humboldt's preface (in the first)
 * and each chapter, labelled with its heading and the summary under it, with its paragraphs, verse, quotations, and the
 * rows of its tables and the items of its lists lines of one block (rows).
 */
export function readHumboldt(xml, volume) {
  const what = `${ID}: ${volume.dirName}`;
  const doc = readVolume(xml, { what, sha256: volume.sha256, fixes: volume.fixes, notes: volume.notes, lines: volume.lines, lineBreaks: citLines });
  const text = textReader({ what, errata: volume.errata, expected: volume.expected });
  const out = [];
  const reading = (label) => (block) => {
    if (block.kind === "break") return BREAK;
    if (block.kind === "p" && (block.tag === "p" || !block.tag) && !block.within?.length) {
      const read = text.read(block.text);
      return read === PREFACE_DATE ? { text: read, line: true } : { text: read };
    }
    if (block.kind === "p" && block.tag === "signed" && !block.within?.length) return { text: text.read(block.text), line: true };
    if (block.kind === "p" && block.within?.join() === "list") return { row: text.read(block.text) };
    if (block.kind === "row" && !block.within?.length) return { row: block.cells.map(text.read).join(" ") };
    if (block.kind === "lg" && !block.within?.length) return { lines: block.lines.map(text.read) };
    if (block.kind === "p" && block.within?.join() === "cit") return { lines: block.text.split("\n").map(text.read) };
    throw new Error(`${what}: a ${block.kind} block (${block.tag ?? ""} in ${block.within ?? "-"}) in ${label}`);
  };
  for (const run of sections(doc.front)) {
    if (run.type === "imprint" || run.path[0] === EDITORS_PREFACE) continue;
    if (run.path.join() !== PREFACE) throw new Error(`${what}: front matter under ${JSON.stringify(run.path)} (${run.type})`);
    out.push({ label: "Vorwort", readings: run.blocks.map(reading("Vorwort")) });
  }
  for (const run of sections(doc.body)) {
    if (run.blocks.every((block) => block.kind === "break")) continue;
    const heading = run.path[0] === RUNNING && run.path.length === 2 ? /^(\S+) Kapitel\.$/.exec(run.path[1]) : null;
    if (!heading) throw new Error(`${what}: text under ${JSON.stringify(run.path)}`);
    const [argument, ...blocks] = run.blocks;
    if (argument?.within?.join() !== "argument") throw new Error(`${what}: ${run.path[1]} opens without its summary`);
    const label = `${heading[1]} Kapitel, ${text.read(argument.text).replace(/\.$/, "")}`;
    out.push({ label, chapter: heading[1], readings: rows(blocks.map(reading(label))) });
  }
  for (const run of sections(doc.back)) {
    if (run.type === "contents" || run.blocks.every((block) => block.kind === "break")) continue;
    throw new Error(`${what}: back matter under ${JSON.stringify(run.path)} (${run.type})`);
  }
  text.check();
  const chapters = out.filter((section) => section.chapter).map((section) => section.chapter);
  const [first, last] = volume.chapters;
  if (chapters.join("|") !== ORDINALS.slice(first - 1, last).join("|")) throw new Error(`${what}: the chapters are ${chapters.join(", ")}`);
  return out;
}

/**
 * The rows of a table and the items of a list (readings { row }), each run of them one block of lines, so that a row is
 * never parted in two ("225 Mill. kg Zucker zu 54 Fr. den Ztr. 243000000 〃", whose abbreviations a sentence would end
 * at) and no blank line stands between two rows, as one would between two stanzas.
 */
export function rows(readings) {
  const out = [];
  for (const reading of readings) {
    if (reading.row === undefined) out.push(reading);
    else if (out.at(-1)?.rows) out.at(-1).lines.push(reading.row);
    else out.push({ lines: [reading.row], rows: true });
  }
  return out;
}

/** A word the print shortens with a full stop that ends no sentence before a capital: "heil." ("des heil. Franz"). */
export const ABBREVIATIONS = new Set(["heil"]);

/** The lines of a quotation set apart (`cit`) stay lines (teiDocument's `lineBreaks`); elsewhere a line's end is a space. */
export const citLines = (node, ancestors) => ([node, ...ancestors].some((element) => element.name === "cit") ? "keep" : "space");

export default {
  id: ID,
  title: "Reise in die Aequinoktial-Gegenden des neuen Kontinents",
  englishTitle: "Personal Narrative of Travels to the Equinoctial Regions of the New Continent",
  language: "de",
  author: "Alexander von Humboldt · deutsch von Hermann Hauff",
  category: "memoirs-letters",
  yearLabel: "1814–1825",
  description:
    "Humboldt erzählt die Reise, die er 1799 mit Bonpland antrat, von Spanien über Teneriffa nach Cumana, durch die Küstengebirge von Venezuela, die Llanos und den Orinoko bis zum Cassiquiare und zurück an die Küste, bis zur Überfahrt nach Havanna.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${VOLUMES[0].dirName}` },
  books: VOLUMES.map((volume) => ({
    title: volume.title,
    load: () => dtaTei("kernWissenschaft", volume.dirName),
    units: (xml, helpers) => {
      const units = readHumboldt(xml, volume).flatMap(({ label, readings }) => {
        const where = `${ID}: ${label}`;
        const scenes = scenesOf(keepTogether(readings, helpers.splitSentences, where), (reading) => reading, where);
        return chapterUnits(scenes, helpers, { section: label, what: ID, sentences: { abbreviations: ABBREVIATIONS } });
      });
      console.log(`${ID}: ${volume.title}, ${units.length} passages`);
      return units;
    },
  })),
};
