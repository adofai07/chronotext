// Per-language settings shared by the book build and the corpus tests.

/**
 * How long a passage is, relative to English, for the same amount of reading: Korean packs about
 * as much into 0.6 of the characters. Every character budget (passage targets, card caps, review
 * merges) is multiplied by it.
 */
export const LANGUAGE_SCALE = { en: 1, ko: 0.6 };

export const scaleFor = (lang = "en") => LANGUAGE_SCALE[lang] ?? 1;

/** A character budget for a language, rounded to whole characters. */
export const scaled = (chars, lang = "en") => Math.round(chars * scaleFor(lang));
