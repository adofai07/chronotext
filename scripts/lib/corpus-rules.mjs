// The corpus rules that depend on a passage's language: where a passage may end, what markup it must not keep, which
// quotation marks of its own it must pair (and how German pairs its “), what spacing its typography sets (French), and
// what a short tale's sections are named. The corpus tests (src/data/books.test.ts) and scripts/check-book.mjs, which
// checks a work before it is in the catalog, both take them from here, so a work that passes one passes the other.

import { continuesAngle } from "./chunker.mjs";
import { frenchSpacingFault } from "./french-spacing.mjs";

/** HTML remnants, editorial NOTE blocks, page/footnote markup. */
const MARKUP = /\[Illustration|\[Footnote|_\w|\{|\}|<\/?[a-z][^>]*>|&(nbsp|amp|quot|lt|gt|#\d+);|\bNOTE \d+\.|\bNOTES?\.—/;
/**
 * What an Aozora Bunko file leaves in a Japanese text that was not cleaned of it: ［＃…］ notes and ※［＃…］
 * characters, 《》 readings and the ｜ before their base, and the colophon (底本：, 入力：, 校正：, 青空文庫).
 * Korean sets titles in 《》, so only Japanese passages are held to it.
 */
const AOZORA = /［＃|《|》|｜|(?:底本|入力|校正)：|青空文庫/;
const JA_MARKUP = new RegExp(`${MARKUP.source}|${AOZORA.source}`);
/**
 * What a Spanish text from Project Gutenberg or Wikisource leaves that was not cleaned of it, beyond what MARKUP
 * already finds there (Wikisource's {{templates}} and <ref> tags, Gutenberg's _italics_): Gutenberg's
 * [Ilustración: …] and [Nota: …] blocks, its footnote anchors ([12]) and transcriber's notes (Nota del
 * transcriptor, Notas de transcripción), and its name in Spanish (the English one is boilerplate to both checks);
 * Wikisource's [[links]]. Not its ''italics'', which scripts/works/ko/_wikisource.mjs drops: Gutenberg's Quijote
 * sets '' as a quotation mark (280 times).
 */
const SPANISH_SOURCES = /\[Ilustraci[óo]n|\[Nota|\[\d+\]|[Nn]otas? de(?:l)? [Tt]ranscri|Proyecto Gutenberg|\[\[|\]\]/;
const ES_MARKUP = new RegExp(`${MARKUP.source}|${SPANISH_SOURCES.source}`);
/**
 * What a German or a French text from Project Gutenberg or Wikisource leaves that was not cleaned of it, beyond what
 * MARKUP finds: Gutenberg's name in the language (Projekt Gutenberg, Projet Gutenberg), its transcribers' notes
 * (Anmerkung zur Transkription; Note du transcripteur, Notes de transcription), its footnote blocks ([Fußnote …],
 * [Note …]) and anchors ([12]), and Wikisource's [[links]].
 */
const GERMAN_SOURCES = /Projekt Gutenberg|Anmerkung(?:en)? zur Transkription|\[Fußnote|\[\d+\]|\[\[|\]\]/;
const FRENCH_SOURCES = /Projet Gutenberg|[Nn]otes? d[eu] (?:la )?transcri|\[Note|\[\d+\]|\[\[|\]\]/;
const DE_MARKUP = new RegExp(`${MARKUP.source}|${GERMAN_SOURCES.source}`);
const FR_MARKUP = new RegExp(`${MARKUP.source}|${FRENCH_SOURCES.source}`);
const MARKUP_BY_LANGUAGE = { ja: JA_MARKUP, es: ES_MARKUP, de: DE_MARKUP, fr: FR_MARKUP };

/** The markup a passage in `lang` must not keep. */
export const markupFor = (lang = "en") => MARKUP_BY_LANGUAGE[lang] ?? MARKUP;

// A passage ends a sentence (or a broken-off speech / stage direction), or a clause (; :) where a single sentence
// is longer than a card, in Latin or full-width (CJK) punctuation; closing marks may follow, such as the ） of a
// classical Chinese note after its sentence ("…郡。（良州一作梁州。）"). Japanese also ends a sentence with ‼ and
// the like, or with a closing 」 or 』 and no mark before it (「そうか」), as scripts/lib/chunker.mjs splits it.
// Spanish ends one as English does, with » among the closing marks («¡Vamos!»), and the dash that closes an
// incise among them too, where a print sets it after the mark (—¿Quién es?—preguntó). German closes with its “ ‘ « ‹
// too („Komm!“, »Komm!«), the ‟ ‛ some prints close „ ‚ with, and the Swiss » ›; French with » and › behind the
// no-break space it sets before them (« Viens ! »), which \s holds.
const SENTENCE_END = /(?:[.!?…—―;:。！？；：]|\])[\s'"’”」』〉》)）\]*_]*/;
const SENTENCE_END_JA = /(?:[.!?…‥—―;:。！？‼⁇⁈⁉；：」』]|\])[\s'"’”」』〉》)）〕】\]*_]*/;
const SENTENCE_END_ES = /(?:[.!?…—―;:。！？；：]|\])[\s'"’”»—」』〉》)）\]*_]*/;
const SENTENCE_END_DE = /(?:[.!?…—―;:]|\])[\s'"’”“‘‟‛«‹»›)\]*_]*/;
const SENTENCE_END_FR = /(?:[.!?…—―;:]|\])[\s'"’”»›)\]*_]*/;
const SENTENCE_ENDS = { ja: SENTENCE_END_JA, es: SENTENCE_END_ES, de: SENTENCE_END_DE, fr: SENTENCE_END_FR };
const COMPLETE = new RegExp(`${SENTENCE_END.source}$`);
const COMPLETE_JA = new RegExp(`${SENTENCE_END_JA.source}$`);
const COMPLETE_ES = new RegExp(`${SENTENCE_END_ES.source}$`);
const COMPLETE_DE = new RegExp(`${SENTENCE_END_DE.source}$`);
const COMPLETE_FR = new RegExp(`${SENTENCE_END_FR.source}$`);
/** Letter sign-offs ("Yours ever,”") are complete as written. */
const SIGN_OFF = /,[’”"]?$/;
/**
 * A Spanish passage that ends in a comma is complete only where its last line is a letter's closing line, the one
 * before the signature ("Queda de usted su afectísimo amigo,", "Soy de S. S. muy atento servidor,»"): a short line
 * of its own, opening with a capital, in which the writer signs as the reader's friend, servant or kin. Any other
 * comma ending is a cut inside a sentence, such as groupCut (scripts/works/es/_long-sentences.mjs) makes where a
 * sentence is longer than a card, and the corpus tests count it as one: the Spanish works cut many such sentences,
 * so a comma alone (as SIGN_OFF has it) would hide their cuts.
 */
const SIGN_OFF_ES =
  /(?:^|\n)(?=[«“"]?\p{Lu})[^\n]{0,60}\b(?:[Aa]mig[oa]s?|[Ss]ervidor(?:a|es)?|[Aa]fectísim[oa]s?|[Aa]tent[oa]s?|[Hh]erman[oa]s?|[Hh]ij[oa]s?|[Ss]uy[oa]s?|[Tt]uy[oa]s?|[Vv]uestr[oa]s?)\b[^\n]{0,20},[’”"»]?$/u;
/**
 * The same for German and French: a letter's closing line, short, of its own and opening with a capital, in which the
 * writer gives themselves to the reader with a possessive and signs as the reader's friend, servant, son, brother …,
 * or as devoted, faithful or obedient ("Dein treuer Freund,", "Ihr ergebenster Diener,", "Ihr ganz ergebenster,";
 * "Votre ami dévoué,", "Ton frère affectionné,", "Votre très humble serviteur,", "Votre tout dévoué,"). The line must
 * end on that word, or on the one word after it (French sets its adjective after the noun), with no comma between the
 * possessive and it: a line of verse a cut ends on holds a possessive, a "Freund" or a "fils" often enough ("Ihr guten
 * Herrn, ihr schönen Frauen,", "Grau, theurer Freund, ist alle Theorie,", "Votre devoir ici n'a point dû vous
 * conduire,", "D'un père à qui je fus dévoué dès l'enfance,"), but seldom ends on such a pair. German capitalises the
 * possessive of a letter (Dein, Ihr, Euer) wherever it stands, French only at a line's start. Words are bounded by
 * letters, not by \b, which knows no é or ß. Any other comma ending is a cut inside a sentence.
 */
const SIGN_OFF_DE =
  /(?:^|\n)(?=[„»“«"]?\p{Lu})[^\n]{0,40}?(?<!\p{L})(?:Dein|Ihr|Euer|Eur)(?:e[rsnm]?)?(?:\s+[\p{L}’']+){0,3}?\s+(?:Freund(?:in)?|Diener(?:in)?|Sohn|Bruder|Tochter|Schwester|[Ee]rgeben\p{L}*|[Tt]reu\p{L}*|[Gg]ehorsam\p{L}*)(?:\s+\p{L}+)?,[“”"«»]?$/u;
const SIGN_OFF_FR =
  /(?:^|\n)(?=(?:[«“"][\u00A0\u202F ]?)?\p{Lu})[^\n]{0,40}?(?<!\p{L})(?:[Vv]otre|[Tt]on|[Tt]a)(?:\s+[\p{L}’'-]+){0,5}?\s+(?:amie?|serviteur|servante|fils|frère|dévouée?|affectionnée?|respectueu(?:x|se)|obéissante?)(?:\s+[\p{L}-]+)?,(?:[\u00A0\u202F]?[”"»])?$/u;

/**
 * The end of a sentence or clause in `lang`, unanchored: what endsComplete looks for at the end of a passage. A work
 * module whose passages may also end otherwise (on a verse, on a clause cut at a comma) extends it rather than
 * copying it, as new RegExp(`(?:${sentenceEndFor("ja").source}|、)$`, "u"), and the corpus tests take that rule from
 * their OWN_ENDINGS (check-book from --ends). It leaves out the letter sign-offs endsComplete also accepts.
 */
export const sentenceEndFor = (lang = "en") => SENTENCE_ENDS[lang] ?? SENTENCE_END;

/** What ends a passage in each language that does not take any comma for a letter's sign-off: its end, its sign-off. */
const COMPLETE_SIGNED = { es: [COMPLETE_ES, SIGN_OFF_ES], de: [COMPLETE_DE, SIGN_OFF_DE], fr: [COMPLETE_FR, SIGN_OFF_FR] };

/** True when a passage in `lang` (trimmed, and outside its code in a code work) ends on a sentence or clause boundary. */
export const endsComplete = (text, lang = "en") => {
  const signed = COMPLETE_SIGNED[lang];
  if (signed) return signed[0].test(text) || signed[1].test(text);
  return (lang === "ja" ? COMPLETE_JA : COMPLETE).test(text) || SIGN_OFF.test(text);
};

/**
 * True when a Spanish passage leaves a «» quotation unpaired. A comillas de seguir, the » that carries a quotation on
 * over several paragraphs («… / »… / »…»), reopens the quotation where none is open, as English reopens “ on each
 * paragraph, and is part of it where one is: scripts/lib/chunker.mjs tells it from a closing mark (continuesAngle) and
 * tracks the quotation by it when it cuts, so the check reads the marks as the cut did. French (`lang` "fr") reads its
 * « » the same way, its guillemet de suite set with a space after it (continuesAngle with "fr").
 */
function anglesUnpaired(text, lang = "es") {
  let depth = 0;
  for (const { 0: mark, index } of text.matchAll(/[«»]/g)) {
    if (mark === "«") depth++;
    else if (continuesAngle(text, index, lang)) depth = Math.max(depth, 1);
    else if (--depth < 0) return true;
  }
  return depth !== 0;
}

/** True when `text` closes a quotation of `open` and `close` it never opened, or leaves one open. */
function pairUnbalanced(text, open, close) {
  let depth = 0;
  for (const mark of text) {
    if (mark === open) depth++;
    else if (mark === close && --depth < 0) return true;
  }
  return depth !== 0;
}

/**
 * The way German `text` sets its guillemets: [opening, closing]. German sets them »…«, a Swiss or French-trained print
 * «…», and the marks say which by where they stand: an opening mark comes before a word, a closing one after a word
 * or a mark and before a space or a mark (»Komm!« sagte er; «Komm!» sagte er), and one set against a dash says it by
 * its other side: an opening mark opens a word before the dash, a closing one comes after the dash before a space or a
 * mark («— Hätte mir das ein Mensch … —» Hier wurde, in Der goldne Topf). Where the marks say neither, the German way.
 */
function guillemetsOf(text) {
  const count = (re) => (text.match(new RegExp(re, "gu")) ?? []).length;
  const opensBefore = (mark) => count(`${mark}(?=[\\p{L}\\p{N}])|(?<=^|\\s)${mark}(?=[—–])`);
  const closesAfter = (mark) => count(`(?<=[\\p{L}\\p{N}.,;:!?…—–])${mark}(?![\\p{L}\\p{N}])`);
  return opensBefore("«") + closesAfter("»") > opensBefore("»") + closesAfter("«") ? ["«", "»"] : ["»", "«"];
}

/**
 * True when German `text` leaves a guillemet quotation unpaired, its guillemets read the way it sets them
 * (guillemetsOf). The single marks a quotation inside another is set in (‚‘, ›‹) are not counted, as no language's
 * are: groupProse closes and reopens only the quotation of the work's own style where a passage cuts it, so a cut
 * inside an inner one (Der Stechlin's ‚…‘ inside „…“) is the module's to settle.
 */
const germanUnpaired = (text) => pairUnbalanced(text, ...guillemetsOf(text));

/**
 * True when a passage in `lang` leaves unpaired the quotation marks of its own language that are not counted in
 * every language's passages (the corpus tests and check-book count "" 「」 『』 in all of them, and “” by
 * curlyUnpaired): «» in Spanish, « » in French, and the guillemets either way round in German.
 */
export const quotesUnpaired = (text, lang = "en") =>
  lang === "es" || lang === "fr" ? anglesUnpaired(text, lang) : lang === "de" ? germanUnpaired(text) : false;

/**
 * True when a passage in `lang` leaves its double curly quotation marks unpaired. In every language but German, the
 * corpus tests and check-book count “ against ”. German closes „ with “ (and in some prints with ” or ‟), and may quote
 * in English marks too, so there a “ closes the „ open before it and opens a quotation where none is, a ” or ‟ closes
 * either, and every one must close in the passage.
 */
export function curlyUnpaired(text, lang = "en") {
  if (lang !== "de") return (text.match(/“/g) ?? []).length !== (text.match(/”/g) ?? []).length;
  const open = [];
  for (const mark of text.match(/[„“”‟]/g) ?? []) {
    if (mark === "„") open.push(mark);
    else if (mark === "“" && open.at(-1) === "„") open.pop();
    else if (mark === "“") open.push(mark);
    else if (open.pop() === undefined) return true;
  }
  return open.length !== 0;
}

/**
 * Where a passage in `lang` departs from the spacing its language's typography sets, as { index, found, expected }, or
 * null. French alone has such a rule: the spaces before its high marks and inside its guillemets, which a French module
 * sets when it loads a source (frenchSpacing in scripts/lib/french-spacing.mjs), since the sentence rules, the
 * quotation tracking and quotesUnpaired read the marks by them. A French work loaded without it still passes every other
 * check (its « » pair, its passages end on sentences), but its typography is not the corpus's, and a spaced source is
 * misread (« Viens ! » Il partit. stays one sentence), so the corpus tests and check-book hold every French passage to
 * it (frenchSpacingFault).
 */
export const spacingFault = (text, lang = "en") => (lang === "fr" ? frenchSpacingFault(text) : null);

/**
 * The five stages of the story that name the sections of a short tale with no parts of its own, by language: the
 * English tales', and the same five positions in Japanese, Spanish, German and French for a story in any of them. The
 * built-in "tale" and "playset" kinds of scripts/build-books.mjs take them from here by the work's language.
 */
export const TALE_STAGES = {
  en: ["Beginning", "Early", "Middle", "Late", "Finale"],
  ja: ["冒頭", "序盤", "中盤", "終盤", "結末"],
  es: ["Comienzo", "Primera parte", "Mitad", "Última parte", "Final"],
  de: ["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"],
  fr: ["Début", "Première partie", "Milieu", "Dernière partie", "Fin"],
};

/** The stages a short tale in `lang` is cited by. */
export const taleStagesFor = (lang = "en") => TALE_STAGES[lang] ?? TALE_STAGES.en;
