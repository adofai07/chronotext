// Das Nibelungenlied (about 1200), in its Middle High German text: "Der Nibelunge liet. Vollständig mit Benutzung aller
// Handschriften herausgegeben von Karl Simrock", second, improved edition, Stuttgart: J. G. Cotta'sche Buchhandlung
// Nachfolger, 1892 (the original text only; Simrock's translation into modern German and his notes are a book of their
// own).
//
// Source: Project Gutenberg #48888 (released 5 May 2015, updated 24 October 2024), produced by Inka Knirsch, La Monte
// H.P. Yarroll, Reiner Ruf and the Online Distributed Proofreading Team, read from the file the build's fetchText
// caches as .cache/gutenberg/48888.txt (from the mirror gutenberg.pglaf.org) and pinned by its SHA-256 (SHA256;
// gutenbergText in scripts/lib/sources/gutenberg.mjs). Edition: the poem is given in the language it was written in,
// and Simrock's is the only edition of it with a clean, proofread transcription: Lachmann's, Bartsch's and Zarncke's
// exist only as scans, and the Bibliotheca Augustana's text rests on modern transcriptions of the manuscripts. Simrock
// (1802–1876) built his text on manuscript A and took in the strophes and lines that B and C add, so it is fuller than
// any one manuscript; it ends with C's line ("daß ist der Nibelunge liet"). The transcription keeps the print's
// spelling and punctuation and its metrical accents ("Kríemhildè", "schœnè"), and mends nine misprints, which it lists
// ("nnd", "uud", "ors", "in" for "ich", two headings' "Âventure"): those corrections are taken, as errata are.
//
// Cleaning: the strophes' numbers in the print's margin go ("1", "A.1", "C.", "II.137": the strophe's number in the
// whole, the manuscript it comes from, and the number of Lachmann's song it opens), and so do the sigla Simrock sets in
// the text where lines come from one manuscript ("B. C." before and after the lines B and C add, "A." before and after
// A's, "(b)", "(A. … A)"; SIGLA), each found where the module says. The words Simrock sets in parentheses stay, as he
// prints them. The caesura the print marks with a wider space inside each long line (three spaces in the transcription,
// seven times two or four) is a space. The transcription's tildes around letter-spaced words go, and its "--" is the
// print's dash (—). Speeches open with ‚ and close with ‘, and the print opens each strophe of a speech that runs over
// several with ‚ again: those marks stay as printed.
//
// Left out: the title page, the transcription's notes and table of contents, and what follows the last strophe: the
// editor's note on manuscript b and the six strophes b has in place of the last five (a variant).
//
// Sections: the thirty-nine Âventiuren, as the print heads them ("Âventiure von den Nibelungen", "Âventiure wie Sîvrit
// erslagen wart" …). Each strophe's four long lines are each a line of their own, and a blank line parts two strophes.
//
// Passages: a strophe each (strophePassages), but where a strophe ends no sentence (on a comma, a colon or a word),
// which goes on with the next strophe or strophes, as far as a card holds. A passage that ends inside a speech closes
// it (‘), and one that goes on with a speech its first strophe does not reopen opens it (‚), as groupProse does where
// it cuts a quotation; those marks are the unit's `closes` and `opens`. Units after the first carry `joinBefore`
// "\n\n", the blank line between two strophes.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { scaled } from "../../lib/languages.mjs";
import { applyErrata, blocksOf } from "./der-golem.mjs";

const ID = "das-nibelungenlied";
const TITLE = "Das Nibelungenlied";
const BOOK = "Der Nibelunge liet";
export const GUTENBERG = 48888;
export const SHA256 = "2c64309caebc1b86d9c9b1d068cc10a52e344de020af0815cae7aafdf4787e86";

/** The Âventiuren's titles, as the print sets them under "Âventiure" (without the full stop). */
export const TITLES = [
  "von den Nibelungen",
  "von Sîvride",
  "wie Sîvrit ze Wormße kom",
  "wie Sîvrit mit den Sahsen streit",
  "wie Sîvrit Kriemhilt êrste gesach",
  "wie Gunther gên Isenlande nâch Prünhilt vuor",
  "wie Gunther Prünhilde gewan",
  "wie Sîvrit nâch den Nibelungen vuor",
  "wie Sîvrit ze Wormeß gesant wart",
  "wie Prünhilt ze Wormeß enphangen wart",
  "wie Sîvrit ze lande mit sînem wîbe kom",
  "wie Gunther Sîvriden zuo der hôhzît bat",
  "wie si ze der hôhzît vuoren",
  "wie die küneginne ein ander schulten",
  "wie Sîvrit verrâten wart",
  "wie Sîvrit erslagen wart",
  "wie Sîvrit beklaget und begraben wart",
  "wie Sigmunt wider ze lande vuor",
  "wie der Nibelunge hort ze Wormeß kam",
  "wie künic Etzel ze Burgunden nâch Kriemhilde sande",
  "wie Kriemhilt gein den Hiunen vuor",
  "wie si zen Hiunen wart enphangen",
  "wie Kriemhilt ir leit gedâht ze rechen",
  "wie Werbel unde Swemel die botschaft wurben",
  "wie die künege zuo den Hiunen vuoren",
  "wie Dankwart Gelphrâten sluoc",
  "wie si ze Bechelâren kômen",
  "wie Kriemhilt Hagene enphie",
  "wie Hagene und Volkêr vor Kriemhilde sal sâßen",
  "wie si der schiltwaht phlâgen",
  "wie die hêrren ze kirchen giengen",
  "wie Blœdel mit Dancwart an der herberge streit",
  "wie Dancwart diu mære ze hove sînen hêrren brâhte",
  "wie si die tôten abe wurfen",
  "wie Îrinc erslagen wart",
  "wie diu künegin den sal vereiten ließ",
  "wie der marcgrâve Rüedegêr erslagen wart",
  "wie hêrn Dietrîches man alle erslagen wurden",
  "wie Gunther unde Hagene unde Kriemhilt wurden erslagen",
];
export const LABELS = TITLES.map((title) => `Âventiure ${title}`);

/** A strophe's number in the print's margin, after the line and a wider space: "13", "A.1", "C.", "b.", "II.137", "XVa.N". */
const MARGIN = /\s{3,}(?:(?:[IVX]+[abc]?\.)?(?:[ABC]\.)?\d+|[ABCb]\.)$/;

/**
 * The sigla Simrock sets in the text, [as transcribed, as read, how many times (1 if not given)], taken out before the
 * text is read (see the header).
 */
export const SIGLA = [
  ["B. C. In ir hôhen êren", "In ir hôhen êren"],
  ["stárc schœn und wíldè, B. C.", "stárc schœn und wíldè,"],
  ["der recken (b)   durch", "der recken   durch"],
  ["A. (si sprach): ‚nein,", "(si sprach): ‚nein,"],
  ["mit ir vil wîßen hant. A.", "mit ir vil wîßen hant."],
  ["A. Gotlint diu rîche", "Gotlint diu rîche"],
  ["wie gerne si si sach! A.", "wie gerne si si sach!"],
  ["A. man seite eß dem künege", "man seite eß dem künege"],
  ["harte swære tragen: A.", "harte swære tragen:"],
  ["A.swie eß dô möhte sîn.", "swie eß dô möhte sîn."],
  ["A.wider in ir lant.", "wider in ir lant."],
  ["A. Uote diu vil rîche", "Uote diu vil rîche"],
  ["als in daß wol gezam. A.", "als in daß wol gezam."],
  ["nahtselde   C. der vrouwen", "nahtselde   der vrouwen"],
  ["die sis nie gebat. C.", "die sis nie gebat."],
  ["A. die site si lêrte Herrât", "die site si lêrte Herrât"],
  ["daß was vil wol getân. A.", "daß was vil wol getân."],
  ["A. dô sagte man diu mære", "dô sagte man diu mære"],
  ["nie vürsten spileman. A.", "nie vürsten spileman."],
  ["(A. wie ir kumet über sant.", "wie ir kumet über sant."],
  ["durch sîne marke A).", "durch sîne marke."],
  ["C. wan kristen unde heiden", "wan kristen unde heiden"],
];

/**
 * The poem as sections [{ label, strophes }], each strophe its four lines, cleaned (see the header): from the first
 * "Âventiure" to the row of stars before the editor's note on manuscript b.
 */
export function readNibelungen(text) {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const first = lines.indexOf("Âventiure");
  const last = lines.findIndex((line) => line.trim().startsWith("Statt der letzten fünf Strophen hat b"));
  if (first < 0 || last < first) throw new Error(`${ID}: the poem's bounds not found`);
  const body = applyErrata(lines.slice(first, last).join("\n"), SIGLA, ID).split("\n");
  const blocks = blocksOf(body);
  const sections = [];
  let margins = 0;
  for (let b = 0; b < blocks.length; b++) {
    const block = blocks[b];
    const trimmed = block.lines.map((line) => line.trim());
    if (trimmed.join("\n") === "Âventiure") {
      const title = blocks[b + 1]?.lines.map((line) => line.trim()).join(" ") ?? "";
      const k = sections.length;
      if (title !== `${TITLES[k]}.`) throw new Error(`${ID}: Âventiure ${k + 1} is headed "${title}", not "${TITLES[k]}."`);
      sections.push({ label: LABELS[k], strophes: [] });
      b += 1;
      continue;
    }
    if (/^\*(?:\s+\*){4}$/.test(trimmed.join(" ")) && b === blocks.length - 1) continue;
    if (!sections.length) throw new Error(`${ID}: text before the first Âventiure: "${trimmed[0]}"`);
    if (block.lines.length !== 4 || !block.lines.every((line) => /^ {2,3}\S/.test(line))) throw new Error(`${ID}: line ${block.at + first}: not a strophe of four lines: "${trimmed[0]}"`);
    const strophe = block.lines.map((line) => {
      const bare = line.replace(MARGIN, () => (margins++, ""));
      if (/(?<![\p{L}])[A-Da-d]\.(?!\p{L})|\d/u.test(bare)) throw new Error(`${ID}: a siglum or figure left in "${bare.trim()}"`);
      return bare.trim().replace(/\s{2,}/g, " ").replaceAll("~", "").replaceAll("--", "—");
    });
    sections.at(-1).strophes.push(strophe);
  }
  if (sections.length !== TITLES.length) throw new Error(`${ID}: ${sections.length} Âventiuren, not ${TITLES.length}`);
  const strophes = sections.reduce((n, s) => n + s.strophes.length, 0);
  // Each strophe carries its number in the margin (the strophes from B, C and b only a siglum), and the strophes
  // that open one of Lachmann's songs his number besides: one margin mark each.
  if (margins !== strophes) throw new Error(`${ID}: ${margins} margin marks for ${strophes} strophes`);
  return sections;
}

/** A strophe that ends a sentence: its last line ends on . ! ? or … and any closing marks. */
const ENDS = /[.!?…][‘’“”)]*$/;

/**
 * Where each strophe of a section stands in its speeches: `opensInside`, true where it starts inside a speech that its
 * first line does not reopen with ‚, and `endsInside`, true where it ends inside one. Each ‚ opens a speech or reopens
 * the one going on (the print repeats it at each strophe of a speech, and a few times at a line), and each ‘ closes
 * it. The print leaves a few speeches unclosed before the next opens, and closes a few it never opened (in seven
 * strophes); those marks stay as printed, and are read so.
 */
function speechStates(strophes) {
  let open = false;
  return strophes.map((lines) => {
    const text = lines.join("\n");
    const opensInside = open && !text.startsWith("‚");
    for (const mark of text.match(/[‚‘]/g) ?? []) open = mark === "‚";
    return { opensInside, endsInside: open };
  });
}

/**
 * A section's strophes as units { section, text, joinBefore?, opens?, closes? }: each strophe a passage, but one that
 * ends no sentence goes on with the strophes after it while the passage fits on a card (683 characters, groupProse's
 * hardMax in German), so that a passage ends where a sentence does; the speech marks a cut needs are added and recorded
 * (see the header). Throws if a passage would hold more than a card.
 */
export function strophePassages(section) {
  const hardMax = scaled(650, "de");
  const states = speechStates(section.strophes);
  const texts = section.strophes.map((lines) => lines.join("\n"));
  const runs = [];
  let run = [];
  texts.forEach((text, i) => {
    const length = run.reduce((n, k) => n + texts[k].length + 2, 0) + text.length;
    if (run.length && (ENDS.test(texts[run.at(-1)]) || length + 2 > hardMax)) {
      runs.push(run);
      run = [];
    }
    run.push(i);
  });
  if (run.length) runs.push(run);
  return runs.map((indexes, r) => {
    const [head, tail] = [states[indexes[0]], states[indexes.at(-1)]];
    const opens = head.opensInside ? "‚" : "";
    const closes = tail.endsInside ? "‘" : "";
    const text = opens + indexes.map((i) => texts[i]).join("\n\n") + closes;
    if (text.length > hardMax) throw new Error(`${ID}: a passage of ${text.length} characters in ${section.label}`);
    return { section: section.label, text, ...(r > 0 ? { joinBefore: "\n\n" } : {}), ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) };
  });
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Song of the Nibelungs (Nibelungenlied)",
  language: "de",
  author: "Anonym",
  category: "plays-epics",
  yearLabel: "c. 1200 / 1892",
  description:
    "Das mittelhochdeutsche Heldenepos, in Karl Simrocks Ausgabe: Sîvrit gewinnt in Worms Kriemhilt und hilft Gunther, Prünhilt zu bezwingen, wird nach dem Streit der Königinnen von Hagene erschlagen und von Kriemhilt Jahre später an Etzels Hof gerächt, wo die Burgunden alle untergehen.",
  joiner: "\n",
  books: [
    {
      title: BOOK,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text) => readNibelungen(text).flatMap(strophePassages),
    },
  ],
};
