// Per-language settings shared by the book build and the corpus tests.

/**
 * How long a passage is, relative to English, for the same amount of reading: Korean packs about
 * as much into 0.75 of the characters. It packs more into a character than English, though less than
 * the 0.6 it started at assumed: at 0.6, Korean blocks read about 25% shorter than English ones.
 * Classical Chinese (lzh, 漢文) is denser still: a Han character is a word, carrying about three Hangul
 * syllables' worth (0.75 / 3 = 0.25), and the text is read slowly; less would leave the smallest
 * budgets (minKeep 40 → 10) too short to place. Japanese (ja) mixes kanji, each a word or most of one,
 * with kana, which spell its endings and particles much as Hangul does, so it falls between the two: half
 * the English characters (0.5) is a first estimate, to be checked against its built blocks as Korean's was.
 * Spanish (es) takes more characters than English to say the same thing, about 10–15% more in translations
 * either way: its words are longer (gender and number endings, verb endings that carry person and tense), and
 * it spells out with prepositions and articles what English packs into compounds (la casa de mi padre, my
 * father's house). 1.1, the low end, is a first estimate, to be checked against its built blocks as Korean's was.
 * German (de) and French (fr) take a little more than English: measured on works and their English translations,
 * German ran 1.02–1.03 times the English characters and French 0.99–1.14. 1.05 for both is a first estimate, to be
 * checked against their built blocks as Korean's was.
 * Every character budget (passage targets, card caps, review merges) is multiplied by it.
 */
export const LANGUAGE_SCALE = { en: 1, ko: 0.75, lzh: 0.25, ja: 0.5, es: 1.1, de: 1.05, fr: 1.05 };

export const scaleFor = (lang = "en") => LANGUAGE_SCALE[lang] ?? 1;

/** A character budget for a language, rounded to whole characters. */
export const scaled = (chars, lang = "en") => Math.round(chars * scaleFor(lang));

/**
 * What joins two sentences, or two blocks of running text, in a language. Classical Chinese puts no
 * space between sentences (學而時習之，不亦說乎。有朋自遠方來，不亦樂乎。), so it joins with "", and so does
 * Japanese (吾輩は猫である。名前はまだ無い。). The paragraphs of a Japanese block run together the same way
 * (…と言った。「行こう」), since a space between them would be one that no Japanese text has. Every other language
 * joins with a space: English, Korean, and Spanish, German and French, whose sentences and paragraphs are set apart as
 * English ones are.
 */
export const SENTENCE_JOINER = { lzh: "", ja: "" };

export const joinerFor = (lang = "en") => SENTENCE_JOINER[lang] ?? " ";

/**
 * The units of a book in another language than its work's (a book's `language`, such as the 漢文 해례본 in a
 * Korean work): each carries that language as `lang`, so the build judges its blocks by that language's budgets
 * (verbatim repeats, the boundary review), and a `joinBefore` (its own, else the language's joiner), so a merge
 * joins it as its own language does rather than with the work's `joiner`. A book in the work's language comes
 * back as it is.
 */
export const withLanguage = (units, lang, workLang) =>
  lang === workLang ? units : units.map((unit) => ({ ...unit, lang, joinBefore: unit.joinBefore ?? joinerFor(lang) }));

/**
 * One Old Hangul syllable as a reader counts it: conjoining jamo (L+ V+ T*, the choseong filler U+115F among the
 * leads), or a modern syllable with any old finals after it, each with its tone mark (방점 〮 〯).
 */
export const OLD_SYLLABLE = /(?:[ᄀ-ᅟꥠ-ꥼ]+[ᅠ-ᆧힰ-ퟆ]+|[가-힣])[ᆨ-ᇿퟋ-ퟻ]*[〮〯]?/g;

/**
 * A passage's length in characters, as the corpus tests and check-book judge it: UTF-16 code units, except in an
 * Old Hangul work (`oldHangul`), where a syllable is one character however many jamo spell it and a tone mark is
 * none, as a reader counts them (in code units, 한중록's passages are 16% longer).
 */
export const readerLength = (text, oldHangul = false) => (oldHangul ? text.replace(OLD_SYLLABLE, "가").length : text.length);
