// The corpus rules that depend on a passage's language: where a passage may end, and what markup it must not
// keep. The corpus tests (src/data/books.test.ts) and scripts/check-book.mjs, which checks a work before it is in
// the catalog, both take them from here, so a work that passes one passes the other.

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
const COMPLETE = /(?:[.!?…—―;:。！？；：]|\])[\s'"’”」』〉》)）\]*_]*$/;
const COMPLETE_JA = /(?:[.!?…‥—―;:。！？‼⁇⁈⁉；：」』]|\])[\s'"’”」』〉》)）〕】\]*_]*$/;
/** Letter sign-offs ("Yours ever,”") are complete as written. */
const SIGN_OFF = /,[’”"]?$/;

/** True when a passage in `lang` (trimmed, and outside its code in a code work) ends on a sentence or clause boundary. */
export const endsComplete = (text, lang = "en") => (lang === "ja" ? COMPLETE_JA : COMPLETE).test(text) || SIGN_OFF.test(text);
