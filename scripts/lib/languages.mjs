// Per-language settings shared by the book build and the corpus tests.

/**
 * How long a passage is, relative to English, for the same amount of reading: Korean packs about
 * as much into 0.6 of the characters. Classical Chinese (lzh, 漢文) is denser still: a Han character
 * is a word, carrying about three Hangul syllables' worth (0.6 / 3 = 0.2). It starts at 0.25, a
 * little above that, since the text is read slowly and the smallest budgets (minKeep 40 → 10) would
 * otherwise leave passages too short to place. Every character budget (passage targets, card caps,
 * review merges) is multiplied by it.
 */
export const LANGUAGE_SCALE = { en: 1, ko: 0.6, lzh: 0.25 };

export const scaleFor = (lang = "en") => LANGUAGE_SCALE[lang] ?? 1;

/** A character budget for a language, rounded to whole characters. */
export const scaled = (chars, lang = "en") => Math.round(chars * scaleFor(lang));

/**
 * What joins two sentences, or two blocks of running text, in a language. Classical Chinese puts no
 * space between sentences (學而時習之，不亦說乎。有朋自遠方來，不亦樂乎。), so it joins with "".
 */
export const SENTENCE_JOINER = { lzh: "" };

export const joinerFor = (lang = "en") => SENTENCE_JOINER[lang] ?? " ";
