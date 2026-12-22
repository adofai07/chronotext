// The corpus rules that depend on a passage's language: where a passage may end, what markup it must not keep, and
// what a short tale's sections are named. The corpus tests (src/data/books.test.ts) and scripts/check-book.mjs,
// which checks a work before it is in the catalog, both take them from here, so a work that passes one passes the
// other.

/** HTML remnants, editorial NOTE blocks, page/footnote markup. */
const MARKUP = /\[Illustration|\[Footnote|_\w|\{|\}|<\/?[a-z][^>]*>|&(nbsp|amp|quot|lt|gt|#\d+);|\bNOTE \d+\.|\bNOTES?\.—/;
/**
 * What an Aozora Bunko file leaves in a Japanese text that was not cleaned of it: ［＃…］ notes and ※［＃…］
 * characters, 《》 readings and the ｜ before their base, and the colophon (底本：, 入力：, 校正：, 青空文庫).
 * Korean sets titles in 《》, so only Japanese passages are held to it.
 */
const AOZORA = /［＃|《|》|｜|(?:底本|入力|校正)：|青空文庫/;
const JA_MARKUP = new RegExp(`${MARKUP.source}|${AOZORA.source}`);

/** The markup a passage in `lang` must not keep. */
export const markupFor = (lang = "en") => (lang === "ja" ? JA_MARKUP : MARKUP);

// A passage ends a sentence (or a broken-off speech / stage direction), or a clause (; :) where a single sentence
// is longer than a card, in Latin or full-width (CJK) punctuation; closing marks may follow, such as the ） of a
// classical Chinese note after its sentence ("…郡。（良州一作梁州。）"). Japanese also ends a sentence with ‼ and
// the like, or with a closing 」 or 』 and no mark before it (「そうか」), as scripts/lib/chunker.mjs splits it.
const SENTENCE_END = /(?:[.!?…—―;:。！？；：]|\])[\s'"’”」』〉》)）\]*_]*/;
const SENTENCE_END_JA = /(?:[.!?…‥—―;:。！？‼⁇⁈⁉；：」』]|\])[\s'"’”」』〉》)）〕】\]*_]*/;
const COMPLETE = new RegExp(`${SENTENCE_END.source}$`);
const COMPLETE_JA = new RegExp(`${SENTENCE_END_JA.source}$`);
/** Letter sign-offs ("Yours ever,”") are complete as written. */
const SIGN_OFF = /,[’”"]?$/;

/**
 * The end of a sentence or clause in `lang`, unanchored: what endsComplete looks for at the end of a passage. A work
 * module whose passages may also end otherwise (on a verse, on a clause cut at a comma) extends it rather than
 * copying it, as new RegExp(`(?:${sentenceEndFor("ja").source}|、)$`, "u"), and the corpus tests take that rule from
 * their OWN_ENDINGS (check-book from --ends). It leaves out the letter sign-offs endsComplete also accepts.
 */
export const sentenceEndFor = (lang = "en") => (lang === "ja" ? SENTENCE_END_JA : SENTENCE_END);

/** True when a passage in `lang` (trimmed, and outside its code in a code work) ends on a sentence or clause boundary. */
export const endsComplete = (text, lang = "en") => (lang === "ja" ? COMPLETE_JA : COMPLETE).test(text) || SIGN_OFF.test(text);

/**
 * The five stages of the story that name the sections of a short tale with no parts of its own, by language: the
 * English tales' (TALE_STAGES in scripts/build-books.mjs), and the same five in Japanese for a Japanese story.
 */
export const TALE_STAGES = { en: ["Beginning", "Early", "Middle", "Late", "Finale"], ja: ["冒頭", "序盤", "中盤", "終盤", "結末"] };

/** The stages a short tale in `lang` is cited by. */
export const taleStagesFor = (lang = "en") => TALE_STAGES[lang] ?? TALE_STAGES.en;
