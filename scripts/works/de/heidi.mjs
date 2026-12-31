// Heidi, Johanna Spyri (1827–1901): the story in its two parts, as two books, each in the printing it is taken from:
// "Heidi's Lehr- und Wanderjahre" (Gotha: Perthes, 1880) and "Heidi kann brauchen, was es gelernt hat" (Gotha: Perthes,
// 1881). Its year gives both, as faust.mjs gives its two parts': "1880 / 1881". The work credits both sources
// (`credit`, without a link, since it names two).
//
// ── The first book: Heidis Lehr- und Wanderjahre ──
//
// The first part of Heidi, "Heidi's Lehr- und Wanderjahre. Eine Geschichte für Kinder und auch für Solche, welche die
// Kinder lieb haben", Gotha: Friedrich Andreas Perthes, 1880, the first edition, the third volume of the "Kleine
// Geschichten" (its signature line), in fourteen chapters.
//
// Source: the Deutsches Textarchiv's TEI file spyri_heidi_1880 (copy: SBB-PK, 53 MA 501813 R), read from its
// core-corpus Belletristik ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins by SHA-256, the file pinned
// besides (TEI_SHA256). The DTA read it by OCR and had native speakers correct it against the print under its
// transcription rules; its XML is CC BY-SA 4.0, credited (`credit`). Edition: the first printing, Spyri's text; the
// German Gutenberg texts (7500, 7511) come from Projekt Gutenberg-DE, in the 1996 spelling and with words changed
// ("Maienfeld" for "Mayenfeld"), and are not used.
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
// a fragment too short for a passage to a neighbour, and reads every passage back against the text, so that nothing is
// left out).

//
// ── The second book: Heidi kann brauchen, was es gelernt hat ──
//
// "Heidi kann brauchen, was es gelernt hat. Eine Geschichte für Kinder und auch für Solche, welche die Kinder lieb
// haben", Gotha: Friedrich Andreas Perthes, 1881, in nine chapters.
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed text "Heidi kann brauchen, was es gelernt
// hat" (textgrid:vqmz.0, in the edition textgrid:vqn0.0), fetched once from TextGrid's public tgcrud endpoint and pinned
// by SHA-256 (scripts/works/de/_textgrid.mjs). Its header names the printing it was keyed from: Johanna Spyri, Heidi
// kann brauchen, was es gelernt hat, Zürich: Diogenes, 1978, an edition of the author's text published before 2002,
// which the German works may take (editionCheck): its right as an edition has run out at home, and the US does not
// protect editing that is not original. Its markup is CC BY 3.0 DE, credited (`credit`); the text itself is in the
// public domain.
//
// Edition: no transcription of an old printing exists (Gutenberg's #7512 comes from Projekt Gutenberg-DE, in the 1996
// spelling and with words changed, and is not used), and the old printings are set in Fraktur, which the corpus does
// not read by OCR. The Diogenes edition gives Spyri's text in the spelling of its day ("Tür", "tun", "Tal", "gibt",
// "Sizilien", "miteinander", "Alm-Öhi" for the print's "Almöhi"). It was measured against the second printing
// (Perthes, 1883, "Zweite Auflage"; archive.org heidikannbrauche00spyr, the National Library of Scotland's copy; no scan
// of the first printing of 1881 is open): thirty pages read word by word and mark by mark (pp. 13, 21, 28, 34,
// 35, 38, 49, 57, 59, 60, 66–70, 79–82, 84, 85, 90, 99, 109, 116, 120, 124, 130, 151, 170; about 6,000 words), the
// spelling folded away. Besides the spelling, the edition leaves out the comma the print sets before a dash ("ganz
// fest, — so"), which stays as the edition has it, and the quotation marks around the verses Heidi reads aloud and
// around Klara's letter, which are set back (VERSE_QUOTES, LETTER). Besides those, the keyed text departs from the
// print eleven times on those pages, about two in 1,000, the corpus's bar: four words ("denn Heidi" for "denn das
// Heidi", "er" for "es", "das alles" twice for "da alles") and seven marks (an apostrophe left out four times, "Wart’",
// "welch’"; a comma; an exclamation mark for a full stop; the quotation marks of a hymn's title inside a speech). Each
// is put right (ERRATA_2), and the places where the same slips could recur were looked up on the scan: every other "das
// alles" and every "Heidi" without its article in the narration ("sollte Heidi das Mittagsmahl", "Dann warf Heidi
// seine Blätter", "von Heidi hörte") read as the print has them. The edition puts right two slips of the print (Heidi's
// "rief er aus", "wenn nan ihn herausnimmt") and supplies a quotation mark the print leaves out (Peter's baker,
// „…Und wer kriegt morgen"); those stay as the edition has them.
//
// Cleaning: Directmedia's additions go (the "Erstdruck" line, its page numbers and milestones). The edition's marks are
// set as the print sets them (printedMarks): its »…« and ›…‹ as the print's „…“ and ‚…‘, which the first book uses
// too, its spaced en dash as the print's long dash, and its straight apostrophe as the curved one.
//
// Left out: the title page and the table of contents, which the keyed text does not have.
//
// Sections: the nine chapters, labelled as the print heads them ("Kapitel I, Reisezurüstungen"; the keyed text gives
// the titles alone, and the print's table of contents and headings give the numbers). No scene breaks: the print sets
// a rule only under each heading. The hymns and the alphabet's rhymes Heidi reads are verse, each line on a line of its
// own and each stanza apart; Klara's letter has its salutation, its close and its signature on lines of their own.
//
// Passages: grouped as the first book's are (storyUnits).

import { dtaTei, sections } from "./_dta.mjs";
import { editionCheck, textgridData, textgridDocument } from "./_textgrid.mjs";
import { BREAK, curlyApostrophes, errataFor, headingLabel, scenesOf } from "./die-elixiere-des-teufels.mjs";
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

// ── The second book ──────────────────────────────────────────────────────────────────────────────────────────────

/** The keyed text in the TextGrid Repository, the SHA-256 of its TEI as served, and the edition it belongs to. */
export const TEXTGRID = { uri: "textgrid:vqmz.0", sha256: "a38642c0428e50441f155a6893a04e07e9ad969707522ca17958f7de02779231", edition: "textgrid:vqn0.0" };
/** The printing Directmedia keyed the second book from, as the header names it, and its year. */
export const DIOGENES = { title: "Johanna Spyri: Heidi kann brauchen, was es gelernt hat, Zürich: Diogenes, 1978.", year: 1978 };
/** The nine chapters' titles, as the keyed text and the print's table of contents give them, in order. */
export const CHAPTERS_2 = [
  "Reisezurüstungen",
  "Ein Gast auf der Alm",
  "Eine Vergeltung",
  "Der Winter im Dörfli",
  "Der Winter dauert noch fort",
  "Die fernen Freunde regen sich",
  "Wie es auf der Alp weiter geht",
  "Es geschieht, was keiner erwartet hat",
  "Es wird Abschied genommen, aber auf Wiedersehen",
];

/**
 * Errata, [as keyed, as the print of 1883 has it], each read on its page images (page numbers are the print's): the
 * keyed text's words and marks that depart from the print (see the header). The edition's marks are still its own
 * here (»…«, ›…‹, –, '); printedMarks sets them as the print's after.
 */
export const ERRATA_2 = [
  ["denn Heidi wußte nun recht gut", "denn das Heidi wußte nun recht gut"], // p. 13
  ["nun müsse er zurückkehren", "nun müsse es zurückkehren"], // p. 38
  ["»Nein, nein Kind«", "»Nein, nein, Kind«"], // p. 57
  ["welch eine Wirkung", "welch' eine Wirkung"], // p. 66
  ["»Wart, ich will dir jetzt", "»Wart', ich will dir jetzt"], // p. 66
  ["»wart nur, ich will ihn", "»wart' nur, ich will ihn"], // p. 70
  ["»Wart!« schrie jetzt", "»Wart'«, schrie jetzt"], // p. 70
  ["heißt: Gott will's machen.«", "heißt: ›Gott will's machen.‹«"], // p. 85
  ["Wenn auch das alles im gewohnten", "Wenn auch da alles im gewohnten"], // p. 109
  ["bleiben den ganzen Tag dort oben!«", "bleiben den ganzen Tag dort oben.«"], // p. 116
  ["wie das alles zuging", "wie da alles zuging"], // p. 170
];

/**
 * The verses Heidi reads aloud, which the print quotes and the edition sets without the marks: [the first line of the
 * first stanza, [the last line of the last stanza as keyed, as printed]] (pp. 34, 60, 66–70, 85). The first line opens
 * with the print's „ (keyed », as printedMarks reads it).
 */
export const VERSE_QUOTES = [
  ["Ihn, ihn laß tun und walten,", ["Bisher getragen hast.", "Bisher getragen hast.«"]],
  ["Wird mein Auge dunkler, trüber,", ["Wie man nach der Heimat reist –", "Wie man nach der Heimat reist«, –"]],
  ["Geht heut' das A B C noch nicht,", ["Kommst morgen du vors Schulgericht.", "Kommst morgen du vors Schulgericht.«"]],
  ["D E F G muß fließend sein,", ["Kommt etwas nach, das tut dir weh.", "Kommt etwas nach, das tut dir weh.«"]],
  ["Wer noch das U in V verdreht,", ["Kommt dahin, wo er nicht gern geht –", "Kommt dahin, wo er nicht gern geht«, –"]],
  ["Ist dir das W noch nicht bekannt,", ["Schau nach dem Rütlein an der Wand.", "Schau nach dem Rütlein an der Wand.«"]],
  ["Willst du noch das X vergessen", ["Kriegst du heute nix zu essen.", "Kriegst du heute nix zu essen.«"]],
  ["Machst du noch Halt beim Y,", ["Kommst du mit Hohn und Spott davon.", "Kommst du mit Hohn und Spott davon.«"]],
  ["Wer zweifelnd noch beim Z bleibt stehn,", ["Muß zu den Hottentotten gehn!", "Muß zu den Hottentotten gehn!«"]],
  ["Gott will's machen,", ["Denk, wie du so sicher bist!", "Denk, wie du so sicher bist!«"]],
];

/**
 * Klara's letter (pp. 80–82), which the print quotes, opening each paragraph with „ and closing after the signature,
 * its salutation, close and signature on lines of their own; the edition sets it without the marks and its last two
 * paragraphs and close as one stanza: the salutation, the stanza's first line, and the signature, as keyed. The last
 * paragraph, the close and the signature are read as the lines of one block, each on a line of its own, so that the
 * quotation the paragraph opens again closes after the signature, inside the block, as the print closes it.
 */
export const LETTER = { salutation: "Liebes Heidi!", closing: "Ich kann es fast nicht erwarten, bis ich zu Dir kommen kann.", signature: "Klara." };

/**
 * The edition's marks as the print sets them, counting each change: »…« and ›…‹ as „…“ and ‚…‘, the spaced en dash
 * as the print's long dash, the straight apostrophe as the curved one.
 */
export function printedMarks(text, counts) {
  const count = (key, out) => () => ((counts[key] = (counts[key] ?? 0) + 1), out);
  return text
    .replace(/»/g, count("quotes", "„"))
    .replace(/«/g, count("quotes", "“"))
    .replace(/›/g, count("singles", "‚"))
    .replace(/‹/g, count("singles", "‘"))
    .replace(/–/g, count("dashes", "—"))
    .replace(/'/g, count("apostrophes", "’"));
}
/** The changes printedMarks makes, by kind, as often as it makes each (see the header). */
const MARKS_EXPECTED = { quotes: 1025, singles: 16, dashes: 46, apostrophes: 120 };

/**
 * The second book as sections [{ label, scenes }]: the nine chapters, each labelled with the print's number and its
 * title ("Kapitel I, Reisezurüstungen"), each one scene of paragraphs, lines and stanzas.
 */
export function readPart2(xml) {
  const doc = textgridDocument(xml);
  const { edition } = doc;
  if (edition.title !== DIOGENES.title || edition.year !== DIOGENES.year || !editionCheck(edition).passes) throw new Error(`${ID}: the keyed text's printing is "${edition.title}"`);
  const errata = errataFor(ERRATA_2, `${ID}: book 2`);
  const counts = {};
  const read = (text) => printedMarks(errata.apply(text), counts);
  const verses = VERSE_QUOTES.map(() => [0, 0]);
  const letter = { salutation: 0, closing: 0, signature: 0 };
  const runs = sections(doc.body);
  if (runs.map((run) => run.path.join(" / ")).join("|") !== CHAPTERS_2.join("|")) throw new Error(`${ID}: the chapters are ${runs.map((run) => run.path.join(" / ")).join(", ")}`);
  const out = runs.map((run, c) => {
    const blocks = [];
    let inLetter = false;
    for (const block of run.blocks) {
      if (block.within?.length) throw new Error(`${ID}: a block within ${block.within} in ${run.path[0]}`);
      if (block.kind === "lg") {
        if (block.lines[0] === LETTER.closing) {
          // The letter's last two paragraphs and its close.
          if (!inLetter || block.lines.length !== 3) throw new Error(`${ID}: the letter's close`);
          letter.closing += 1;
          // The last paragraph, the close and the signature (below) as lines of one block, so that the quotation the
          // last paragraph opens again closes after the signature, as the print closes it.
          blocks.push({ text: read(`»${block.lines[0]}`) }, { lines: [read(`»${block.lines[1]}`), read(block.lines[2])] });
          continue;
        }
        const lines = [...block.lines];
        VERSE_QUOTES.forEach(([first, [last, printed]], i) => {
          if (lines[0] === first) {
            lines[0] = `»${lines[0]}`;
            verses[i][0] += 1;
          }
          if (lines.at(-1) === last) {
            lines[lines.length - 1] = printed;
            verses[i][1] += 1;
          }
        });
        blocks.push({ lines: lines.map(read) });
        continue;
      }
      if (block.kind !== "p") throw new Error(`${ID}: a ${block.kind} block in ${run.path[0]}`);
      if (block.text === LETTER.salutation) {
        inLetter = true;
        letter.salutation += 1;
        blocks.push({ text: read(`»${block.text}`), line: true });
      } else if (block.text === LETTER.signature) {
        if (!inLetter) throw new Error(`${ID}: the signature outside the letter`);
        inLetter = false;
        letter.signature += 1;
        blocks.at(-1).lines.push(read(`${block.text}«`));
      } else blocks.push({ text: read(inLetter ? `»${block.text}` : block.text) });
    }
    const scenes = scenesOf(blocks, (b) => b, `${ID}: ${run.path[0]}`);
    return { label: `Kapitel ${NUMBERS[c]}, ${run.path[0]}`, scenes };
  });
  errata.check();
  verses.forEach(([opened, closed], i) => {
    if (opened !== 1 || closed !== 1) throw new Error(`${ID}: the verses "${VERSE_QUOTES[i][0]}" opened ${opened} and closed ${closed} times`);
  });
  for (const [key, n] of Object.entries(letter)) if (n !== 1) throw new Error(`${ID}: the letter's ${key} found ${n} times`);
  for (const key of new Set([...Object.keys(counts), ...Object.keys(MARKS_EXPECTED)])) {
    if ((counts[key] ?? 0) !== MARKS_EXPECTED[key]) throw new Error(`${ID}: printedMarks "${key}" made ${counts[key] ?? 0} times, not ${MARKS_EXPECTED[key]}`);
  }
  return out;
}

export default {
  id: ID,
  title: "Heidi",
  englishTitle: "Heidi",
  language: "de",
  author: "Johanna Spyri",
  category: "fairy-tales-kids",
  yearLabel: "1880 / 1881",
  description: "Die verwaiste Heidi wächst beim grimmigen Alm-Oehi in den Bündner Bergen auf, wird als Gespielin der gelähmten Klara nach Frankfurt geholt, kehrt krank vor Heimweh auf die Alm zurück und lehrt im zweiten Teil die Freundin, die sie dort besucht, wieder gehen.",
  // Two sources, the first book's and the second's: named both, linked to neither.
  credit: { text: "Deutsches Textarchiv · TextGrid Repository" },
  books: [
    {
      title: "Heidis Lehr- und Wanderjahre",
      load: () => dtaTei("kernBelletristik", DTA_DIR),
      units: (xml, helpers) => readStory(xml).flatMap(({ label, scenes }) => storyUnits(scenes, helpers, { section: label, what: ID })),
    },
    {
      title: "Heidi kann brauchen, was es gelernt hat",
      load: () => textgridData(TEXTGRID.uri, { sha256: TEXTGRID.sha256 }),
      units: (xml, helpers) => readPart2(xml).flatMap(({ label, scenes }) => storyUnits(scenes, helpers, { section: label, what: ID })),
    },
  ],
};
