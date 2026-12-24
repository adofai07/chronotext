export type SourceCategory =
  | "novels"
  | "series-canons"
  | "plays-epics"
  | "fairy-tales-kids"
  | "memoirs-letters"
  | "history-documents";

export interface Passage {
  id: string;
  /** Strictly increasing global order across the entire book, series, or canon (0, 1, 2, …). */
  orderIndex: number;
  /** Specific book name (e.g. "Genesis", "Acts", "The Hound of the Baskervilles"). */
  bookTitle: string;
  /** Book number within a series or canon (e.g. 1 for Genesis, 44 for Acts). */
  bookNumber?: number;
  /** e.g. "Chapter 14", "Letter 2", "Act III, Scene I", "Book XII", "Acts 9:4–5". */
  chapterOrSection: string;
  /** 0–100 position across the entire work/series/canon, one decimal place. */
  locationPercent: number;
  /** One or more consecutive sentences, verses or dramatic lines (no surrounding context). */
  text: string;
}

/**
 * The language a work's text is in; an interface language shows the works of its languages
 * (LOCALE_LANGUAGES). "lzh" is classical Chinese (漢文), such as 삼국사기, shown in the Korean interface.
 */
export type Language = "en" | "fr" | "de" | "es" | "it" | "cs" | "pl" | "ko" | "ja" | "zh" | "lzh";

/** Where a work's text comes from, shown wherever it is read (a KOGL licence asks for the source). */
export interface WorkCredit {
  /** In the work's interface language ("대통령기록관, 공공누리 제1유형"). */
  text: string;
  /** The source's page, linked from the text. */
  url?: string;
}

/**
 * Why a work's text may hold errors a reader should know of (see scripts/works/README.md), which the interface
 * explains in its own language:
 * - "ocr": read from scans by OCR and corrected, but not proofread by people, so a few words may be wrong;
 * - "ocr-part": part of the text was read so (one constitution's provisions, a preface from a gazette);
 * - "machine-read": the source the work is built from was itself machine-read from page images (NDL's 国会会議録);
 * - "unproofread": a transcription not yet proofread against its printing, known to keep errors.
 * The build refuses any other value.
 */
export type CautionReason = "ocr" | "ocr-part" | "machine-read" | "unproofread";

export interface BookWork {
  id: string;
  /** In the work's own language and script ("Madame Bovary", "吾輩は猫である"). */
  title: string;
  /** For works not in English: the title English readers know ("I Am a Cat"). */
  englishTitle?: string;
  language: Language;
  /** BCP 47 tag for rendering when it is more specific than `language` ("zh-Hant"). */
  langTag?: string;
  author: string;
  category: SourceCategory;
  /** True for multi-book series or canons (the Bible, Sherlock Holmes, the Alice duology). */
  isSeries: boolean;
  yearLabel: string;
  description: string;
  /** The source to credit, for texts whose licence asks for it. */
  credit?: WorkCredit;
  /** Why the text may hold errors: its card shows a warning sign, and the reader and the round explain it. */
  caution?: CautionReason;
  /** Text in Old Hangul (conjoining jamo): every passage is set in the Old Hangul font. */
  oldHangul?: boolean;
  /**
   * The source prints each Hanja in small type after its Hangul reading (월인천강지곡's 주음 layout): every Han
   * character of a passage is set small and raised. The passage text itself carries no markup.
   */
  smallHan?: boolean;
  passages: Passage[];
}

export type TextFormat = "prose" | "verse" | "play" | "code";

/** Catalog manifest entry (generated); the passages themselves are lazy-loaded from `file`. */
export interface WorkMeta extends Omit<BookWork, "passages"> {
  /** How passages are laid out: running prose, numbered verses, dramatic speeches, or prose with code. */
  format: TextFormat;
  passageCount: number;
  /** The passages the build cut the work into, before any were merged (verbatim repeats, the boundary review). */
  unitCount: number;
  bookCount: number;
  /** Constituent book titles, in order. */
  books: string[];
  /**
   * Each book's language, in the order of `books`, listed when a book's is not the work's (the 漢文 훈민정음 해례본
   * in a Korean work): the corpus tests judge its passages' lengths by it. The text is rendered as the work's.
   */
  bookLanguages?: Language[];
  /** Path under the site root, e.g. "books/hamlet.json". */
  file: string;
  /** Size of the compact JSON file in bytes. */
  bytes: number;
}

/**
 * Compact on-disk format written by scripts/build-books.mjs.
 * `sections[i] = [bookIndex, label]`; `passages[i] = [sectionIndex, locationPercent, text, suffix?]`
 * where the citation is `label + suffix` (the Bible stores "Acts 9:" + "4–5") and orderIndex = i.
 */
export interface CompactWork {
  v: 1;
  id: string;
  books: string[];
  sections: Array<[bookIndex: number, label: string]>;
  passages: Array<[sectionIndex: number, locationPercent: number, text: string, suffix?: string]>;
}

export const LANGUAGE_LABELS: Record<Language, string> = {
  en: "English",
  fr: "French",
  de: "German",
  es: "Spanish",
  it: "Italian",
  cs: "Czech",
  pl: "Polish",
  ko: "Korean",
  ja: "Japanese",
  zh: "Chinese",
  lzh: "Classical Chinese",
};

export const CATEGORY_LABELS: Record<SourceCategory, string> = {
  novels: "Novels",
  "series-canons": "Series & Canons",
  "plays-epics": "Plays & Poetry",
  "fairy-tales-kids": "Fairy Tales & Kids",
  "memoirs-letters": "Memoirs & Letters",
  "history-documents": "History & Documents",
};
