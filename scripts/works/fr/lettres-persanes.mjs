// Lettres persanes, Montesquieu (1721, published without his name; here in the text of the last edition of his
// lifetime, 1754, with the letters it added and its "Quelques réflexions").
//
// Source: Project Gutenberg #30268 (tome I, released 16 October 2009, updated 24 October 2024) and #33856 (tome II,
// released 12 October 2010), both produced by Laurent Vogel, Pierre Lacaze and the Online Distributed Proofreading
// Team, the files fetchText caches as .cache/gutenberg/<id>.txt, each pinned by its SHA-256 (VOLUMES; gutenbergText in
// scripts/lib/sources/gutenberg.mjs), with each ebook's HTML, pinned too, for the œ the .txt writes as "oe" and for the
// letters' names (below). The printing is "Lettres persanes, par Montesquieu, avec préface, notes et variantes, index
// philosophique, historique, littéraire, par André Lefèvre" (Paris, Alphonse Lemerre, 1873), two volumes, in the
// spelling of the eighteenth century ("connoissances", "François", "étoit"). Edition: Lefèvre follows the edition of
// 1754, the last Montesquieu saw, with its supplement, and keeps its spelling; the closest to the author's final text.
// The scans of this printing on Wikimedia Commons (Montesquieu - Lettres persanes I, 1873.djvu and II) were read where
// the text was in doubt (ERRATA).
//
// What is taken: Montesquieu's own matter and the letters: "Quelques réflexions sur les Lettres persanes" (1754), the
// "Introduction" (1721), and the hundred and sixty-one letters, each with the place and date that close it. Left out:
// the title pages, Lefèvre's "Préface", his "Notes et variantes" and his index, the tables, and every footnote with its
// call, Montesquieu's own among them (as the catalog leaves out footnotes).
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go (the reflections are set in italics,
// their titles in roman), and their "--" is the dash the print sets (—); French spacing is set on every paragraph and
// line as it is read (frenchSpacing in scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0
// before :, and a space on each side of a dash). A paragraph or line that reopens with « a quotation the one before
// leaves open (a letter a letter copies, a speech of several paragraphs) carries it on with the guillemet de suite
// instead (REOPENED). ERRATA, each read on the scan: the date of letter CLIX, which the transcription reads "1730,"
// for the print's "1720." (tome II, p. 156), and the full stop it leaves out after the date of letter V (tome I, p. 13);
// and the two lines of the heading over the story of Aphéridon and Astarté (letter LXVII), set as one block. The
// print's own slips stay ("très-mécontents l'un de l'autre," before the date of letter CXXIX, as tome II, p. 86, has
// it).
//
// Lines set apart, each on a line of its own as on the page: the place and date that close each letter, an inner
// letter's salutation ("Monsieur,", "Monseigneur,"), and the titles a letter sets over a story or a letter it copies
// ("HISTOIRE D'APHÉRIDON ET D'ASTARTÉ.", "LETTRE D'UN NOUVELLISTE AU MINISTRE.", "FRAGMENT D'UN ANCIEN MYTHOLOGISTE.",
// "LETTRE D'UN MÉDECIN DE PROVINCE A UN MÉDECIN DE PARIS.").
//
// Sections: "Quelques réflexions sur les Lettres persanes", "Introduction", then each letter by its number and its
// superscription, with the place it is sent to after a comma, as French cites the letters: "Lettre I. Usbek à son ami
// Rustan, à Ispahan", "Lettre XXVIII. Rica à ***". The print sets the superscriptions in capitals and their table in
// small letters; each label takes its names' capitals from that table (letterLabel, tableNames), the print's capital A
// that stands for À is "à", and the print's two slips in a writer's name ("USBAK", "RICCA") are cited as the letters
// name him elsewhere (LABEL_SLIPS). Two rows of asterisks in the second volume part the scenes of a letter (Zuléma's
// tale; the doctor's prescriptions): no passage runs across one, and the passage after it opens after a hard break
// (`breakBefore`), which no merge crosses (reviewable in scripts/lib/review.mjs).
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per letter, and per scene inside one, which groups with
// groupCut (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card
// at its clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a
// neighbour, and a letter's place and date, which grouping may leave as a passage of its own, join the passage before
// them (withDates) where the two fit on a card. Nothing of the work is left out: the module
// throws if anything would be, and each passage is read back against the text, character by character, which proves
// that nothing is lost, repeated or changed. The only characters a passage may add are the guillemets grouping sets
// where it cuts a quotation, with their narrow no-break space, recorded as its `opens` and `closes`.

import { decodeEntities } from "../../lib/html.mjs";
import { applyErrata, loadWithHtml, restoreLigatures } from "./jacques-le-fataliste.mjs";
import { carriedSections, groupSection, readWork } from "./madame-bovary.mjs";

const ID = "lettres-persanes";
const TITLE = "Lettres persanes";

/** The two volumes: the Gutenberg file and its HTML, and where the work runs in each. */
export const VOLUMES = [
  {
    id: ID,
    gutenberg: 30268,
    sha256: "933679719775ddef01362ea13e5c58c59652d540eed664ab3631036a7686c913",
    html: { url: "https://gutenberg.pglaf.org/cache/epub/30268/pg30268-images.html", name: "fr/gutenberg/pg30268-images.html", sha256: "5b7e6f414c92d3bc750e5f7c15d302d872aa5864f24628438356668f2b26b074" },
    start: "QUELQUES RÉFLEXIONS SUR LES LETTRES PERSANES.",
    end: "FIN DU TOME PREMIER.",
    notes: 13,
    ligatures: 103,
    breaks: 0,
    // [the transcription's text, the text read, how many times].
    errata: [
      // The title over the story of Aphéridon and Astarté, two lines of one heading (letter LXVII).
      ["\nHISTOIRE\n\nD'APHÉRIDON ET D'ASTARTÉ.\n", "\nHISTOIRE\nD'APHÉRIDON ET D'ASTARTÉ.\n", 1],
      // The full stop the transcription leaves out at the end of letter V's date (p. 13).
      ["le 28 de la lune de Rebiab 1, 1711\n", "le 28 de la lune de Rebiab 1, 1711.\n", 1],
    ],
  },
  {
    id: ID,
    gutenberg: 33856,
    sha256: "6ded2ca0e2a5e430dac2caabdeb75b5c5ec38dc10a57396fdd1772b05d276679",
    html: { url: "https://gutenberg.pglaf.org/cache/epub/33856/pg33856-images.html", name: "fr/gutenberg/pg33856-images.html", sha256: "a984ef0afb8c3d6877b89bd5db9cb0d98c7eeafae5c67fac6834977ce931fe93" },
    start: "LETTRE LXXXIX.",
    end: "FIN DU TOME SECOND.",
    notes: 6,
    ligatures: 44,
    breaks: 2,
    errata: [
      // The date of letter CLIX, which the transcription misreads (p. 156).
      ["le 8 de la lune de Rebiab 1, 1730,", "le 8 de la lune de Rebiab 1, 1720.", 1],
    ],
  },
];
/** The pieces before the letters, Montesquieu's own: their headings as printed, and their labels. */
const FRONT = [
  { lines: ["QUELQUES RÉFLEXIONS SUR LES LETTRES PERSANES.", "(1754)"], label: "Quelques réflexions sur les Lettres persanes" },
  { lines: ["INTRODUCTION.", "(1721)"], label: "Introduction" },
];
/** The title the print sets over the first letter. */
const LETTERS_TITLE = "LETTRES PERSANES";
/** How many letters there are. */
const LETTERS = 161;
/**
 * How many paragraphs and lines reopen with « a quotation the one before leaves open (a letter a letter quotes, a
 * speech of several paragraphs), each carried on with the guillemet de suite instead.
 */
const REOPENED = 36;
/** What the text ends before: a line set after it, so that the last heading has an end to look for. */
const END = "\u0000END";
/** A row of asterisks, the print's scene break, as the transcription sets it. */
const ASTERISKS = /^[ \t]*\*(?:[ \t]+\*){4}[ \t]*$/gm;
/** Lefèvre's notes and Montesquieu's own footnotes, set as "[Note 12: …]" after the paragraph that calls them. */
const NOTE = /^[ \t]*\[Note (\w+): [^\]]*\]$/gm;

/** The words of the superscriptions that are names, as the print's table of letters spells them with a capital. */
const NAME = /^\p{Lu}/u;

/**
 * The letters' superscriptions as section labels, in the case French titles take: the print sets them in capitals,
 * and its table of letters gives each in small letters, the names with their capitals, which are taken from it
 * (`names`, the words of the table's superscriptions that open with a capital); the print's capital A, which stands
 * for À, is "à". The place the letter is sent to, a line of its own under the superscription ("A Ispahan."), follows
 * it after a comma.
 */
export function letterLabel(number, lines, names) {
  const words = (text) => text.replace(/\.$/, "").trim();
  // The place the letter is sent to: a last line of its own that opens with A, À, Au or Aux, in small letters, or a
  // place left blank ("A ***.") under a superscription that ends with its full stop.
  const last = lines.at(-1);
  const sent = lines.length > 1 && /^(?:A|À|Au|Aux) /.test(last) && (/\p{Ll}/u.test(last) || (last === "A ***." && /\.$/.test(lines.at(-2))));
  const sup = sent ? lines.slice(0, -1) : lines;
  const [slip, name] = LABEL_SLIPS[number] ?? ["", ""];
  const cased = words(sup.join(" ").replace(slip, name)).replace(/,$/, "").toLowerCase().replace(/[\p{L}'-]+/gu, (word) => names.get(word) ?? (word === "a" ? "à" : word));
  const head = cased[0].toUpperCase() + cased.slice(1);
  const to = sent ? `, ${words(last).replace(/^(?:A|À) /, "à ").replace(/^Au /, "au ").replace(/^Aux /, "aux ")}` : "";
  return `Lettre ${number}. ${head}${to}`;
}

/** The print's slips in two superscriptions, which the labels cite as the letters' writers are named. */
const LABEL_SLIPS = { XVI: ["USBAK", "USBEK"], XXIX: ["RICCA", "RICA"] };

/** The names of the table of letters in the HTML (see letterLabel): their small-letter forms → as spelled. */
export function tableNames(htmls) {
  const names = new Map();
  for (const html of htmls) {
    for (const [, entry] of html.matchAll(/<b>LETTRE [CLXVI]+\.<\/b><\/a>\s*([^<(]*)/g)) {
      const sup = decodeEntities(entry).split(/\.\s/)[0];
      for (const word of sup.match(/[\p{L}'-]+/gu) ?? []) {
        if (NAME.test(word) && !/^(?:Le|La|Les|À|Juif)$/.test(word)) names.set(word.toLowerCase(), word);
      }
    }
  }
  // Nathanael Lévi, whom the table names with a diaeresis (Nathanaël).
  names.set("nathanael", "Nathanael");
  return names;
}

/** One volume's text, its notes gone, œ restored and its errata applied. */
function volumeText({ text, html }, volume) {
  const start = text.indexOf(`\n${volume.start}\n`);
  const end = text.indexOf(`\n${volume.end}\n`, start);
  if (start < 0 || end < 0) throw new Error(`${ID}: the start or end of Gutenberg #${volume.gutenberg} is not found`);
  let body = text.slice(start, end);
  const labels = new Set();
  body = body.replace(NOTE, (whole, label) => {
    labels.add(label);
    return "";
  });
  if (labels.size !== volume.notes) throw new Error(`${ID}: ${labels.size} notes in Gutenberg #${volume.gutenberg}, not ${volume.notes}`);
  body = body.replace(/\[(\w+)\]/g, (call, label) => {
    if (!labels.has(label)) throw new Error(`${ID}: a call ${call} with no note`);
    return "";
  });
  return restoreLigatures(applyErrata(body, volume.errata, ID), html, { id: ID, expected: volume.ligatures });
}

/**
 * The work's sections [{ label, paragraphs }] in reading order: Montesquieu's reflections and introduction, then the
 * letters, each under its superscription.
 */
export function sectionsOf(sources) {
  const names = tableNames(sources.map(({ html }) => html));
  const sections = [];
  let number = 0;
  for (const [v, volume] of VOLUMES.entries()) {
    let body = volumeText(sources[v], volume);
    const rows = body.match(ASTERISKS)?.length ?? 0;
    if (rows !== volume.breaks) throw new Error(`${ID}: ${rows} rows of asterisks in Gutenberg #${volume.gutenberg}, not ${volume.breaks}`);
    // A row of asterisks becomes a blank line, which readWork reads as the wider space of a scene break; no other
    // wider space parts two paragraphs (the transcription sets two blank lines under each heading).
    body = body.replace(/\n(?:[ \t]*\n){2,}/g, "\n\n").replace(ASTERISKS, "");
    // Each letter's heading: its number, its superscription and the place it is sent to, before its first paragraph.
    const headings = v === 0 ? [...FRONT] : [];
    const lines = body.split("\n");
    for (const [i, line] of lines.entries()) {
      const m = /^LETTRE ([CLXVI]+)\.?$/.exec(line);
      if (!m) continue;
      number++;
      const head = [];
      for (let k = i + 2; lines[k] !== undefined && lines[k].trim() && !/\p{Ll}.{40}/u.test(lines[k]); k += 2) {
        if (lines[k + 1]?.trim()) break;
        head.push(lines[k].trim());
      }
      if (!head.length) throw new Error(`${ID}: letter ${m[1]} has no superscription`);
      const before = number === 1 ? [LETTERS_TITLE] : [];
      headings.push({ lines: [...before, line, ...head], label: letterLabel(m[1], head, names) });
    }
    // The lines set apart: each letter's place and date, an inner letter's salutation, and the titles the print sets
    // over a story or a letter a letter holds.
    const setApart = new Map();
    for (const block of body.trimEnd().split(/\n\s*\n/)) {
      const first = block.split("\n")[0];
      if (block.includes("\n") || !/^\s/.test(first)) continue;
      if (/\b17[12]\d\.?$/.test(first) || /^\s+«\p{Lu}[\p{Ll} ]+,$/u.test(first)) setApart.set(first.trim(), "lines");
    }
    for (const title of ["HISTOIRE", "LETTRE D'UN NOUVELLISTE AU MINISTRE.", "FRAGMENT D'UN ANCIEN MYTHOLOGISTE.", "LETTRE D'UN MÉDECIN DE PROVINCE A UN MÉDECIN DE PARIS."]) {
      if (body.includes(`\n${title}\n`)) setApart.set(title, "lines");
    }
    sections.push(...readWork(`${body}\n\n\n${END}\n`, { id: ID, volume: `Gutenberg #${volume.gutenberg}`, headings, end: [END], setApart, breaks: volume.breaks }));
  }
  if (number !== LETTERS) throw new Error(`${ID}: ${number} letters, not ${LETTERS}`);
  return sections;
}

/** A letter's place and date, alone on its line (a single line set apart that ends with a year). */
const DATE_LINE = /^[^\n]{3,80}\b17[12]\d\.?$/;
/** The longest passage groupProse keeps (its hardMax, scaled for French). */
const CARD = 683;

/**
 * A section's units with each place and date that grouping left as a passage of its own joined to the passage before
 * it, on a line of its own, as the letter closes with it, where the two fit on a card: the unit keeps the line break
 * the text has there, so the passage reads as the section would as one passage.
 */
function withDates(units) {
  const out = [];
  for (const unit of units) {
    const previous = out.at(-1);
    if (previous && DATE_LINE.test(unit.text) && !unit.breakBefore && unit.joinBefore === "\n" && !unit.opens && !previous.closes && previous.text.length + 1 + unit.text.length <= CARD) {
      previous.text += `\n${unit.text}`;
      continue;
    }
    out.push({ ...unit });
  }
  return out;
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Persian Letters",
  language: "fr",
  author: "Montesquieu",
  category: "novels",
  yearLabel: "1721",
  description: "Deux Persans, Usbek et Rica, voyagent jusqu'à Paris et décrivent dans leurs lettres les mœurs, la religion et le gouvernement des Français, tandis que le sérail laissé à Ispahan se révolte en l'absence d'Usbek.",
  books: [
    {
      title: TITLE,
      load: async (helpers) => {
        const sources = [];
        for (const volume of VOLUMES) sources.push(await loadWithHtml(helpers, volume));
        return sources;
      },
      units: (sources, helpers) => {
        const sections = sectionsOf(sources);
        const units = carriedSections(sections, { id: ID, reopened: REOPENED }).flatMap(({ label, paragraphs }) => withDates(groupSection(paragraphs, helpers, { id: ID, section: label })));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
