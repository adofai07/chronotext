// L'Île des Pingouins, Anatole France (Paris, Calmann-Lévy, 1908).
//
// Source: French Wikisource, "L'Île des Pingouins", the transcription of the first edition (Paris, Calmann-Lévy,
// 1908; the scan "Anatole France - L'Île des Pingouins.djvu"), one page per part (PAGES: the preface and the eight
// books), each pinned to its revision and read as MediaWiki renders it (wsRenderedPages in
// scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the headings and paragraphs
// taken are pinned by their digest (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page fails
// loudly. Every scan page the text is transcluded from is proofread or validated (checkQuality throws for any below).
//
// Why this source: the first edition is France's text (no later one revises it), and this is its proofread
// transcription. Project Gutenberg #8524 transcribes the same edition, but compared word by word with this
// transcription it keeps about 120 misreadings ("furnée", "muramra", "houmme", "la couche" for "ta couche",
// "déchirèront" for "déchirèrent"), types every œ as "oe" and the Greek of the last book's epigraph in Latin letters,
// and leaves about thirty quotations open or closed twice. Every place where the two differ in a word, or in a mark of
// punctuation other than Gutenberg's four-dot ellipses, was read on the scan, and so were the epigraphs and six
// passages taken at random: the transcription departs from the print at sixteen places, put right here (ERRATA), seven
// of them spellings of the print that it sets as French spells the words now ("pannetier", "apesanties", "gnôme"). It
// also mends seven misprints of the print, and they stay mended, as the author's words ("d'une landes parfumée", "Il
// vouaient", "pour une une demi-lire", "de fils à leurs mère", "égorgons", "C'eut été", "travaux public"); and it sets
// accents on capitals where the print has none ("À la brune" for "A la brune"), as French typography sets them now.
//
// What is taken: France's preface, with its date, and the eight books, each chapter whole, with the epigraphs over
// books VI, VII and VIII and the titles the text gives the pieces it quotes (the vision of Margaritone, Marbode's
// descent, the young Djambi's voyage). Left out: France's footnotes (the corpus keeps no footnotes, the author's own
// included: the references of the preface, the glosses in books II, III, V and VII), the half-title, the table of
// contents and the publisher's pages.
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), since the rendering gives its no-break spaces as
// spaces. The indent the transcription sets before the last line of the hymn to sainte Orberose (book VII) as hidden
// underscores goes (INDENT). The figures the print raises (Louis-Philippe Ier, the shelfmark "K. L6") are read on
// the line, as the rendering gives them.
//
// Quotations, as the print sets them: a speech of several paragraphs opened by its dash alone, each paragraph after
// the first opened by the guillemet de suite (») and the last mostly closed by nothing, as French sets dialogue now;
// grouping closes such a speech where a passage ends inside it, as it closes any quotation a passage cuts (a »
// recorded as the passage's `closes`). So is the one speech whose second paragraph the print opens with « in the old
// way and never closes (sainte Catherine's, book I).
//
// Lines set apart: the songs and verse (the bird's song to Maël, the songs of the crowd in book V, the hymn), the
// epigraphs with their attributions, the preface's closing date, and each title of a piece the text quotes, which
// stands on a line of its own over the paragraph it heads, and is never left at a passage's end. The prose after lines
// set apart starts a line again.
//
// Sections: "Préface", then each chapter of the eight books, cited as French cites them, the book's number as printed
// and the chapter's title in the sentence case of the table of contents, after the heading's own words ("Livre
// premier, chapitre premier. Vie de saint Maël", "Livre II, chapitre VII. Le dragon d'Alca (suite)"); the four parts
// of book VIII are its §, and the last piece of book VII has a title and no number. The module checks every title
// against its heading. The epigraphs over a book open the section of its first chapter, a scene of their own: the
// chapter's text opens after a hard break (`breakBefore`), which no merge crosses.
//
// Grouping: groupCut (scripts/lib/sources/long-sentences.mjs) per scene, which groups as groupProse does after
// cutting each sentence longer than a card at its clauses, after a comma where no ; or : will do; a fragment too short
// for a passage of its own joins a neighbour. Nothing is left out: the module throws if anything would be. Each
// passage is then read back against the text, character by character (readBack), which proves that nothing is lost,
// repeated or changed, and gives it the text's own whitespace: the line breaks, which grouping joins with spaces, and
// the no-break spaces French sets. The only characters a passage may add are the guillemets grouping sets where it cuts
// a quotation, with their narrow no-break space, recorded as its `opens` and `closes`.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { groupCut } from "../../lib/sources/long-sentences.mjs";
import { pinned, wikisource } from "../../lib/sources/wikisource.mjs";

const ID = "l-ile-des-pingouins";
const TITLE = "L'Île des Pingouins";
const { checkQuality, renderedText, scanPages, wsRenderedPages } = wikisource("fr");

/** The work's pages on fr.wikisource, each a subpage of this one. */
const ROOT = "L’Île des Pingouins";
/** The parts, in order: [subpage, pinned revid]. */
export const PAGES = [
  ["Préface", 12756260],
  ["Livre premier", 6226701],
  ["Livre II", 12755872],
  ["Livre III", 15967122],
  ["Livre IV", 12756262],
  ["Livre V", 12756263],
  ["Livre VI", 12756264],
  ["Livre VII", 12756265],
  ["Livre VIII", 12756267],
];
/** The SHA-256 of the pages' headings and paragraphs as read (textSha256 of [[headings, paragraphs], …]). */
const PARAGRAPHS_SHA256 = "72562bcd01af7dd4194bc2464c3a7b4b42e6ff0af03b75d5ea56253b3a683328";

/**
 * Each book: its label, its heading as rendered (its lines parted by " | "), and its chapters' titles in the sentence
 * case of the table of contents, where a heading's own words differ from the table's, the heading's (book VII's
 * "Les dernières conséquences" and "Apogée de la civilisation pingouine", which the table words "Dernières
 * conséquences" and "L'apogée…"). A title of null is a § of book VIII.
 */
const BOOKS = [
  {
    label: "Livre premier",
    heading: "LIVRE PREMIER | LES ORIGINES",
    chapters: [
      "Vie de saint Maël",
      "Vocation apostolique de saint Maël",
      "La tentation de saint Maël",
      "Navigation de saint Maël sur l’océan de Glace",
      "Baptême des pingouins",
      "Une assemblée au Paradis",
      "Une assemblée au Paradis (suite et fin)",
      "Métamorphose des pingouins",
    ],
  },
  {
    label: "Livre II",
    heading: "LIVRE II | LES TEMPS ANCIENS",
    chapters: [
      "Les premiers voiles",
      "Les premiers voiles (suite et fin)",
      "Le bornage des champs et l’origine de la propriété",
      "La première assemblée des États de Pingouinie",
      "Les noces de Kraken et d’Orberose",
      "Le dragon d’Alca",
      "Le dragon d’Alca (suite)",
      "Le dragon d’Alca (suite)",
      "Le dragon d’Alca (suite)",
      "Le dragon d’Alca (suite)",
      "Le dragon d’Alca (suite)",
      "Le dragon d’Alca (suite)",
      "Le dragon d’Alca (suite et fin)",
    ],
  },
  {
    label: "Livre III",
    heading: "LIVRE III | LE MOYEN ÂGE | ET LA RENAISSANCE",
    chapters: [
      "Brian le Pieux et la reine Glamorgane",
      "Draco le Grand. — Translation des reliques de sainte Orberose",
      "La reine Crucha",
      "Les lettres : Johannès Talpa",
      "Les arts : les primitifs de la peinture pingouine",
      "Marbode",
      "Signes dans la lune",
    ],
  },
  {
    label: "Livre IV",
    heading: "LIVRE IV | LES TEMPS MODERNES | TRINCO",
    chapters: ["La Rouquine", "Trinco", "Voyage du docteur Obnubile"],
  },
  {
    label: "Livre V",
    heading: "LIVRE V | LES TEMPS MODERNES | CHATILLON",
    chapters: [
      "Les révérends pères Agaric et Cornemuse",
      "Le prince Crucho",
      "Le conciliabule",
      "La vicomtesse Olive",
      "Le prince des Boscénos",
      "La chute de l’émiral",
      "Conclusion",
    ],
  },
  {
    label: "Livre VI",
    heading: "LIVRE VI | LES TEMPS MODERNES | L’AFFAIRE DES QUATRE-VINGT MILLE BOTTES DE FOIN",
    chapters: [
      "Le général Greatauk, duc du Skull",
      "Pyrot",
      "Le comte de Maubec de la Dentdulynx",
      "Colomban",
      "Les révérends pères Agaric et Cornemuse",
      "Les sept cents pyrots",
      "Bidault-Coquille et Maniflore. Les socialistes",
      "Le procès Colomban",
      "Le père Douillard",
      "Le conseiller Chaussepied",
      "Conclusion",
    ],
  },
  {
    label: "Livre VII",
    heading: "LIVRE VII | LES TEMPS MODERNES | MADAME CÉRÈS",
    chapters: [
      "Le salon de madame Clarence",
      "L’œuvre de Sainte-Orberose",
      "Hippolyte Cérès",
      "Le mariage d’un homme politique",
      "Le cabinet Visire",
      "Le sopha de la favorite",
      "Les premières conséquences",
      "Nouvelles conséquences",
      "Les dernières conséquences",
      "Apogée de la civilisation pingouine",
    ],
  },
  {
    label: "Livre VIII",
    heading: "LIVRE VIII | LES TEMPS FUTURS | L’HISTOIRE SANS FIN",
    chapters: [null, null, null, null],
  },
];

/** Roman numerals up to twenty, for the chapters. */
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"];

/**
 * The titles of the pieces the text quotes, each over the paragraph it heads: a line of its own, glued to that
 * paragraph (GLUE).
 */
const PIECE_TITLES = ["LA VISION DE MARGARITONE", "LA DESCENTE DE MARBODE AUX ENFERS", "VOYAGE DU JEUNE DJAMBI EN PINGOUINIE"];
/** The preface's closing line, its place and date, on a line of its own. */
const CLOSING_LINES = ["Quiberon, 1er septembre 1907."];
/**
 * The indent the transcription sets before the last line of the hymn (book VII) as underscores it hides, which the
 * rendering keeps as text: [as read, as taken, how many times].
 */
const INDENT = ["\n_ _Comme la lune.", "\nComme la lune.", 1];

/**
 * [the text as the transcription has it, as it is read, how many times]: the places where the transcription departs
 * from the print, each read on the scan ("Anatole France - L'Île des Pingouins.djvu", by its page), and the print's
 * own slips in its quotation marks.
 */
export const ERRATA = [
  // The transcription departs from the print: "des navires" (page 26), "de la vie, et" (27), "tant de soin, à" (173),
  // the full stop after "conservateurs", which went with the footnote's call (369), the grave accent of "σεαυτὸν"
  // (379), and the full stop inside "(Liber terribilis.)" (415).
  ["construction de navires", "construction des navires", 1],
  ["chemin de la vie ; et", "chemin de la vie, et", 1],
  ["tant de soin à les", "tant de soin, à les", 1],
  ["conservateurs On garda", "conservateurs. On garda", 1],
  ["σεαυτὁν", "σεαυτὸν", 1],
  ["(Liber terribilis)", "(Liber terribilis.)", 1],
  // The colon before the cuirassiers' song (262), which the transcription reads as a semicolon.
  ["balayant la cour ;", "balayant la cour :", 1],
  // Spellings of the print that the transcription sets as French spells the words now: "pannetier" (219),
  // "m'époumonnant" (214), "l'apesantissait" (112), "apesanties" (432), "chariait" (199), "débarasserais" (254) and
  // "gnôme" (389).
  ["sénéchal et panetier", "sénéchal et pannetier", 1],
  ["m’époumonant", "m’époumonnant", 1],
  ["l’appesantissait", "l’apesantissait", 1],
  ["appesanties", "apesanties", 1],
  ["transbordeur charriait", "transbordeur chariait", 1],
  ["vous débarrasserais", "vous débarasserais", 1],
  ["Ce gnome", "Ce gnôme", 1],
  // The cipher over book VIII (page 415), as the print sets it: the transcription misreads four of its letters
  // ("fuoftf", "bmjelsuf", "rvjcjt", "bdiful" for "fueftf", "bmjcfsuf", "rvjejt", "bdifuff"), and puts a space at three
  // of its line ends and none at the fourth, where the print sets one space, after its first twenty letters. It is
  // kept in the print's five lines, which are all it is parted into.
  [
    "Bqsfttfusftpvtusbjufbmbvupsjufeftspjtfuoftfnqfsfv stbqsftbxpjsqspdmbnfuspjtgpjttbmjelsufmbgsbodftft utpvnjtfbeftdpnqbhojftgjobodjfsftrvjcjtqptfoueftsjdif ttftevqbztfuqbsmfnpzfoevofqsfttfbdifulfejsjhfoumpqjojpo.",
    [
      "Bqsfttfusftpvtusbjuf bmbvupsjufeftspjtfueftfnqfsfv",
      "stbqsftbxpjsqspdmbnfuspjtgpjttbmjcfsufmbgsbodftft",
      "utpvnjtfbeftdpnqbhojftgjobodjfsftrvjejtqptfoueftsjdif",
      "ttftevqbztfuqbsmfnpzfoevofqsfttfbdifuffejsjhfoumpqj",
      "ojpo.",
    ].join("\n"),
    1,
  ],
  // The Roman numeral of Herodotus's chapter, which the print sets in small capitals.
  ["VII, cii.)", "VII, CII.)", 1],
  // The print's slips: one closing mark for Gratien's tale and the cry it ends on (the preface; a second is put in);
  // Salomon's words in book II, which the print never closes, and which the transcription closes with a stray “
  // before the » (the “ goes); and Vasari's words in book III, which the print closes but never opens ("Ces lignes,
  // que je traduis littéralement"): the « goes before "mourut", where his own words begin ("morì d'anni
  // settantasette…").
  ["Mort aux Marsouins ! »", "Mort aux Marsouins ! » »", 1],
  ["femme. “ » J’estime", "femme. » J’estime", 1],
  ["Vasari, mourut", "Vasari, « mourut", 1],
];

/** U+001F UNIT SEPARATOR, where two paragraphs meet in the text the passages are read back against. */
const SEAM = "\u001F";
/**
 * U+2063 INVISIBLE SEPARATOR, the line break between a line that heads what follows it (a title of a piece the text
 * quotes, an epigraph before its attribution) and the paragraph or line it heads, which grouping must not take as a
 * sentence's end (a passage never ends on such a line); read back as "\n".
 */
const GLUE = "\u2063";
/** A hard break between two scenes of a section (the epigraphs over a book, then its first chapter). */
const BREAK = Symbol("break");
/**
 * U+2060 WORD JOINER, put before the space after a sentence's end inside a quotation that stands inside another, while
 * the text is grouped: grouping closes and reopens only the outer quotation where a passage cuts it, so the one inside
 * is kept whole in its passage (the sentence rules see no end there), if it is no longer than NESTED_MAX (all are: the
 * speeches inside the tale of Jean Violle, book VII). Read back as nothing.
 */
const JOIN = "\u2060";
const NESTED_MAX = 420;

/** A heading's text: its lines (a <div> or <br> inside it) parted by " | ", tags and entities gone, spaces collapsed. */
const headingText = (html) =>
  html
    .replace(/<(?:div|br)\b[^>]*>/g, " | ")
    .replace(/<[^>]+>/g, "")
    .replace(/&#160;|&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .replace(/(?:\s*\|\s*)+/g, " | ")
    .replace(/\s*\|\s*$/g, "")
    .trim()
    .normalize("NFC");

/** The h2 and h3 headings of a rendered page, in order, as headingText gives them (renderedText keeps a heading's last line only). */
const headingsOf = (html) => [...html.matchAll(/<h([23])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => ({ level: Number(m[1]), text: headingText(m[2]) }));

/** Folds a title for comparison: letters and figures only, lower case, without accents. */
const fold = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");

/** The text with each erratum and the hymn's indent put right, each found as often as it says, or it throws. */
function corrected(text, fixes, counts) {
  let out = text;
  for (const [i, [from, to]] of fixes.entries()) {
    const found = out.split(from).length - 1;
    counts[i] += found;
    out = out.replaceAll(from, to);
  }
  return out;
}

/**
 * The work as [label, pieces] in reading order, from the rendered pages (in the order of PAGES): each piece { text,
 * before } (French spacing set; `before`, what parts it from the piece before: " ", or "\n" for one that starts a
 * line), or BREAK between the epigraphs over a book and its first chapter.
 */
export function sectionsOf(pages) {
  if (pages.length !== PAGES.length) throw new Error(`${ID}: ${pages.length} pages`);
  const read = pages.map((page) => renderedText(page.html));
  pinned(
    read.map(({ headings, paragraphs }) => [headings.map(({ title }) => title), paragraphs]),
    PARAGRAPHS_SHA256,
    `${ID}: the Wikisource pages`,
  );
  const fixes = [INDENT, ...ERRATA];
  const counts = fixes.map(() => 0);
  const sections = [];
  for (const [p, { headings, paragraphs, missingPages }] of read.entries()) {
    const [page] = PAGES[p];
    if (missingPages.length) throw new Error(`${ID}: ${page} lacks ${missingPages.join(", ")}`);
    if (paragraphs.some((paragraph) => typeof paragraph !== "string")) throw new Error(`${ID}: a break in ${page}`);
    const full = headingsOf(pages[p].html);
    if (full.length !== headings.length || full.some((h, i) => h.level !== headings[i].level || !fold(h.text).endsWith(fold(headings[i].title)))) {
      throw new Error(`${ID}: ${page}'s headings do not read as rendered: ${full.map((h) => h.text).join(" / ")}`);
    }
    const texts = paragraphs.map((paragraph) => corrected(paragraph, fixes, counts));
    if (p === 0) {
      if (full.map((h) => h.text).join("|") !== "PRÉFACE" || headings[0].index !== 0) throw new Error(`${ID}: the preface is headed ${full.map((h) => h.text)}`);
      sections.push(["Préface", piecesOf(texts, "Préface")]);
      continue;
    }
    const book = BOOKS[p - 1];
    if (full[0].text !== book.heading || full[0].level !== 2 || headings[0].index !== 0) throw new Error(`${ID}: ${page} is headed "${full[0].text}"`);
    const chapters = full.slice(1);
    if (chapters.length !== book.chapters.length) throw new Error(`${ID}: ${page} has ${chapters.length} chapters`);
    for (const [c, { level, text }] of chapters.entries()) {
      const title = book.chapters[c];
      const number = c === 0 ? "premier" : ROMAN[c + 1];
      const lead = title === null ? `§ ${c + 1}` : `CHAPITRE ${number.toUpperCase()}`;
      const untitled = title !== null && c === book.chapters.length - 1 && !text.startsWith("CHAPITRE");
      const words = untitled ? text : text.slice(lead.length);
      if (level !== 3 || (!untitled && !text.startsWith(lead)) || (title === null ? !/^\.?$/.test(words.trim()) : fold(words) !== fold(title))) {
        throw new Error(`${ID}: ${page}, heading "${text}" is not "${lead} ${title ?? ""}"`);
      }
      const label = title === null ? `${book.label}, § ${c + 1}` : untitled ? `${book.label}, ${title}` : `${book.label}, chapitre ${number}. ${frenchSpacing(title)}`;
      const from = headings[c + 1].index;
      const to = headings[c + 2]?.index ?? texts.length;
      const body = piecesOf(texts.slice(from, to), label);
      // The epigraphs over the book open its first chapter's section, a scene of their own.
      const before = c === 0 ? texts.slice(0, from) : [];
      sections.push([label, before.length ? [...epigraphsOf(before, label), BREAK, ...body] : body]);
    }
  }
  for (const [i, [from]] of fixes.entries()) {
    if (counts[i] !== fixes[i][2]) throw new Error(`${ID}: "${from}" found ${counts[i]} times, not ${fixes[i][2]}`);
  }
  return sections.map(([label, pieces]) => [label, keepNested(pieces, label)]);
}

/**
 * A section's pieces with each quotation inside another kept whole (JOIN), the quotations tracked over its pieces and
 * lines: « opens one, a » that opens a line carries one on (the guillemet de suite: it opens one where none is open),
 * any other » closes one. Throws for an inner quotation longer than NESTED_MAX.
 */
function keepNested(pieces, label) {
  let depth = 0;
  return pieces.map((piece) => {
    if (piece === BREAK) {
      depth = 0;
      return piece;
    }
    const lines = piece.text.split("\n").map((line) => {
      const chars = [...line];
      const inner = [];
      let opened = -1;
      for (const [k, ch] of chars.entries()) {
        if (ch === "«" && ++depth === 2) opened = k;
        else if (ch === "»" && k === 0) depth = Math.max(depth, 1);
        else if (ch === "»") {
          if (depth === 2 && opened >= 0) inner.push([opened, k]);
          depth = Math.max(0, depth - 1);
        }
      }
      for (const [from, to] of inner) if (to - from > NESTED_MAX) throw new Error(`${ID}: a quotation inside another of ${to - from} characters in ${label}`);
      let built = "";
      for (const [k, ch] of chars.entries()) {
        const glue = inner.some(([from, to]) => from < k && k < to);
        built += ch === " " && glue && /[.!?…][\u00A0\u202F]?[»”’)]*$/.test(built) ? `${JOIN}${ch}` : ch;
      }
      return built;
    });
    return { ...piece, text: lines.join("\n") };
  });
}

/**
 * The epigraphs over a book as pieces, each on lines of its own: the quotation glued to the attribution under it. The
 * transcription sets each in two paragraphs, the quotation and its attribution, but for the one over book VII, whose
 * attribution is its paragraph's last line.
 */
function epigraphsOf(paragraphs, label) {
  const pairs = [];
  if (paragraphs.length === 1) {
    const lines = paragraphs[0].split("\n");
    if (lines.length < 2) throw new Error(`${ID}: an epigraph without its attribution in ${label}`);
    pairs.push([lines.slice(0, -1).join("\n"), lines.at(-1)]);
  } else {
    if (paragraphs.length % 2) throw new Error(`${ID}: an epigraph without its attribution in ${label}`);
    for (let i = 0; i < paragraphs.length; i += 2) pairs.push([paragraphs[i], paragraphs[i + 1]]);
  }
  for (const [, attribution] of pairs) {
    if (attribution.includes("\n") || attribution.length > 40) throw new Error(`${ID}: "${attribution}" is no attribution, in ${label}`);
  }
  return pairs.map(([quotation, attribution]) => ({
    text: `${quotation.split("\n").map(frenchSpacing).join("\n")}${GLUE}${frenchSpacing(attribution)}`,
    before: "\n",
  }));
}

/**
 * A run of paragraphs as pieces: verse and lines set apart (a paragraph of several lines) on lines of their own, and
 * the prose after them starting a line again; a piece's title glued to the paragraph it heads; the preface's closing
 * line on a line of its own.
 */
function piecesOf(paragraphs, label) {
  const pieces = [];
  let pending = null;
  for (const [i, paragraph] of paragraphs.entries()) {
    if (PIECE_TITLES.includes(paragraph)) {
      if (pending !== null) throw new Error(`${ID}: two titles in a row in ${label}`);
      pending = paragraph;
      continue;
    }
    const previous = paragraphs[i - 1];
    const lines = paragraph.includes("\n");
    const apart = lines || previous?.includes("\n") || pending !== null || CLOSING_LINES.includes(paragraph);
    const text = paragraph.split("\n").map(frenchSpacing).join("\n");
    pieces.push({ text: pending !== null ? `${pending}${GLUE}${text}` : text, before: pieces.length > 0 && apart ? "\n" : " " });
    pending = null;
  }
  if (pending !== null) throw new Error(`${ID}: ${label} ends on a title`);
  return pieces;
}

/**
 * The passages of one scene read back against its pieces, character by character, whitespace aside: every character
 * of the text must arrive, in order, once, or it throws. Each passage gets the text's own whitespace between its
 * characters (a piece's `before` where two meet, and inside a piece its own spaces and line breaks, GLUE read as one),
 * and the whitespace before it as `joinBefore` where that is not a space. The only characters a passage may add are the
 * guillemets grouping sets where it cuts a quotation: a « at its start and a » at its end, given the narrow no-break
 * space French sets inside them and recorded as `opens` and `closes`.
 */
function readBack(passages, pieces, section, { first = true } = {}) {
  const source = pieces.map(({ text }) => text).join(SEAM);
  const befores = pieces.map(({ before }) => before);
  const blank = (ch) => ch === SEAM || ch === GLUE || ch === JOIN || /\s/.test(ch);
  let s = 0; // where the rest of the text starts in `source`
  let seams = 0; // pieces met so far
  /** The text's whitespace from `s` to its next character (a piece's `before` where two meet), and that character's place. */
  const gap = () => {
    let i = s;
    let space = "";
    let met = 0;
    for (; i < source.length && blank(source[i]); i++) {
      if (source[i] === SEAM) {
        met += 1;
        space = befores[seams + met];
      } else if (!met && source[i] !== JOIN) space += source[i] === GLUE ? "\n" : source[i];
    }
    return { space, next: i, met };
  };
  const units = passages.map((passage, p) => {
    let text = "";
    // A scene after a break follows the one before as its first piece follows the piece before it.
    let joinBefore = p === 0 && !first ? "\n" : " ";
    let started = false;
    let opens = "";
    let closes = "";
    const chars = [...passage];
    const last = chars.findLastIndex((ch) => !blank(ch));
    let rejoined = false;
    for (const [k, ch] of chars.entries()) {
      if (blank(ch)) continue;
      const found = gap();
      // A guillemet de suite opens a paragraph or a line, whose text follows it in the same passage: a » that ends a
      // passage before one is the one grouping closed the quotation with.
      const suite = ch === "»" && source[found.next] === "»" && (found.met > 0 || source[found.next - 1] === "\n" || source[found.next - 1] === GLUE);
      // Grouping closes a quotation where a passage ends inside it, and may then join a fragment to the passage after
      // all: the » it closed with goes, since the next paragraph carries the quotation on.
      if (suite && started && k < last && chars.slice(k + 1).find((c) => !blank(c)) === "»") continue;
      // So too where the paragraph it joins does not carry the quotation on: the » and « grouping set between the two go.
      if (ch === "»" && started && source[found.next] !== "»" && chars.slice(k + 1).find((c) => !blank(c)) === "«" && source[found.next] !== "«") {
        rejoined = true;
        continue;
      }
      if (ch === "«" && rejoined && source[found.next] !== "«") {
        rejoined = false;
        continue;
      }
      rejoined = false;
      // A passage that reopens a quotation before one inside it opens: the first « is grouping's.
      const reopened = ch === "«" && !started && !opens && source[found.next] === "«" && chars.slice(k + 1).find((c) => !blank(c)) === "«";
      if (source[found.next] === ch && !reopened && !(suite && k === last && started)) {
        if (closes) throw new Error(`${ID}: a » added inside a passage of ${section}: "${passage.slice(0, 80)}…"`);
        if (started) text += found.space;
        else if (p > 0) joinBefore = found.space;
        text += ch;
        s = found.next + 1;
        seams += found.met;
        started = true;
      } else if (ch === "«" && !started && !opens) {
        opens = "«\u202F";
        text += opens;
      } else if (ch === "»" && started && !closes) {
        closes = "\u202F»";
        text += closes;
      } else {
        throw new Error(`${ID}: a passage of ${section} does not follow the text at "${passage.slice(Math.max(0, k - 30), k + 10)}" (the text goes on "${source.slice(found.next, found.next + 30)}")`);
      }
    }
    if (!started) throw new Error(`${ID}: a passage of ${section} holds none of the text: "${passage}"`);
    return { text, ...(joinBefore !== " " ? { joinBefore } : {}), ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) };
  });
  const rest = source.slice(s).replace(/[\s\u001F\u2060\u2063]/g, "");
  if (rest) throw new Error(`${ID}: the passages of ${section} leave out "${rest.slice(0, 60)}…"`);
  return units;
}

/**
 * One section's pieces as units, scene by scene (no passage runs across a BREAK): each sentence longer than a card cut
 * at its clauses and each fragment joined to a neighbour; throws if anything would be left out, and reads the passages
 * back against the text.
 */
function groupSection(pieces, helpers, section) {
  const scenes = [[]];
  for (const piece of pieces) {
    if (piece === BREAK) scenes.push([]);
    else scenes.at(-1).push(piece);
  }
  if (scenes.some((scene) => !scene.length)) throw new Error(`${ID}: an empty scene in ${section}`);
  const onDrop = (text) => {
    throw new Error(`${ID}: "${text.slice(0, 80)}…" in ${section} would be left out`);
  };
  return scenes.flatMap((scene, k) => {
    const passages = groupCut(
      scene.map(({ text }) => text),
      helpers,
      { quoteStyle: "frenchAngle", commas: true, fragments: "before", onDrop },
    );
    // The first passage of a scene after a break opens after a hard break, which no merge crosses.
    return readBack(passages, scene, section, { first: k === 0 }).map((unit, i) => ({ section, ...unit, ...(k > 0 && i === 0 ? { breakBefore: true } : {}) }));
  });
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Penguin Island",
  language: "fr",
  author: "Anatole France",
  category: "novels",
  yearLabel: "1908",
  description: "Des pingouins que saint Maël baptise par erreur à la ville géante des temps futurs, l'histoire de la Pingouinie, ses saints, ses rois, sa république et ses affaires.",
  books: [
    {
      title: TITLE,
      load: async (helpers) => {
        const pages = await wsRenderedPages(
          helpers,
          PAGES.map(([page, revid]) => [revid, `${ROOT}/${page}`]),
        );
        // Every scan page the text is transcluded from is proofread or validated.
        await checkQuality(helpers, [...new Set(pages.flatMap((page) => scanPages(page.html)))], { what: ID, name: `${ID}-quality` });
        return pages;
      },
      units: (pages, helpers) => {
        const units = sectionsOf(pages).flatMap(([section, pieces]) => groupSection(pieces, helpers, section));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};
