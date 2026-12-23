// The corpus rules that depend on a passage's language: where a passage may end, what markup it must not keep, which
// quotation marks of its own it must pair, and what a short tale's sections are named. The corpus tests
// (src/data/books.test.ts) and scripts/check-book.mjs, which checks a work before it is in the catalog, both take them
// from here, so a work that passes one passes the other.

import { continuesAngle } from "./chunker.mjs";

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

/** The markup a passage in `lang` must not keep. */
export const markupFor = (lang = "en") => (lang === "ja" ? JA_MARKUP : lang === "es" ? ES_MARKUP : MARKUP);

// A passage ends a sentence (or a broken-off speech / stage direction), or a clause (; :) where a single sentence
// is longer than a card, in Latin or full-width (CJK) punctuation; closing marks may follow, such as the ） of a
// classical Chinese note after its sentence ("…郡。（良州一作梁州。）"). Japanese also ends a sentence with ‼ and
// the like, or with a closing 」 or 』 and no mark before it (「そうか」), as scripts/lib/chunker.mjs splits it.
// Spanish ends one as English does, with » among the closing marks («¡Vamos!»), and the dash that closes an
// incise among them too, where a print sets it after the mark (—¿Quién es?—preguntó).
const SENTENCE_END = /(?:[.!?…—―;:。！？；：]|\])[\s'"’”」』〉》)）\]*_]*/;
const SENTENCE_END_JA = /(?:[.!?…‥—―;:。！？‼⁇⁈⁉；：」』]|\])[\s'"’”」』〉》)）〕】\]*_]*/;
const SENTENCE_END_ES = /(?:[.!?…—―;:。！？；：]|\])[\s'"’”»—」』〉》)）\]*_]*/;
const COMPLETE = new RegExp(`${SENTENCE_END.source}$`);
const COMPLETE_JA = new RegExp(`${SENTENCE_END_JA.source}$`);
const COMPLETE_ES = new RegExp(`${SENTENCE_END_ES.source}$`);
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
 * The end of a sentence or clause in `lang`, unanchored: what endsComplete looks for at the end of a passage. A work
 * module whose passages may also end otherwise (on a verse, on a clause cut at a comma) extends it rather than
 * copying it, as new RegExp(`(?:${sentenceEndFor("ja").source}|、)$`, "u"), and the corpus tests take that rule from
 * their OWN_ENDINGS (check-book from --ends). It leaves out the letter sign-offs endsComplete also accepts.
 */
export const sentenceEndFor = (lang = "en") => (lang === "ja" ? SENTENCE_END_JA : lang === "es" ? SENTENCE_END_ES : SENTENCE_END);

/** True when a passage in `lang` (trimmed, and outside its code in a code work) ends on a sentence or clause boundary. */
export const endsComplete = (text, lang = "en") =>
  lang === "es" ? COMPLETE_ES.test(text) || SIGN_OFF_ES.test(text) : (lang === "ja" ? COMPLETE_JA : COMPLETE).test(text) || SIGN_OFF.test(text);

/**
 * True when a Spanish passage leaves a «» quotation unpaired. A comillas de seguir, the » that carries a quotation on
 * over several paragraphs («… / »… / »…»), reopens the quotation where none is open, as English reopens “ on each
 * paragraph, and is part of it where one is: scripts/lib/chunker.mjs tells it from a closing mark (continuesAngle) and
 * tracks the quotation by it when it cuts, so the check reads the marks as the cut did.
 */
function anglesUnpaired(text) {
  let depth = 0;
  for (const { 0: mark, index } of text.matchAll(/[«»]/g)) {
    if (mark === "«") depth++;
    else if (continuesAngle(text, index)) depth = Math.max(depth, 1);
    else if (--depth < 0) return true;
  }
  return depth !== 0;
}

/**
 * True when a passage in `lang` leaves unpaired the quotation marks of its own language that are not counted in
 * every language's passages (the corpus tests and check-book count “” "" 「」 『』 in all of them): «» in Spanish.
 */
export const quotesUnpaired = (text, lang = "en") => lang === "es" && anglesUnpaired(text);

/**
 * The five stages of the story that name the sections of a short tale with no parts of its own, by language: the
 * English tales', and the same five positions in Japanese and in Spanish for a story in either. The built-in "tale"
 * and "playset" kinds of scripts/build-books.mjs take them from here by the work's language.
 */
export const TALE_STAGES = {
  en: ["Beginning", "Early", "Middle", "Late", "Finale"],
  ja: ["冒頭", "序盤", "中盤", "終盤", "結末"],
  es: ["Comienzo", "Primera parte", "Mitad", "Última parte", "Final"],
};

/** The stages a short tale in `lang` is cited by. */
export const taleStagesFor = (lang = "en") => TALE_STAGES[lang] ?? TALE_STAGES.en;
