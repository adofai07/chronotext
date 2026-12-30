// Chroniques, Jean Froissart: the first book (1307–1377), in the first redaction (manuscript B 1, corrected by the
// others of its family), as Siméon Luce edited it for the Société de l'histoire de France (Paris, Renouard, 1869–1888;
// tome VIII in two parts, the second the text).
//
// Source: Project Gutenberg #48855, #50356, #72385, #73443, #73632, #73768, #73967 and #74209, "Chroniques de J.
// Froissart" tomes I (second part) to VIII (second part), produced by the Online Distributed Proofreading Team from the
// BnF's page images on Gallica, the files fetchText caches as .cache/gutenberg/<id>.txt, each pinned by its SHA-256
// (gutenbergText in scripts/lib/sources/gutenberg.mjs). Edition: Luce's is the only proofread public-domain text of
// Froissart; his edition stops in 1385, in the second book, before the volumes Mirot edited in 1931–1975, which are
// protected, so the first book ships whole and the others do not. Froissart died around 1405, Luce in 1892.
//
// What is taken: the text of the first book, from the Prologue ("Afin que les grans merveilles et li biau fait
// d'armes…") to its last paragraph ("…de la quele je parlerai plus plainnement, quant j'en serai enfourmés plus
// veritablement."), tome after tome. Left out, as Luce's or the transcribers': tome I's first part (#44453, Luce's
// introduction), each tome's title pages, notices and "Sommaire" (Luce's summary of the chapters, before the text), the
// variants of the other redactions after the text, the addenda, errata and tables, the footnotes (the readings of the
// manuscripts) with their calls in the text ("[leurs][1]"), the transcribers' notes (and one in the text of tome VII,
// "[*] Ainsi dans l'original (n. d. t.)"), the line numbers in the margins and the page numbers, and Luce's own
// headings over the text ("CHRONIQUES DE J. FROISSART. LIVRE PREMIER."); his paragraph numbers (§ 1 to § 788) are the
// sections. The brackets Luce sets around what he restores from the other manuscripts go and the words stay ("[sa ville
// de] S. Salveur" → "sa ville de S. Salveur"), and so do the parentheses the transcription of tome II sets instead
// ("astro(no)miens"); the two parentheses of Froissart's own (tomes III and IV) stay.
//
// Cleaning, typography only: the transcribers' "--" is the dash the print sets (—), their _underscores_ for italics and
// =signs= for bold go, and the small letters printed above an ordinal are set as such ("Urbains V{es}" → "Vᵉˢ",
// "Grigores XI{ez}" → "XIᵉᶻ"); French spacing is set on every paragraph as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :). The text is the print's,
// Froissart's Picard spelling as Luce gives it, with one apostrophe throughout: the curly one of the transcriptions of
// tomes III to VIII, for the straight one those of tomes I and II type (curlyApostrophes). Its quotations are set as
// French sets them now: two paragraphs that reopen with « a speech the one before leaves open carry it on with the
// guillemet de suite instead (REOPENED), and two carry one on without a mark, as the print sets them (CONTINUES: the
// king's charge to Charles de Blois, § 146, and the letter of Edward III that the treaty of § 482 quotes inside its
// own). The transcriptions lay the pages out in two ways (tomes I and II with the line numbers on the right, the others
// with line and page numbers on the left), and a few lines break that layout, put right by each tome's errata: a
// paragraph of tome II that the transcription runs on with its line numbers inside it ("droit sus 10 l'eure"), two line
// numbers left in a line of tomes II and VI ("ordeneement,15", "impetrer 1O"), a line of tome VII whose dash stands in
// its margin, and the one parenthesis Luce left in tome VIII ("homme(s)"); and two slips in tome VIII's quotation
// marks: a » in the middle of "fille au» roy d'Engleterre", and the » the French envoys' words never get before "Il
// disoient bien" (§ 768). Five paragraphs the transcriptions of
// tomes III to VI break at a page's end, inside a sentence, are joined again (JOINED).
//
// Sections: the Prologue, then Luce's numbered paragraphs, each cited as "§ 181", in one book, "Livre premier". The one
// song the book sets in its text, the children's song of Jehans d'Evrues's Nouviau Fort (§ 763), which the
// transcription indents as it does a footnote but numbers as none, keeps its lines, a stanza after another set apart.
//
// Grouping: groupSection (madame-bovary.mjs) per section, which groups with groupCut (scripts/lib/sources/
// long-sentences.mjs) as groupProse does, after cutting a sentence longer than a card at its clauses, after a comma
// where no ; or : will do, since Froissart's periods run on ("Et…, et…"); a fragment too short for a passage of its own
// joins a neighbour, and each passage is read back against the text, character by character, which proves that nothing
// is lost, repeated or changed. Nothing of the book is left out: the module throws if anything would be.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { carriedSections, groupSection } from "./madame-bovary.mjs";

const ID = "chroniques-froissart";
const TITLE = "Livre premier";

/**
 * The tomes: the Gutenberg file and its pin; where the text starts and ends; how its pages are laid out (`margin`:
 * "right", the line numbers after the lines; "left", a margin of nine characters with the line and page numbers); the
 * indentation of a paragraph of text and of a footnote; the marks of restorations the transcription keeps (`marks`);
 * and its layout slips (`errata`, [as transcribed, as read, times]).
 */
export const TOMES = [
  {
    tome: "I",
    gutenberg: 48855,
    sha256: "c79d74a2853a2f3fee35015e9201880df39a3fbb76c09df094696562c06c97e9",
    start: /^PROLOGUE\.$/m,
    end: /^FIN DU PREMIER VOLUME\.$/m,
    margin: "right",
    text: [3],
    note: [2],
    marks: /[[\]]/g,
    first: 1,
  },
  {
    tome: "II",
    gutenberg: 50356,
    sha256: "7398938bf2d7eb0d33ec64e9da59e2708340ea82f31aec80dfc9a9b2522585f3",
    start: /^LIVRE PREMIER$/m,
    end: /^FIN DU SECOND VOLUME\.$/m,
    margin: "right",
    text: [4, 0],
    note: [2],
    marks: /[[\]()]/g,
    first: 99,
    errata: [
      ["droit sus 10 l'eure", "droit sus l'eure", 1],
      ["jusques en l'ost, 15 en demenant", "jusques en l'ost, en demenant", 1],
      ["tost qu'il peurent, 20 et se traisent", "tost qu'il peurent, et se traisent", 1],
      ["tout armé et 25 trait", "tout armé et trait", 1],
      ["\n30 ossi efforciement", "\nossi efforciement", 1],
      ["moult ordeneement,15\n", "moult ordeneement,\n", 1],
    ],
  },
  { tome: "III", gutenberg: 72385, sha256: "451e5251f93e614e04e3c1b8bcd0a3e4f13c762f2846e5470b32a6b9dc373a5f", start: /^ {9}LIVRE PREMIER$/m, end: /^FIN DU TEXTE DU TOME TROISIÈME\.$/m, first: 181 },
  { tome: "IV", gutenberg: 73443, sha256: "1aeb9596abce4dc90c8e0f159c963c19de3aaf218a4d6b6e655b3b70b0eeab41", start: /^ {9}LIVRE PREMIER\.$/m, end: /^FIN DU TEXTE DU TOME QUATRIÈME\.$/m, first: 288 },
  { tome: "V", gutenberg: 73632, sha256: "0a8a59666418dcc21199d3ad91748fa63ddc9db3ca0bf3ffa1bd943ac76a906b", start: /^ {9}LIVRE PREMIER\.$/m, end: /^FIN DU TEXTE DU TOME CINQUIÈME\.$/m, first: 371 },
  {
    tome: "VI",
    gutenberg: 73768,
    sha256: "16f8fddd6a2eee4199aa82e09b82ec7306925f3e8cd8ce45697978f7a4118e7b",
    start: /^ {9}LIVRE PREMIER\.$/m,
    end: /^FIN DU TEXTE DU TOME SIXIÈME\.$/m,
    first: 474,
    errata: [["aultre cose impetrer 1O\n", "aultre cose impetrer\n", 1]],
  },
  {
    tome: "VII",
    gutenberg: 73967,
    sha256: "5d98f3c90172d243f16720606e7a0e6da44afc9459ad038a9973f804b7c43bb9",
    start: /^ {9}LIVRE PREMIER\.$/m,
    end: /^FIN DU TEXTE DU TOME SEPTIÈME\.$/m,
    first: 560,
    errata: [
      ["  [*] 5  en le ducé d’Aquitainne", "      5  en le ducé d’Aquitainne", 1],
      ["\n         [*] Ainsi dans l’original (n. d. t.)\n", "\n", 1],
      ["     20--«Monsigneur, dist li hiraus", "     20  --«Monsigneur, dist li hiraus", 1],
    ],
  },
  {
    tome: "VIII",
    gutenberg: 74209,
    sha256: "9598eb6e7099c2503058bbeed6f5549518ea6548fdcb222738e102a53e955c8b",
    start: /^ {9}LIVRE PREMIER\.$/m,
    end: /^FIN DU TEXTE DU TOME HUITIÈME$/m,
    first: 669,
    errata: [
      ["homme(s) d’armes", "hommes d’armes", 1],
      ["fille au» roy d’Engleterre", "fille au roy d’Engleterre", 1],
      ["     30  segnefiiet. Il disoient bien: «Oïl.»", "     30  segnefiiet.» Il disoient bien: «Oïl.»", 1],
    ],
  },
].map((tome) => ({ margin: "left", text: [0], note: [4], marks: /[[\]]/g, errata: [], ...tome }));

/**
 * The paragraphs the transcriptions of tomes III to VI break at a page's end, inside a sentence, by their section and
 * opening words: each is joined to the paragraph before it.
 */
const JOINED = [
  ["§ 247", "vous orés ci après recorder."],
  ["§ 262", "trop grandement couster de vos gens,"],
  ["§ 272", "Phelippe, qui estoit le joedi au soir"],
  ["§ 522", "en le place où la bataille avoit esté."],
  ["§ 536", "et se acumenia qui acumeniier se veult."],
];
/**
 * The paragraphs that carry on a quotation without reopening it, as the print sets them: the second paragraph of the
 * king's charge to Charles de Blois (§ 146), and the letter of Edward III that the treaty of § 482 quotes inside its
 * own.
 */
const CONTINUES = ["Car, se li rois englès nos adversaires", "Edowars, par le grace de Dieu roi d’Engleterre, signeur d’Irlande"];
/** How many paragraphs reopen with « a quotation the one before leaves open, each carried on with the guillemet de suite. */
const REOPENED = 2;
/** The stanzas of the one song the book sets in it, the children's song of the Nouviau Fort (§ 763). */
const STANZAS = 7;
/**
 * The share of passages as cut that may end inside a sentence, and that may open in lower case: Froissart's periods
 * run on through commas, above all where he lists the knights of a host or a party ("…messires Jehans de Biaucamp, li
 * sires de Felleton, …"), and those longer than a card are cut after a comma where no ; or : will do, and the next
 * passage opens on the clause. As cut, 59 of the 10,389 passages end on a comma (0.57%) and 76 open in lower case
 * (0.73%); each limit is a little over. For the corpus tests and check-book --cut-limit.
 */
export const CUT_LIMIT = 0.006;
export const START_LIMIT = 0.008;
/** The last of Luce's paragraphs. */
const LAST = 788;
/** Luce's headings over the text, which are left out. */
const HEADINGS = new Set(["PROLOGUE.", "LIVRE PREMIER.", "LIVRE PREMIER"]);
/** The small letters printed above an ordinal, as the transcriptions write them, and as they are set. */
const SUPERSCRIPTS = new Map([
  ["{es}", "\u1D49\u02E2"],
  ["{ez}", "\u1D49\u1DBB"],
]);

/**
 * A tome's lines without their margins: the line numbers and the page numbers. A line that holds only a line number
 * goes, but before a footnote, which it then parts from the paragraph above it, as a blank line would.
 */
function unmargined(text, { tome, margin }) {
  const lines = [];
  const all = text.split("\n");
  for (const [i, line] of all.entries()) {
    if (margin === "right") {
      if (/^\s*\d{1,3}\s*$/.test(line)) {
        if (/^\s*\[\d+\] /.test(all[i + 1] ?? "")) lines.push("");
        continue;
      }
      lines.push(line.replace(/\s{2,}\d{1,2}$/, ""));
    } else if (line.trim() === "") lines.push("");
    else {
      const [left, rest] = [line.slice(0, 9), line.slice(9)];
      if (!/^\s*(?:\[\d+\]|\d{1,2})?\s*$/.test(left) || /^\s*$/.test(rest)) throw new Error(`${ID}: a line of tome ${tome} outside the layout: "${line}"`);
      lines.push(rest);
    }
  }
  return lines.join("\n");
}

/** The curly apostrophe, for the straight one the transcriptions of tomes I and II type after a letter (l'un, appell' on). */
const curlyApostrophes = (text) => text.replace(/(?<=\p{L})'/gu, "’");

/**
 * A paragraph of text as the reader reads it: its lines joined, the footnote calls and the marks of restorations gone,
 * the dash for "--", no italics or bold marks, the superscripts set, the curly apostrophe, French spacing.
 */
function paragraphText(lines, marks) {
  let text = lines.map((line) => line.trim()).join(" ");
  // A paragraph's number, which the transcriptions of tomes III and IV set in bold ("§ =181=.", "=§ 254=.").
  text = text.replace(/^=?§ =?(\d+)=?\./, "§ $1.");
  text = text.replace(/\[\d+\]/g, "").replace(marks, "").replaceAll("--", "—").replaceAll("_", "");
  for (const [written, set] of SUPERSCRIPTS) text = text.replaceAll(written, set);
  return frenchSpacing(curlyApostrophes(text.replace(/\s+/g, " ").trim()));
}

/**
 * The first book as sections [{ label, paragraphs }] in reading order (the Prologue, then § 1 to § LAST), each
 * paragraph { text, kind: "prose", before }, from the tomes' texts without their boilerplate, in order; throws on a
 * block it does not place, a footnote call without its note, or a paragraph out of order.
 */
export function readTomes(texts) {
  const sections = [];
  let number = 0;
  let stanzas = 0;
  for (const [t, raw] of texts.entries()) {
    const spec = TOMES[t];
    let text = raw.replace(/\r\n?/g, "\n");
    for (const [printed, read, times] of spec.errata) {
      const found = text.split(printed).length - 1;
      if (found !== times) throw new Error(`${ID}: the erratum "${printed.trim()}" is in tome ${spec.tome} ${found} times, not ${times}`);
      text = text.replaceAll(printed, read);
    }
    const from = text.search(spec.start);
    const to = text.search(spec.end);
    if (from < 0 || to < from) throw new Error(`${ID}: the text of tome ${spec.tome} is not found`);
    const blocks = unmargined(text.slice(from, to), spec)
      .split(/\n[ \t]*\n/)
      .map((block) => block.replace(/^\n+|\n+$/g, ""))
      .filter((block) => block.trim());
    let calls = 0;
    let notes = 0;
    let firstHere = null;
    for (const block of blocks) {
      const lines = block.split("\n");
      const indent = lines[0].length - lines[0].trimStart().length;
      const head = lines[0].trim();
      if (HEADINGS.has(lines.map((line) => line.trim()).join(" "))) {
        if (head === "PROLOGUE.") sections.push({ label: "Prologue", book: null, paragraphs: [] });
        continue;
      }
      if (/^\[\d+\] /.test(head)) {
        notes++;
        continue;
      }
      if (spec.note.includes(indent)) {
        // Set in like a footnote but numbered as none: a stanza of the song the children of Brittany sang of Jehans
        // d'Evrues's Nouviau Fort (tome VIII), each line a line, a stanza after another set apart.
        const previous = sections.at(-1).paragraphs.at(-1);
        const stanza = lines.map((line) => frenchSpacing(curlyApostrophes(line.trim())));
        sections.at(-1).paragraphs.push({ text: stanza.join("\n"), kind: "verse", before: previous.kind === "verse" ? "\n\n" : "\n" });
        stanzas++;
        continue;
      }
      if (!spec.text.includes(indent)) throw new Error(`${ID}: a block of tome ${spec.tome} indented ${indent}: "${head}"`);
      calls += (block.match(/\[\d+\]/g) ?? []).length;
      let paragraph = paragraphText(lines, spec.marks);
      const numbered = /^§ (\d+)\. /.exec(paragraph);
      if (numbered) {
        number++;
        if (Number(numbered[1]) !== number) throw new Error(`${ID}: § ${numbered[1]} in tome ${spec.tome} where § ${number} was expected`);
        firstHere ??= number;
        sections.push({ label: `§ ${number}`, book: null, paragraphs: [] });
        paragraph = paragraph.slice(numbered[0].length);
      }
      if (!sections.length) throw new Error(`${ID}: text before the Prologue: "${head}"`);
      if (/[[\]{}=_*]|\d\s*\(|\(\s*\d/.test(paragraph)) throw new Error(`${ID}: a mark of the transcription is left in tome ${spec.tome}: "${paragraph.slice(0, 80)}"`);
      const previous = sections.at(-1).paragraphs.at(-1);
      sections.at(-1).paragraphs.push({ text: paragraph, kind: "prose", before: previous?.kind === "verse" ? "\n" : " " });
    }
    if (firstHere !== spec.first) throw new Error(`${ID}: tome ${spec.tome} opens with § ${firstHere}, not § ${spec.first}`);
    if (calls !== notes) throw new Error(`${ID}: tome ${spec.tome} has ${calls} footnote calls and ${notes} footnotes`);
  }
  if (number !== LAST) throw new Error(`${ID}: the text ends with § ${number}, not § ${LAST}`);
  if (stanzas !== STANZAS) throw new Error(`${ID}: ${stanzas} stanzas of verse, not ${STANZAS}`);
  for (const [label, words] of JOINED) {
    const { paragraphs } = sections.find((section) => section.label === label);
    const at = paragraphs.findIndex((paragraph) => paragraph.text.startsWith(words));
    if (at < 1) throw new Error(`${ID}: no paragraph of ${label} opens with "${words}"`);
    paragraphs.splice(at - 1, 2, { ...paragraphs[at - 1], text: `${paragraphs[at - 1].text} ${paragraphs[at].text}` });
  }
  // Any other paragraph that opens in lower case, or after one that ends with no stop, is a break the module has not
  // read.
  for (const { label, paragraphs } of sections) {
    for (const [k, paragraph] of paragraphs.entries()) {
      if (/^\p{Ll}/u.test(paragraph.text) || (k > 0 && !/[.!?…:;»)]$/.test(paragraphs[k - 1].text))) throw new Error(`${ID}: a paragraph of ${label} broken inside a sentence: "${paragraph.text.slice(0, 60)}"`);
    }
  }
  return sections;
}

/** The book as [label, paragraphs] in reading order, with its quotations carried (carriedSections). */
export function sectionsOf(texts) {
  return carriedSections(readTomes(texts), { id: ID, reopened: REOPENED, continues: CONTINUES }).map(({ label, paragraphs }) => [label, paragraphs]);
}

export default {
  id: ID,
  title: "Chroniques",
  englishTitle: "Chronicles",
  language: "fr",
  author: "Jean Froissart",
  category: "history-documents",
  yearLabel: "c. 1370",
  description: "Le premier livre, du règne d'Édouard II aux campagnes de Du Guesclin, avec Crécy, le siège de Calais, Poitiers et la Jacquerie, tel que Froissart l'a appris des chevaliers et des hérauts.",
  books: [
    {
      title: TITLE,
      load: (helpers) => Promise.all(TOMES.map(({ gutenberg, sha256 }) => gutenbergText(helpers, gutenberg, sha256))),
      units: (texts, helpers) => {
        const units = sectionsOf(texts).flatMap(([section, paragraphs]) => groupSection(paragraphs, helpers, { id: ID, section }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
