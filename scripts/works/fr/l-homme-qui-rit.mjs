// L'Homme qui rit, Victor Hugo (Paris, Librairie internationale, A. Lacroix, Verboeckhoven et Cie, 1869).
//
// Source: French Wikisource, "L'Homme qui rit (éd. 1907)", the text of Œuvres complètes de Victor Hugo, Roman, tome
// VIII (Paris, Imprimerie nationale, Ollendorff, 1907, edited by Gustave Simon; the scan "Hugo - Œuvres complètes,
// Impr. nat., Roman, tome VIII.djvu", from archive.org oeuvrescomplte09hugouoft), one page per book (PAGES), each
// pinned to its revision and read as MediaWiki renders it (wsRenderedPages in scripts/lib/sources/wikisource.mjs,
// cached as .cache/web/fr/ws/parse-<revid>.json); the headings and paragraphs taken are pinned by their digest
// (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page fails loudly. Every scan page the text is
// transcluded from is proofread (553) or validated (26); checkQuality throws for any below.
//
// Why this edition: it is Hugo's text as Simon established it from the manuscripts, the only edition of the novel
// with a complete proofread transcription. Project Gutenberg #5423, the planned source, is an early transcription of
// OCR that keeps about 130 non-words ("trisles", "palron", "docleur", "bonhcur") and many misread real words ("celle"
// for "cette", "lard" for "tard", "voilure" for "voiture"), about two errors in 1,000 words, and names no printing.
// The transcription was checked against two witnesses made independently of it, Gutenberg's text and the OCR of the
// Hetzel-Quantin edition (archive.org uvrescompltesd29hugo, uvrescompltesd30hugo): each of its words where both read
// another word alike, or the same word with other accents, was read on the scan of the 1907 print, and so was each of
// its words found in no other text. The transcription departs from the print at the 92 places put right here
// (ERRATA); everywhere else the differences are the two editions' (Simon's "mylord", "Linnœus", "Jeffrys" for
// Hetzel-Quantin's "milord", "Linnæus", "Jeffreys"), or the print's own.
//
// What is taken: Hugo's preface, with its place and date, the two preliminary chapters, the three books of the first
// part, the nine of the second and the conclusion. Left out: the footnotes (the corpus keeps no footnotes, the
// author's own included), and the edition's own matter, which is Simon's: the "Reliquat" (drafts of prefaces, notes
// and fragments from the manuscripts), the description of the manuscript, the history of the book and the review of
// the critics, with the facsimiles and illustrations.
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), since the rendering gives its no-break spaces as
// spaces. The long s of the old texts quoted in the novel, which the print sets in its ligature ſſ and the
// transcription types ß ("puißant", "jußu regis"), is spelled ss, as ſ is spelled s (LONG_S). The transcription sets
// accents on capitals where the print has none ("À l'avant" for "A l'avant"), as French typography sets them now. Its
// apostrophe is ’, which it types straight on a few pages (STRAIGHT_APOSTROPHE), and the thin space the print sets
// before three commas goes (SPACED_COMMA).
//
// Lines set apart: the songs (Ursus's Spanish lines in Chaos vaincu, the street songs), the Latin verse quoted, the
// titles of the two inscriptions in Ursus's hut, the last line of Gwynplaine's placard and the preface's date and
// place stand on lines of their own (APART, TITLES); a title is never left at a passage's end. The prose after lines
// set apart starts a line again.
//
// Quotations: the print opens each paragraph of a quotation that runs over several with « again, in the old way (the
// inscriptions in Ursus's hut, the documents read out); such a « carries the quotation on with the guillemet de suite
// instead (»), as French sets it now and as the corpus reads it, so that grouping neither closes the quotation before
// it nor counts a second one open (carryQuotations; REOPENED counts them). A quotation inside another is kept whole in
// its passage.
//
// Sections: the preface, then each chapter, cited as French cites the novel's parts ("Première partie, livre premier,
// chapitre I", "Deuxième partie, livre deuxième, chapitre XII", "Conclusion, chapitre IV"); the two preliminary
// chapters ("Première partie, chapitre préliminaire I") and the chapters of the second part's first book that the print
// parts into numbered sections are cited by section ("Deuxième partie, livre premier, chapitre I, § II"). The module
// checks the parts, books, chapters and sections in order against the headings.
//
// Grouping: groupCut (scripts/lib/sources/long-sentences.mjs) per section, which groups as groupProse does after
// cutting each sentence longer than a card at its clauses, after a comma where no ; or : will do; a fragment too short
// for a passage of its own joins a neighbour. Nothing is left out: the module throws if anything would be. Each
// passage is then read back against the text, character by character (readBack), which proves that nothing is lost,
// repeated or changed, and gives it the text's own whitespace: the line breaks, which grouping joins with spaces, and
// the no-break spaces French sets. The only characters a passage may add are the guillemets grouping sets where it cuts
// a quotation, with their narrow no-break space, recorded as its `opens` and `closes`.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { groupCut } from "../../lib/sources/long-sentences.mjs";
import { pinned, wikisource } from "../../lib/sources/wikisource.mjs";

const ID = "l-homme-qui-rit";
const TITLE = "L'Homme qui rit";
const { checkQuality, renderedText, scanPages, wsRenderedPages } = wikisource("fr");

/** The work's pages on fr.wikisource, each a subpage of this one. */
const ROOT = "L’Homme qui rit (éd. 1907)";
/** The pages, in order: [subpage, pinned revid]. */
export const PAGES = [
  ["Préface", 9522311],
  ["Deux chapitres préliminaires", 9522367],
  ["I-Livre premier", 9522394],
  ["I-Livre deuxième", 9522410],
  ["I-Livre troisième", 9527179],
  ["II-Livre premier", 9527162],
  ["II-Livre deuxième", 9522795],
  ["II-Livre troisième", 9522800],
  ["II-Livre quatrième", 9539706],
  ["II-Livre cinquième", 9523338],
  ["II-Livre sixième", 9523336],
  ["II-Livre septième", 9523340],
  ["II-Livre huitième", 9523343],
  ["II-Livre neuvième", 9523382],
  ["II-Conclusion", 9523406],
];
/** The SHA-256 of the pages' headings and paragraphs as read (textSha256 of [[headings, paragraphs], …]). */
const PARAGRAPHS_SHA256 = "33cd5b5a83b64a04726fc92d7f5ded7696c90bc671d94a06e59307112c3e3235";

/** The books' ordinals as the headings print them, and as the labels cite them. */
const ORDINALS = ["PREMIER", "DEUXIÈME", "TROISIÈME", "QUATRIÈME", "CINQUIÈME", "SIXIÈME", "SEPTIÈME", "HUITIÈME", "NEUVIÈME"];
/** How many chapters each book has, part by part (and the conclusion), checked against the headings. */
const CHAPTERS = { "Première partie": [7, 18, 6], "Deuxième partie": [12, 12, 9, 8, 5, 5, 5, 8, 2], Conclusion: [4] };
/** The chapters of the second part's first book that the print parts into numbered sections, and how many. */
const SUBSECTIONS = { I: 4, II: 4, III: 3, V: 4 };
/** The sections of the two preliminary chapters. */
const PRELIMINARY = [4, 6];

/** Roman numerals to twenty. */
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];

/** The paragraphs that stand on a line of their own: a line quoted, the end of the placard, the preface's place and date. */
const APART = ["Un beau torse de femme en hydre se termine.", "Tunc Venus in sylvis jungebat corpora amantum", "« l’homme qui rit ».", "Hauteville-House, avril 1869."];
/** The titles of the inscriptions in Ursus's hut, each on lines of its own over what it heads (glued to it). */
const TITLES = ["« SEULES CHOSES QU’IL IMPORTE DE SAVOIR.", "SATISFACTIONS QUI DOIVENT SUFFIRE\nÀ CEUX QUI N’ONT RIEN."];
/** The ß the transcription types for the print's ligature of long s, spelled ss, and how many times. */
const LONG_S = ["ß", "ss", 34];
/** The straight apostrophe the transcription types on a few pages, for the ’ it sets everywhere else, and how many times. */
const STRAIGHT_APOSTROPHE = [/(?<=\p{L})'(?=\p{L})/gu, "’", 11];
/**
 * The space the print sets before a comma after a word or a closing guillemet ("Du reste , il", "« il jure » , on";
 * leaves 108, 200 and 353), a thin one, which French typography sets no more, and how many times.
 */
const SPACED_COMMA = [" ,", ",", 3];

/**
 * [the text as the transcription has it, as it is read, how many times]: the places where the transcription departs
 * from the print, each read on the scan the transcription is made from (archive.org oeuvrescomplte09hugouoft, whose
 * image the comment names): the OCR's misreadings its proofreading kept ("Middlcsex", "Galdcazun", "taire" for
 * "faire", "luire" for "bure", "son" for "sort"), the Latin of the sergeant's formulas, which it keeps unread ("Adde
 * augnentim abltinentia cihorum"), and a few figures ("1595" for "1598", "1715" for "1713"). The print's own slips stay
 * ("Il se parlaient", "Le première femme venue", "au revets du sixième").
 */
export const ERRATA = [
  ["baron de Eve", "baron de Eye", 1], // leaf 35
  ["en Middlcsex", "en Middlesex", 1], // leaf 35
  ["baron Buckluirst, vicomte Cranfcild", "baron Buckhurst, vicomte Cranfeild", 1], // leaf 35
  ["comte de Surtolk", "comte de Suffolk", 1], // leaf 36
  ["en Piccadily", "en Piccadilly", 1], // leaf 36
  ["et Asdownc Park", "et Asdowne Park", 1], // leaf 37
  ["sous les séquestre", "sous le séquestre", 1], // leaf 37
  ["sa partie intérieure", "sa partie inférieure", 1], // leaf 68
  ["la belada", "la helada", 1], // leaf 82
  ["Coupie, Orbuc. Qu’est-ce que tous des monstres", "Coupie, Orbue. Qu’est-ce que tous ces monstres", 1], // leaf 124
  ["Le singe — svinge —", "Le singe — swinge —", 1], // leaf 124
  ["les poings soudés", "les poings solides", 1], // leaf 126
  ["Galdcazun", "Galdeazun", 2], // leaves 129, 135
  ["rioghaehd", "rioghachd", 1], // leaf 138
  ["était emmaillotée, mais", "était emmaillottée, mais", 1], // leaf 146
  ["tords et troque", "tords et croque", 1], // leaf 159
  ["aures, genivis denudatis", "aures, genzivis denudatis", 1], // leaf 170
  ["masca eris, it ridebis", "masca eris, et ridebis", 1], // leaf 170
  ["Liberté, Procès ;", "Liberté, Progrès ;", 1], // leaf 178
  ["chancelier Burlcigh", "chancelier Burleigh", 1], // leaf 192
  ["et au revêts du sixième", "et au revets du sixième", 1], // leaf 204
  ["Madame, en 1595,", "Madame, en 1598,", 1], // leaf 211
  ["Epidium Promontoriuni", "Epidium Promontorium", 1], // leaf 211
  ["comme Orway et", "comme Otway et", 1], // leaf 228
  ["Barlkilphedro entendit", "Barkilphedro entendit", 1], // leaf 235
  ["idylle écluse", "idylle éclose", 1], // leaf 257
  ["Gwvnplaine", "Gwynplaine", 2], // leaf 258
  ["Essayez d’en taire autant", "Essayez d’en faire autant", 1], // leaf 269
  ["se prononçait Soudrie", "se prononçait Soudric", 1], // leaf 288
  ["on prononce Sousouore", "on prononce Sousouorc", 1], // leaf 288
  ["bowling-grcen", "bowling-green", 1], // leaf 290
  ["le serpent qui tenu Ève", "le serpent qui tenta Ève", 1], // leaf 292
  ["ces haines seraient le succès", "ces haines servaient le succès", 1], // leaf 302
  ["Cuthbert Sinipson", "Cuthbert Simpson", 1], // leaf 304
  ["que Pocrius en avait", "que Poerius en avait", 1], // leaf 309
  ["Taciturinior esto", "Taciturnior esto", 1], // leaf 344
  ["Hume, Pricstley", "Hume, Priestley", 1], // leaf 345
  ["Adde augnentim abltinentia cihorum diminutionc. Coiisuctiido hritannka,", "Adde augmentum abstinentiæ ciborum diminutione. Consuetudo britannica,", 1], // leaf 364
  ["Mors ni homagium", "Mors rei homagium", 1], // leaf 364
  ["da diagnosticicum", "da diagnosticum", 1], // leaf 366
  ["au wapentakc.", "au wapentake.", 1], // leaf 367
  ["Hautevile-House, avril 1869.", "Hauteville-House, avril 1869.", 1], // leaf 18
  ["il hippocralisait", "il hippocratisait", 1], // leaf 26
  ["Etcheco jaïma", "Etcheco jaüna", 1], // leaf 89
  ["du docteur repondit", "du docteur répondit", 1], // leaf 110
  ["Male prænictum", "Male præcinctum", 1], // leaf 184
  ["caviaæ vorus", "caviæ vorus", 1], // leaf 248
  ["pas Urusu rursus", "pas Ursus rursus", 1], // leaf 411
  ["Alcoranuss Mahumedis", "Alcoranus Mahumedis", 1], // leaf 440
  ["Lord Baliol, 1506.", "Lord Baliol, 1306.", 1], // leaf 464
  ["Lord Monthegon", "Lord Montbegon", 1], // leaf 464
  ["primus baronctorum", "primus baronetorum", 1], // leaf 464
  ["Hastings, Matihew Aylmor", "Hastings, Matthew Aylmor", 1], // leaf 464
  ["— Ce gardon, votre complice", "— Ce garçon, votre complice", 1], // leaf 430
  ["Fermain Clanciiarlie", "Fermain Clancharlie", 1], // leaf 530
  ["Élisabeth Ferry", "Élisabeth Perry", 1], // leaf 382
  ["Barkilphedro, la stupéfaction", "Barkilphedro, sa stupéfaction", 1], // leaf 385
  ["guimpe de luire", "guimpe de bure", 1], // leaf 406
  ["sa manche. Plus il", "sa manche. Puis il", 1], // leaf 406
  ["une lueur son.", "une lueur sort.", 1], // leaf 418
  ["idées de jeu,", "idées de jeux,", 1], // leaf 436
  ["être sans début", "être sans défaut", 1], // leaf 441
  ["mixte, avant", "mixte, ayant", 1], // leaf 445
  ["arboré en 1715", "arboré en 1713", 1], // leaf 463
  ["sine Prætio", "sine Pretio", 1], // leaf 471
  ["lord Wilham Cowper", "lord William Cowper", 1], // leaf 481
  ["pair en 1705, duquel", "pair en 1703, duquel", 1], // leaf 496
  ["sont leur botte", "sont leur boîte", 1], // leaf 498
  ["se faisait sans complications", "se faisait sans complication", 1], // leaf 546
  // Accents the OCR dropped or set, which its proofreading kept.
  ["de l’autre côte de la rade", "de l’autre côté de la rade", 1], // leaf 56
  ["Le docteur fît un pas", "Le docteur fit un pas", 1], // leaf 110
  ["l’écart se refît entre", "l’écart se refit entre", 1], // leaf 118
  ["Cet homme n’eut pu se", "Cet homme n’eût pu se", 1], // leaf 158
  ["être le « traîner »", "être le « trainer »", 1], // leaf 200
  ["qui ont brise le vaisseau", "qui ont brisé le vaisseau", 1], // leaf 214
  ["Anne fît à l’ambassadeur", "Anne fit à l’ambassadeur", 1], // leaf 234
  ["Lady Josiane fît seulement", "Lady Josiane fit seulement", 1], // leaf 237
  ["Rotulorum du comte de", "Rotulorum du comté de", 1], // leaf 238
  ["monstre fît l’aurore", "monstre fit l’aurore", 1], // leaf 260
  ["d’une gravite tendre", "d’une gravité tendre", 1], // leaf 271
  ["à côte de ce gnome", "à côté de ce gnome", 1], // leaf 272
  ["il a crée le monde", "il a créé le monde", 1], // leaf 294
  ["pensif et refît un plongeon", "pensif et refit un plongeon", 1], // leaf 310
  ["Ursus repondit :", "Ursus répondit :", 1], // leaf 312
  ["fait là pénombre", "fait la pénombre", 1], // leaf 315
  ["avait laisse la parole", "avait laissé la parole", 1], // leaf 375
  ["qu’il fut confronté", "qu’il fût confronté", 1], // leaf 381
  ["poulies qui fît son", "poulies qui fit son", 1], // leaf 409
  ["magnifiquement figure parmi", "magnifiquement figuré parmi", 1], // leaf 459
  ["ceux des comtes et des villes", "ceux des comtés et des villes", 1], // leaf 462
  ["comme fît Marolles", "comme fit Marolles", 1], // leaf 512
  ["Il se fît des demandes", "Il se fit des demandes", 1], // leaf 520
];

/** How many paragraphs reopen with « a quotation the paragraph before leaves open (carryQuotations). */
const REOPENED = 108;

/** U+001F UNIT SEPARATOR, where two paragraphs meet in the text the passages are read back against. */
const SEAM = "\u001F";
/**
 * U+2063 INVISIBLE SEPARATOR, the line break between a title and what it heads, which grouping must not take as a
 * sentence's end (a passage never ends on a title); read back as "\n".
 */
const GLUE = "\u2063";
/**
 * U+2060 WORD JOINER, put before the space after a sentence's end inside a quotation that stands inside another, while
 * the text is grouped: grouping closes and reopens only the outer quotation where a passage cuts it, so the one inside
 * is kept whole in its passage (the sentence rules see no end there), if it is no longer than NESTED_MAX. Read back as
 * nothing.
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
    .replace(/^\s*\|\s*|\s*\|\s*$/g, "")
    .trim()
    .normalize("NFC");

/** The headings of a rendered page, h2 to h5, in order, as headingText gives them. */
const headingsOf = (html) => [...html.matchAll(/<h([2-5])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => ({ level: Number(m[1]), text: headingText(m[2]) }));

/** Folds a heading for comparison: letters and figures only, lower case, without accents. */
const fold = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");

/** The numeral that opens a heading ("IV | la pointe…" → 4), or 0. */
const numeralOf = (text) => Math.max(0, ROMAN.indexOf(text.split(" | ")[0].trim()));

/**
 * The work as [label, pieces] in reading order, from the rendered pages (in the order of PAGES): each piece { text,
 * before } (French spacing set; `before`, what parts it from the piece before: " ", or "\n" for one that starts a
 * line).
 */
export function sectionsOf(pages) {
  if (pages.length !== PAGES.length) throw new Error(`${ID}: ${pages.length} pages`);
  const read = pages.map((page) => renderedText(page.html));
  pinned(
    read.map(({ headings, paragraphs }) => [headings.map(({ title }) => title), paragraphs]),
    PARAGRAPHS_SHA256,
    `${ID}: the Wikisource pages`,
  );
  const fixes = [LONG_S, ...ERRATA, STRAIGHT_APOSTROPHE, SPACED_COMMA];
  const counts = fixes.map(() => 0);
  const correct = (text) =>
    fixes.reduce((out, [from, to], i) => {
      counts[i] += out.split(from).length - 1;
      return out.replaceAll(from, to);
    }, text);
  const sections = [];
  const counted = {}; // chapters met, by part and book
  const preliminaries = [0, 0]; // sections met in each preliminary chapter
  let part = null;
  let book = 0;
  for (const [p, { headings, paragraphs, missingPages }] of read.entries()) {
    const [page] = PAGES[p];
    if (missingPages.length) throw new Error(`${ID}: ${page} lacks ${missingPages.join(", ")}`);
    if (paragraphs.some((paragraph) => typeof paragraph !== "string")) throw new Error(`${ID}: a break in ${page}`);
    const shown = headingsOf(pages[p].html).filter((h) => fold(h.text));
    if (shown.length !== headings.length || shown.some((h, i) => h.level !== headings[i].level || !fold(h.text).endsWith(fold(headings[i].title)))) {
      throw new Error(`${ID}: ${page}'s headings do not read as rendered: ${shown.map((h) => h.text).join(" / ")}`);
    }
    const texts = paragraphs.map(correct);
    if (p === 0) {
      if (headings.length) throw new Error(`${ID}: the preface has headings`);
      sections.push({ label: "Préface", paragraphs: texts });
      continue;
    }
    if (headings[0].index !== 0) throw new Error(`${ID}: text before the first heading of ${page}`);
    let chapter = null;
    let preliminary = 0;
    for (const [h, { level, text }] of shown.entries()) {
      const body = texts.slice(headings[h].index, headings[h + 1]?.index ?? texts.length);
      const head = text.split(" | ");
      const number = numeralOf(text);
      let label = null;
      if (level === 2) {
        part = /^première partie$/i.test(head[0]) ? "Première partie" : /^deuxième partie$/i.test(head[0]) ? "Deuxième partie" : null;
        if (!part) throw new Error(`${ID}: a part headed "${text}"`);
        book = 0;
      } else if (level === 3 && /^LIVRE /.test(head[0])) {
        book += 1;
        if (head[0] !== `LIVRE ${ORDINALS[book - 1]}`) throw new Error(`${ID}: "${text}" is not book ${book} of ${part}`);
      } else if (level === 3 && head[0] === "CONCLUSION") {
        part = "Conclusion";
        book = 0;
      } else if (level === 3 && page === "Deux chapitres préliminaires") {
        // "deux chapitres préliminaires" and the list of the two, then each chapter's numeral over its title.
        if (number) {
          if (number !== preliminary + 1 || head.length !== 2) throw new Error(`${ID}: preliminary chapter "${text}"`);
          preliminary = number;
        } else if (!/^deux chapitres préliminaires$|^I\. URSUS \| II\. LES COMPRACHICOS$/.test(text)) {
          throw new Error(`${ID}: a heading "${text}" in ${page}`);
        }
      } else if (level === 4 && page === "Deux chapitres préliminaires") {
        preliminaries[preliminary - 1] += 1;
        if (number !== preliminaries[preliminary - 1] || head.length !== 1) throw new Error(`${ID}: section "${text}" of preliminary chapter ${preliminary}`);
        label = `Première partie, chapitre préliminaire ${ROMAN[preliminary]}, § ${ROMAN[number]}`;
      } else if (level === 4) {
        const where = part === "Conclusion" ? "Conclusion" : `${part}, livre ${ORDINALS[book - 1].toLowerCase()}`;
        counted[where] = (counted[where] ?? 0) + 1;
        if (number !== counted[where]) throw new Error(`${ID}: chapter "${text}" of ${where} after ${counted[where] - 1}`);
        const subsections = part === "Deuxième partie" && book === 1 ? (SUBSECTIONS[ROMAN[number]] ?? 0) : 0;
        chapter = { label: `${where}, chapitre ${ROMAN[number]}`, subsections, sections: 0 };
        if (!subsections) label = chapter.label;
      } else if (level === 5) {
        if (!chapter?.subsections) throw new Error(`${ID}: a section "${text}" outside a chapter with sections in ${page}`);
        chapter.sections += 1;
        if (number !== chapter.sections || chapter.sections > chapter.subsections) throw new Error(`${ID}: section "${text}" of ${chapter.label}`);
        label = `${chapter.label}, § ${ROMAN[number]}`;
      } else {
        throw new Error(`${ID}: a heading "${text}" in ${page}`);
      }
      if (label) sections.push({ label, paragraphs: body });
      else if (body.length) throw new Error(`${ID}: text under the heading "${text}" in ${page}: "${body[0].slice(0, 60)}"`);
    }
  }
  const met = Object.entries(CHAPTERS).flatMap(([where, books]) =>
    books.map((n, b) => [where === "Conclusion" ? "Conclusion" : `${where}, livre ${ORDINALS[b].toLowerCase()}`, n]),
  );
  for (const [where, n] of met) if (counted[where] !== n) throw new Error(`${ID}: ${where} has ${counted[where]} chapters, not ${n}`);
  if (preliminaries.join() !== PRELIMINARY.join()) throw new Error(`${ID}: the preliminary chapters have ${preliminaries.join(", ")} sections`);
  for (const [i, [from, , times]] of fixes.entries()) {
    if (counts[i] !== times) throw new Error(`${ID}: "${from}" found ${counts[i]} times, not ${times}`);
  }
  const stats = { reopened: 0 };
  const out = sections.map(({ label, paragraphs }) => [label, keepNested(carryQuotations(piecesOf(paragraphs, label), stats), label)]);
  if (stats.reopened !== REOPENED) throw new Error(`${ID}: ${stats.reopened} paragraphs reopen a quotation with «, not ${REOPENED}`);
  return out;
}
/**
 * A section's paragraphs as pieces: the quotations carried on (carryQuotations), verse and lines set apart (a paragraph
 * of several lines, or one of APART) on lines of their own, the prose after them starting a line again, a title glued
 * to what it heads.
 */
function piecesOf(paragraphs, label) {
  const pieces = [];
  let pending = null;
  for (const [i, paragraph] of paragraphs.entries()) {
    const spaced = paragraph.split("\n").map(frenchSpacing).join("\n");
    if (TITLES.includes(paragraph)) {
      if (pending !== null) throw new Error(`${ID}: two titles in a row in ${label}`);
      pending = spaced;
      continue;
    }
    const previous = paragraphs[i - 1];
    const apart = paragraph.includes("\n") || APART.includes(paragraph) || pending !== null || previous?.includes("\n") || APART.includes(previous);
    pieces.push({ text: pending !== null ? `${pending}${GLUE}${spaced}` : spaced, before: pieces.length > 0 && apart ? "\n" : " " });
    pending = null;
  }
  if (pending !== null) throw new Error(`${ID}: ${label} ends on a title`);
  return pieces;
}

/**
 * A section's pieces with their quotations as the corpus reads them: a piece, or a line of one, that opens with « a
 * quotation still open carries it on with the guillemet de suite instead (counted in `stats.reopened`).
 */
function carryQuotations(pieces, stats) {
  let depth = 0;
  return pieces.map((piece) => {
    // A title glued to what it heads (GLUE) ends a line too.
    const text = piece.text
      .split(/(?<=[\n\u2063])/)
      .map((line) => {
        let out = line;
        if (depth > 0 && out.startsWith("«\u202F")) {
          stats.reopened++;
          out = `»${out.slice(1)}`;
        }
        for (const [k, ch] of [...out].entries()) {
          if (ch === "«") depth++;
          else if (ch === "»" && k === 0) depth = Math.max(depth, 1);
          else if (ch === "»") depth = Math.max(0, depth - 1);
        }
        return out;
      })
      .join("");
    return { ...piece, text };
  });
}

/**
 * A section's pieces with each quotation inside another kept whole (JOIN), the quotations tracked over its pieces and
 * lines as carryQuotations leaves them. Throws for an inner quotation longer than NESTED_MAX.
 */
function keepNested(pieces, label) {
  let depth = 0;
  return pieces.map((piece) => {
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
 * The passages of one section read back against its pieces, character by character, whitespace aside: every character
 * of the text must arrive, in order, once, or it throws. Each passage gets the text's own whitespace between its
 * characters (a piece's `before` where two meet, and inside a piece its own spaces and line breaks, GLUE read as one),
 * and the whitespace before it as `joinBefore` where that is not a space. The only characters a passage may add are the
 * guillemets grouping sets where it cuts a quotation: a « at its start and a » at its end, given the narrow no-break
 * space French sets inside them and recorded as `opens` and `closes`.
 */
function readBack(passages, pieces, section) {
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
    let joinBefore = " ";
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
 * One section's pieces as units: each sentence longer than a card cut at its clauses and each fragment joined to a
 * neighbour; throws if anything would be left out, and reads the passages back against the text.
 */
function groupSection(pieces, helpers, section) {
  const onDrop = (text) => {
    throw new Error(`${ID}: "${text.slice(0, 80)}…" in ${section} would be left out`);
  };
  const passages = groupCut(
    pieces.map(({ text }) => text),
    helpers,
    { quoteStyle: "frenchAngle", commas: true, fragments: "before", onDrop },
  );
  return readBack(passages, pieces, section).map((unit) => ({ section, ...unit }));
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Man Who Laughs",
  language: "fr",
  author: "Victor Hugo",
  category: "novels",
  yearLabel: "1869",
  description: "De la nuit de Portland où les comprachicos abandonnent un enfant au visage mutilé jusqu'à la Chambre des lords, Gwynplaine, l'homme qui rit, entre Ursus, Dea l'aveugle et la duchesse Josiane.",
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
