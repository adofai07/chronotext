// Builds the full-text catalog from Project Gutenberg.
//
//   npm run build:books              # fetch (cached in .cache/gutenberg) and rebuild everything
//   npm run build:books -- --refresh # ignore the download cache
//   npm run build:books -- --only=hamlet,kjv-bible
//   npm run build:books -- --verbose  # print each work's first and last passage
//   npm run build:books -- --only=x --no-catalog  # write x's book file only, leave the catalog alone
//
// Outputs public/books/<id>.json (compact, lazy-loaded by the app) and src/data/catalog.ts (manifest).
// Work modules live in scripts/works/<language>/<id>.mjs, English ones in scripts/works/en (see scripts/works/README.md).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { detectQuoteStyle, groupPlayLines, groupProse, groupVerses, markVerseQuotes, quoteVersePassage, renderUnits, splitSentences } from "./lib/chunker.mjs";
import { OMITTED_VERSES } from "./lib/canon.mjs";
import { mergeRepeats, repeatKey, speechSeams } from "./lib/repeats.mjs";
import { LANGUAGE_SCALE, joinerFor, scaled, withLanguage } from "./lib/languages.mjs";
import { MERGED_MAX, applyReviews, loadReviews } from "./lib/review.mjs";
import { applyPlacements, loadPlacements } from "./lib/placement.mjs";
import { containsBoilerplate, extractSubStory } from "./lib/gutenberg.mjs";
import { gutenbergUrls } from "./lib/sources/gutenberg.mjs";
import { taleStagesFor } from "./lib/corpus-rules.mjs";
import { asGutenbergText, commissionChapterToText } from "./lib/html.mjs";
import { PLAY_LINE_MAX, parseBible, parseBibleJson, parseLetters, parsePlay, parseProse, parseSpeeches, romanToInt, titleCase } from "./lib/parsers.mjs";
import { parseBookOfMormon, parseOpinions, parsePep, parseSpacelog, parseStateOfTheUnion, pepHeader } from "./lib/sources.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CACHE_DIR = resolve(ROOT, ".cache/gutenberg");
const WEB_CACHE_DIR = resolve(ROOT, ".cache/web");
const OUT_DIR = resolve(ROOT, "public/books");
const REVIEW_UNITS = resolve(ROOT, ".cache/review/units");
// The review answers the build applies. REVIEW_ANSWERS_DIR points it at a copy instead, so that two builds compared
// with each other (before and after a change to the code) apply the same answers while a review is still adding some.
const REVIEW_ANSWERS = process.env.REVIEW_ANSWERS_DIR ? resolve(process.env.REVIEW_ANSWERS_DIR) : resolve(ROOT, ".cache/review");
const reviews = loadReviews(resolve(REVIEW_ANSWERS, "boundaries.jsonl"));
const reviewStats = { merged: 0, missing: 0 };
const PLACEMENT_UNITS = resolve(ROOT, ".cache/review/placement-units");
const placements = loadPlacements(resolve(REVIEW_ANSWERS, "placements.jsonl"));
const placementStats = { merged: 0, missing: 0 };
const CATALOG_FILE = resolve(ROOT, "src/data/catalog.ts");
const MANIFEST_FILE = resolve(OUT_DIR, "manifest.json");

const args = process.argv.slice(2);
const refresh = args.includes("--refresh");
const verbose = args.includes("--verbose");
const only = args.find((a) => a.startsWith("--only="))?.slice(7).split(",");
const writeCatalog = !args.includes("--no-catalog");

// ── Heading helpers ───────────────────────────────────────────────────────────
const romanChapter = (re) => ({ re, label: (m) => `Chapter ${romanToInt(m[1])}` });
const numberChapter = (re) => ({ re, label: (m) => `Chapter ${Number(m[1])}` });

// Alice: drop chapter subtitles and a Gutenberg editorial aside.
const ALICE_PROSE = {
  headings: [romanChapter(/^\s*CHAPTER ([IVXL]+)\.\s*$/)],
  subtitles: true,
  prepare: (text) => text.replace(/\[later editions continued as follows\s*/g, "").replace(/\]/g, ""),
};

// Cardinal and ordinal number words used in book/volume headings ("BOOK FIFTEEN", "BOOK FIRST").
const NUMBER_WORDS = [
  ["ONE", "FIRST"], ["TWO", "SECOND"], ["THREE", "THIRD"], ["FOUR", "FOURTH"], ["FIVE", "FIFTH"],
  ["SIX", "SIXTH"], ["SEVEN", "SEVENTH"], ["EIGHT", "EIGHTH"], ["NINE", "NINTH"], ["TEN", "TENTH"],
  ["ELEVEN", "ELEVENTH"], ["TWELVE", "TWELFTH"], ["THIRTEEN", "THIRTEENTH"], ["FOURTEEN", "FOURTEENTH"],
  ["FIFTEEN", "FIFTEENTH"], ["SIXTEEN", "SIXTEENTH"], ["SEVENTEEN", "SEVENTEENTH"], ["EIGHTEEN", "EIGHTEENTH"],
  ["NINETEEN", "NINETEENTH"], ["TWENTY", "TWENTIETH"],
];
const TENS = { TWENTY: 20, THIRTY: 30, FORTY: 40 };
const wordToInt = (word) => NUMBER_WORDS.findIndex((forms) => forms.includes(word.toUpperCase())) + 1;
/** "TWENTY-FIRST" → 21, "TENTH" → 10. */
const ordinalToInt = (word) => {
  const [tens, unit] = word.toUpperCase().split("-");
  return unit ? (TENS[tens] ?? 0) + wordToInt(unit) : wordToInt(tens);
};
const intToRoman = (n) =>
  [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]].reduce((out, [value, numeral]) => {
    while (n >= value) {
      out += numeral;
      n -= value;
    }
    return out;
  }, "");
const romanWord = (word) => intToRoman(wordToInt(word));

/** Tighter chunking for short tales: 1–2 sentences, ~60–150 characters. */
const TALE_CHUNKS = { min: 60, target: 100, max: 150, maxSentences: 2, minKeep: 25, hardMax: 480 };
/**
 * The stage of the story passage `i` of `total` falls in, named in `lang`: one of the five stages a short tale (or a
 * Greek tragedy) in that language is cited by (taleStagesFor in scripts/lib/corpus-rules.mjs, by which the corpus
 * tests check them).
 */
const stageOf = (i, total, lang) => {
  const stages = taleStagesFor(lang);
  return stages[Math.floor((i * stages.length) / total)];
};

/** Some editions repeat their final sentence ("…after all! such an Abolitionist … after all!"). */
const dedupeEnding = (text) => {
  const m = /(\S.{15,}?)\s+\1$/.exec(text);
  return m ? text.slice(0, m.index) + m[1] : text;
};

const DEBATES = { FIRST: "First", SECOND: "Second", THIRD: "Third", FOURTH: "Fourth", FIFTH: "Fifth", SIXTH: "Sixth", LAST: "Seventh" };
const DEBATE_PROSE = {
  headings: [
    {
      re: /^(?:LINCOLN AND DOUGLAS )?(FIRST|SECOND|THIRD|FOURTH|FIFTH|SIXTH|LAST) (?:JOINT )?DEBATE, AT ([A-Z]+)/,
      label: (m, s) => ((s.debate = `${DEBATES[m[1]]} Debate (${titleCase(m[2])})`), `${s.debate} · Lincoln’s Opening`),
    },
    { re: /^Mr\. LINCOLN'S (REPLY|REJOINDER)\.?\s*$/, label: (m, s) => `${s.debate} · Lincoln’s ${titleCase(m[1])}` },
  ],
  dedupeEnding: true,
};

/** Nuremberg proceedings volumes: days and sessions; the dateline under each day stays hidden. */
/** Gutenberg marks bold as "=I.=" in the IMT volumes. */
const unbold = (text) => text.replace(/=([^=\n]+)=/g, "$1");

const NUREMBERG_PROCEEDINGS = {
  prepare: unbold,
  // Each volume closes with a transcriber's note, then an "[The end of …]" line.
  endAt: /^(\[The end of|Transcriber|An attempt has been made)/i,
  dropParagraph: /^\[[A-Z0-9]{1,3}\]/,
  headings: [
    { re: /^\s*PRELIMINARY HEARING\s*$/, label: (m, s) => (s.day = "Preliminary Hearing") },
    { re: /^\s*([A-Z]+(?:-[A-Z]+)?) DAY\s*$/, label: (m, s) => ((s.day = `Day ${ordinalToInt(m[1])}`), `${s.day} · Morning Session`) },
    { re: /^\s*[A-Z][a-z]+day, \d{1,2} [A-Z][a-z]+ 19\d\d\s*$/, label: () => null },
    { re: /^\s*_(Morning|Afternoon) Session_\s*$/, label: (m, s) => `${s.day} · ${m[1]} Session` },
  ],
};

/** Yule–Cordier Marco Polo: Polo's text is set flush left; every NOTE block is indented. */
const MARCO_POLO = {
  dropIndented: true,
  dropParagraph: /^\[\d+\]/, // footnote to the Conclusion
  // |small-caps| and =bold= markup; dashed rules above the footnotes; the closing doxology is
  // centred (indented) but belongs to Polo's text, so set it flush left.
  prepare: (text) =>
    unbold(text.replace(/\|/g, ""))
      .replace(/^-{10,}[ \t]*$/gm, "")
      .replace(/^[ \t]+(Thanks be to God! Amen! Amen!)[ \t]*$/m, "$1"),
  headings: [
    { re: /^\s*PROLOGUE\.?\s*$/, label: (m, s) => ((s.book = "Prologue"), null) },
    { re: /^\s*BOOK (I{1,3}|IV|FIRST|SECOND|THIRD|FOURTH)\.?\s*$/, label: (m, s) => ((s.book = /^[IV]+$/.test(m[1]) ? m[1] : romanWord(m[1])), null) },
    { re: /^\s*CHAPTER ([IVXL]+)\.\s*$/, label: (m, s) => (s.book === "Prologue" ? `Prologue · Chapter ${m[1]}` : `Book ${s.book} · Chapter ${m[1]}`) },
    { re: /^\s*CONCLUSION\.?(\[\d+\])?\s*$/, label: () => "Conclusion" },
  ],
};

const DEFENDANT_SUBHEADS =/^(Crimes against Peace|War Crimes and Crimes against Humanity|War Crimes|Crimes against Humanity|Conclusion)\.?$/i;

// ── Catalog ───────────────────────────────────────────────────────────────────
/**
 * Book kinds: "prose" (chaptered prose, optionally `extract`ed from a larger volume), "bible",
 * "play" (acts & scenes), "playset" (one play of a collection, no acts), "tale" (short tale cut from
 * an anthology), "letters" (numbered letters with datelines), "verses" (numbered verses),
 * "commission" (the 9/11 Report's HTML chapters), "mormon" (the Book of Mormon's verses),
 * "sotu" (State of the Union addresses), "transcript" (a Spacelog radio transcript), "peps"
 * (Python Enhancement Proposals) and "opinions" (Supreme Court cases).
 * @type {Array<{ id: string, title: string, author: string, category: string, yearLabel: string, description: string, books: Array<{ title: string, gutenberg?: number, kind: string, prose?: object, play?: object, tale?: { start: RegExp, end: RegExp }, extract?: { start: RegExp, end: RegExp }, letters?: object }> }>}
 */
const BUILT_IN_WORKS = [
  {
    id: "kjv-bible",
    title: "The Bible (KJV — Full Canon)",
    author: "King James Version",
    category: "series-canons",
    yearLabel: "1611",
    description: "Every verse of all 66 books, Genesis to Revelation. A Genesis verse beside one from Acts is fair game.",
    books: [{ title: "The Bible", gutenberg: 10, kind: "bible" }],
  },
  {
    id: "bsb-bible",
    title: "The Bible (BSB — Full Canon)",
    author: "Berean Standard Bible",
    category: "series-canons",
    yearLabel: "2022",
    description: "All 66 books in clear modern English, Genesis to Revelation. Public domain since 2023.",
    books: [{ title: "The Bible", source: "scripts/sources/bsb.json", kind: "bible-json" }],
  },
  {
    id: "book-of-mormon",
    title: "The Book of Mormon",
    author: "tr. Joseph Smith, Jun.",
    category: "series-canons",
    yearLabel: "1830",
    description: "All fifteen books, 1 Nephi to Moroni, verse by verse.",
    books: [{ title: "The Book of Mormon", gutenberg: 17, kind: "mormon" }],
  },
  {
    id: "python-peps",
    title: "Python Enhancement Proposals",
    author: "The Python community",
    category: "series-canons",
    yearLabel: "2000–2025",
    description: "Every accepted, active and final PEP in the public domain, from PEP 1 to the 8000s — prose only, code examples removed.",
    books: [{ title: "PEPs", kind: "peps", peps: { commit: "cbd95e700de5abbf7efafdbecc6a882a91217b23", statuses: /^(Final|Active|Accepted|Provisional)$/, minChars: 800, skip: [333] } }],
  },
  {
    id: "sherlock-holmes",
    title: "Sherlock Holmes",
    author: "Arthur Conan Doyle",
    category: "series-canons",
    yearLabel: "1887–1902",
    description: "Four full books: A Study in Scarlet, The Sign of the Four, the twelve Adventures and The Hound of the Baskervilles.",
    books: [
      {
        title: "A Study in Scarlet",
        gutenberg: 244,
        kind: "prose",
        prose: {
          headings: [
            { re: /^\s*PART ([IV]+)\.?\s*$/, label: (m, state) => ((state.part = m[1]), null) },
            { re: /^\s*CHAPTER ([IVX]+)\.?\s*$/, label: (m, state) => `Part ${state.part ?? "I"}, Chapter ${romanToInt(m[1])}` },
          ],
        },
      },
      { title: "The Sign of the Four", gutenberg: 2097, kind: "prose", prose: { headings: [romanChapter(/^\s*Chapter ([IVXL]+)\.?\s*$/)] } },
      {
        title: "The Adventures of Sherlock Holmes",
        gutenberg: 1661,
        kind: "prose",
        prose: { headings: [{ re: /^\s*([IVX]+)\. ((?:A|THE) [A-Z’'\- ]+?)\s*$/, label: (m) => titleCase(m[2]) }] },
      },
      { title: "The Hound of the Baskervilles", gutenberg: 2852, kind: "prose", prose: { headings: [numberChapter(/^\s*Chapter (\d+)\.?\s*$/)] } },
    ],
  },
  {
    id: "alice",
    title: "Alice's Adventures (Complete Duology)",
    author: "Lewis Carroll",
    category: "series-canons",
    yearLabel: "1865 / 1871",
    description: "Alice's Adventures in Wonderland and Through the Looking-Glass, complete — rabbit-hole to Red Queen.",
    books: [
      { title: "Alice's Adventures in Wonderland", gutenberg: 11, kind: "prose", prose: ALICE_PROSE },
      { title: "Through the Looking-Glass", gutenberg: 12, kind: "prose", prose: ALICE_PROSE },
    ],
  },
  {
    id: "pride-and-prejudice",
    title: "Pride and Prejudice",
    author: "Jane Austen",
    category: "novels",
    yearLabel: "1813",
    description: "The complete novel — manners, misjudgement and marriage, from Netherfield to Pemberley.",
    books: [
      {
        title: "Pride and Prejudice",
        gutenberg: 1342,
        kind: "prose",
        prose: {
          // Chapter I's heading sits inside an illustration caption in this edition.
          // Chapter XLVI's heading is set in mixed case in this edition.
          prepare: (text) => text.replace(/^Chapter ([IVXL]+)\.\s*$/gm, "CHAPTER $1."),
          startAt: /^It is a truth universally acknowledged/,
          initialLabel: "Chapter 1",
          headings: [romanChapter(/^\s*CHAPTER ([IVXLC]+)\.?\s*$/)],
          endAt: /^\s*THE END\.?\s*$/,
        },
      },
    ],
  },
  {
    id: "frankenstein",
    title: "Frankenstein",
    author: "Mary Shelley",
    category: "novels",
    yearLabel: "1818 / 1831",
    description: "The complete text, from Robert Walton's letters to the final pursuit across the Arctic ice.",
    books: [
      {
        title: "Frankenstein",
        gutenberg: 84,
        kind: "prose",
        prose: { headings: [{ re: /^(Letter|Chapter) (\d+)\s*$/, label: (m) => `${m[1]} ${m[2]}` }] },
      },
    ],
  },
  {
    id: "dracula",
    title: "Dracula",
    author: "Bram Stoker",
    category: "novels",
    yearLabel: "1897",
    description: "Journals, letters and telegrams, from Jonathan Harker's train to Bistritz to the race against sunset.",
    books: [
      {
        title: "Dracula",
        gutenberg: 345,
        kind: "prose",
        // The source edition is followed by the publisher's back-catalogue advertisements.
        // Italic document headings ("_Dr. Seward’s Diary._", "_Letter, Lucy Westenra to Mina
        // Murray_.") are structure, not text.
        prose: { headings: [romanChapter(/^\s*CHAPTER ([IVXL]+)\.?\s*$/)], endAt: /^\s*THE END\s*$/, dropParagraph: /^\s*_[^_]+_\.?\s*$/ },
      },
    ],
  },
  {
    id: "great-gatsby",
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    category: "novels",
    yearLabel: "1925",
    description: "All nine chapters of West Egg, green light and the boats against the current.",
    books: [{ title: "The Great Gatsby", gutenberg: 64317, kind: "prose", prose: { headings: [romanChapter(/^\s{4,}([IVX]+)\s*$/)] } }],
  },
  {
    id: "moby-dick",
    title: "Moby-Dick",
    author: "Herman Melville",
    category: "novels",
    yearLabel: "1851",
    description: "All 135 chapters and the Epilogue, from 'Call me Ishmael' to the closing of the great shroud of the sea.",
    books: [
      {
        title: "Moby-Dick",
        gutenberg: 2701,
        kind: "prose",
        prose: {
          startAt: /^CHAPTER 1\. Loomings\./,
          startOccurrence: -1,
          headings: [
            { re: /^CHAPTER (\d+)\. /, label: (m) => `Chapter ${m[1]}` },
            { re: /^Epilogue\s*$/, label: () => "Epilogue" },
          ],
        },
      },
    ],
  },
  {
    id: "hamlet",
    title: "Hamlet",
    author: "William Shakespeare",
    category: "plays-epics",
    yearLabel: "c. 1600",
    description: "The complete play, Act I, Scene I on the battlements to Fortinbras's volley in Act V.",
    books: [
      {
        title: "Hamlet",
        gutenberg: 1524,
        kind: "play",
        play: {
          // Four directions set flush left with no Enter or Exit: the play scene's march, the dumb show and the King's rising.
          directions: /^(?:Danish march\. A flourish\.|Trumpets sound\. The dumb show enters\.|_Enter a King and a Queen very lovingly;|The King rises and advances\.)/,
          // Groups of speakers set in mixed case ("Both. / Arm’d, my lord.").
          speakers: /^(?:All|Both|Danes)\.$/,
        },
      },
    ],
  },
  {
    id: "odyssey",
    title: "The Odyssey",
    author: "Homer · tr. Samuel Butler",
    category: "plays-epics",
    yearLabel: "c. 8th c. BC / 1900",
    description: "All twenty-four books in Butler's prose, from the invocation of the Muse to Minerva's peace on Ithaca.",
    books: [
      {
        title: "The Odyssey",
        gutenberg: 1727,
        kind: "prose",
        prose: { headings: [{ re: /^BOOK ([IVXL]+)\s*$/, label: (m) => `Book ${m[1]}` }], endAt: /^FOOTNOTES:/, footnoteNumbers: true, stripBrackets: true },
      },
    ],
  },
  {
    id: "romeo-and-juliet",
    title: "Romeo and Juliet",
    author: "William Shakespeare",
    category: "plays-epics",
    yearLabel: "1597",
    description: "The complete play, from the Chorus's 'two households' to the Prince's closing woe.",
    books: [{ title: "Romeo and Juliet", gutenberg: 1513, kind: "play", play: { startAt: /^THE PROLOGUE$/ } }],
  },

  // ── Novels ──────────────────────────────────────────────────────────────────
  novel("all-quiet-on-the-western-front", "All Quiet on the Western Front", "Erich Maria Remarque · tr. A. W. Wheen", "1929",
    "Paul Bäumer's war, from the rest camp behind the lines to the quiet October day in 1918.", 75011,
    { headings: [romanChapter(/^CHAPTER ([IVXL]+)$/)], endAt: /^CHISWICK PRESS/ }),
  novel("treasure-island", "Treasure Island", "Robert Louis Stevenson", "1883",
    "Six parts, from the old sea-dog at the Admiral Benbow to Silver's last escape.", 120,
    {
      startAt: /^PART ONE--/,
      subtitles: true,
      headings: [
        { re: /^PART ([A-Z]+)--/, label: (m, s) => ((s.part = titleCase(m[1])), null) },
        { re: /^([IVXL]+)\s*$/, label: (m, s) => `Part ${s.part} · Chapter ${m[1]}` },
      ],
    }),
  // A translation gives its original's year, and a novel printed in a periodical before its book the book's: The Russian
  // Messenger, in twelve instalments through 1866; the revised book, two volumes (Bazunov), 1867.
  novel("crime-and-punishment", "Crime and Punishment", "Fyodor Dostoyevsky · tr. Constance Garnett", "1867",
    "Six parts and the Epilogue — Raskolnikov's crime, his duel with Porfiry, and Siberia.", 2554,
    {
      startAt: /^PART I$/,
      dropParagraph: /^\[\*\]/, // translator's notes
      headings: [
        { re: /^PART ([IVX]+)$/, label: (m, s) => ((s.part = `Part ${m[1]}`), null) },
        { re: /^EPILOGUE$/, label: (m, s) => ((s.part = "Epilogue"), "Epilogue") },
        { re: /^CHAPTER ([IVXL]+)$/, label: (m, s) => `${s.part} · Chapter ${m[1]}` },
      ],
    }),
  novel("les-miserables", "Les Misérables", "Victor Hugo · tr. Isabel F. Hapgood", "1862",
    "All five volumes, from the Bishop of Digne to Jean Valjean's unmarked grave.", 135,
    {
      startAt: /^VOLUME I$/,
      footnoteNumbers: true, // note numbers glued to words ("fagot!4")
      endAt: /^LETTER TO M\. DAELLI/,
      // The closing epitaph carries a stray note number ("s’en va.70").
      prepare: (text) => text.replace(/s’en va\.70$/m, "s’en va."),
      headings: [
        { re: /^VOLUME ([IVX]+)\b/, label: (m, s) => ((s.volume = m[1]), null) },
        { re: /^BOOK ([A-Z]+)—/, label: (m, s) => ((s.book = romanWord(m[1])), null) },
        { re: /^CHAPTER ([IVXL]+)\b/, label: (m, s) => `Volume ${s.volume} · Book ${s.book} · Chapter ${m[1]}` },
      ],
    }),
  novel("the-sun-also-rises", "The Sun Also Rises", "Ernest Hemingway", "1926",
    "Paris, the fiesta at Pamplona and the road to Madrid, in three books.", 67138,
    {
      // This edition sets "CHAPTER" and its number on separate lines.
      prepare: (text) => text.replace(/^\s*CHAPTER\s*\n\s*(\d+)\s*$/gm, "CHAPTER $1"),
      startAt: /^\s*BOOK I\s*$/,
      endAt: /^\s*THE END\s*$/,
      headings: [
        { re: /^\s*BOOK ([IV]+)\s*$/, label: (m, s) => ((s.book = m[1]), null) },
        { re: /^CHAPTER (\d+)$/, label: (m, s) => `Book ${s.book} · Chapter ${m[1]}` },
      ],
    }),
  // The original's year, and the book's: Le Temps, 6 November to 22 December 1872; Hetzel's book, 1873 (as the French
  // work, le-tour-du-monde-en-quatre-vingts-jours).
  novel("around-the-world-in-eighty-days", "Around the World in Eighty Days", "Jules Verne", "1873",
    "Phileas Fogg's wager, from the Reform Club to the eightieth evening.", 103,
    { headings: [romanChapter(/^CHAPTER ([IVXL]+)\.$/)] }),
  // The original's year, by the span of its volumes, which came out as its serial ran: the Magasin d'éducation et de
  // récréation, 1869–1870; Hetzel's two volumes, 1869 and 1870 (as the French work, vingt-mille-lieues-sous-les-mers).
  novel("twenty-thousand-leagues", "Twenty Thousand Leagues Under the Seas", "Jules Verne", "1869–1870",
    "Aboard the Nautilus with Captain Nemo, from the shifting reef to the Maelstrom.", 164,
    {
      startAt: /^PART ONE$/,
      headings: [
        { re: /^PART (ONE|TWO)$/, label: (m, s) => ((s.part = titleCase(m[1])), null) },
        { re: /^CHAPTER ([IVXL]+)$/, label: (m, s) => `Part ${s.part} · Chapter ${m[1]}` },
      ],
    }),
  novel("gullivers-travels", "Gulliver's Travels", "Jonathan Swift", "1726",
    "All four voyages — Lilliput, Brobdingnag, Laputa and the land of the Houyhnhnms.", 829,
    {
      startAt: /^PART I\. A VOYAGE TO LILLIPUT\.$/,
      endAt: /^FOOTNOTES:/,
      // Each chapter opens with a one-paragraph summary of its contents.
      subtitles: "always",
      headings: [
        { re: /^PART ([IV]+)\. /, label: (m, s) => ((s.part = m[1]), null) },
        { re: /^CHAPTER ([IVXL]+)\.$/, label: (m, s) => `Part ${s.part} · Chapter ${m[1]}` },
      ],
    }),
  novel("robinson-crusoe", "Robinson Crusoe", "Daniel Defoe", "1719",
    "From a restless youth in York through twenty-eight years on the island.", 521,
    { headings: [romanChapter(/^CHAPTER ([IVXL]+)[—.]/)] }),
  novel("jekyll-and-hyde", "Strange Case of Dr. Jekyll and Mr. Hyde", "Robert Louis Stevenson", "1886",
    "From the story of the door to Henry Jekyll's full statement of the case.", 43,
    {
      headings: [
        {
          re: /^(STORY OF THE DOOR|SEARCH FOR MR\. HYDE|DR\. JEKYLL WAS QUITE AT EASE|THE CAREW MURDER CASE|INCIDENT OF THE LETTER|INCIDENT OF DR\. LANYON|INCIDENT AT THE WINDOW|THE LAST NIGHT|DR\. LANYON’S NARRATIVE|HENRY JEKYLL’S FULL STATEMENT OF THE CASE)$/,
          label: (m) => titleCase(m[1]),
        },
      ],
    }),
  novel("phantom-of-the-opera", "The Phantom of the Opera", "Gaston Leroux", "1910",
    "From the Prologue's proof that the Opera ghost existed to Erik's last secret.", 175,
    {
      startAt: /^Prologue\s*$/,
      initialLabel: "Prologue",
      endAt: /^THE END\s*$/,
      dropParagraph: /^\[\d+\]/,
      headings: [
        { re: /^Chapter ([IVXL]+)\s/, label: (m) => `Chapter ${romanToInt(m[1])}` },
        { re: /^Epilogue\.?\s*$/, label: () => "Epilogue" },
      ],
    }),
  novel("murder-at-the-vicarage", "The Murder at the Vicarage", "Agatha Christie", "1930",
    "Miss Marple's first full-length case, told by the vicar of St. Mary Mead.", 78220,
    { headings: [numberChapter(/^\s*Chapter (\d+)\s*$/)] }),
  novel("war-and-peace", "War and Peace", "Leo Tolstoy · tr. Louise & Aylmer Maude", "1869",
    "All fifteen books and both epilogues, from Anna Pávlovna's soirée to the philosophy of history.", 2600,
    {
      startAt: /^BOOK ONE: 1805/,
      dropParagraph: /^\*\s/, // "* Till tomorrow, my dear fellow." — translations of the French
      headings: [
        { re: /^BOOK ([A-Z]+): /, label: (m, s) => ((s.part = `Book ${titleCase(m[1])}`), null) },
        { re: /^(FIRST|SECOND) EPILOGUE/, label: (m, s) => ((s.part = `${titleCase(m[1])} Epilogue`), null) },
        { re: /^CHAPTER ([IVXL]+)$/, label: (m, s) => `${s.part} · Chapter ${m[1]}` },
      ],
    }),
  novel("sense-and-sensibility", "Sense and Sensibility", "Jane Austen", "1811",
    "Elinor and Marianne Dashwood, from Norland Park to Delaford, in fifty chapters.", 161,
    { headings: [romanChapter(/^CHAPTER ([IVXL]+)\.?\s*$/)], endAt: /^THE END\s*$/ }),
  novel("a-tale-of-two-cities", "A Tale of Two Cities", "Charles Dickens", "1859",
    "Recalled to Life, the Golden Thread and the Track of a Storm — London and Paris in revolution.", 98,
    {
      startAt: /^Book the First--Recalled to Life$/,
      subtitles: true,
      headings: [
        { re: /^Book the (First|Second|Third)--/, label: (m, s) => ((s.book = romanWord(m[1])), null) },
        { re: /^CHAPTER ([IVXL]+)\.$/, label: (m, s) => `Book ${s.book} · Chapter ${m[1]}` },
      ],
    }),

  // ── Fairy Tales & Kids ──────────────────────────────────────────────────────
  kids("wizard-of-oz", "The Wonderful Wizard of Oz", "L. Frank Baum", "1900",
    "From the Kansas cyclone down the yellow brick road to the Emerald City and home again.", 55,
    { headings: [romanChapter(/^Chapter ([IVXL]+)\.?\s*$/)], subtitles: true }),
  kids("peter-pan", "Peter Pan", "J. M. Barrie", "1911",
    "Peter and Wendy, complete — the Darling nursery, the Neverland and Wendy grown up.", 16,
    { headings: [romanChapter(/^Chapter ([IVXL]+)\.\s*$/)], endAt: /^THE END\s*$/ }),
  kids("pinocchio", "The Adventures of Pinocchio", "Carlo Collodi · tr. Carol Della Chiesa", "1883",
    "Thirty-six chapters, from Mastro Cherry's talking log to a real boy.", 500,
    // Each chapter opens with a one-sentence summary ("How it happened that…").
    { headings: [numberChapter(/^CHAPTER (\d+)\s*$/)], subtitles: "always" }),
  tale("jack-and-the-beanstalk", "Jack and the Beanstalk", "Joseph Jacobs", "1890",
    "From English Fairy Tales: Milky-white, the magic beans and the giant's golden harp.", 7439,
    /^JACK AND THE BEANSTALK$/, /^THE STORY OF THE THREE LITTLE PIGS$/),
  tale("hansel-and-gretel", "Hansel and Gretel", "Brothers Grimm", "1812",
    "From Grimms' Fairy Tales: the wood-cutter's children, the bread-crumb trail and the witch's house.", 2591,
    /^HANSEL AND GRETEL$/, /^THE MOUSE, THE BIRD, AND THE SAUSAGE$/),
  tale("cinderella", "Cinderella", "Brothers Grimm", "1812",
    "Grimms' 'Ashputtel': the hazel tree, the three nights of the festival and the golden slipper.", 2591,
    /^ASHPUTTEL$/, /^THE WHITE SNAKE$/),
  tale("snow-white", "Snow White", "Brothers Grimm", "1812",
    "Grimms' 'Snowdrop': the mirror on the wall, the seven dwarfs and the poisoned apple.", 2591,
    /^SNOWDROP$/, /^THE PINK$/),
  tale("peter-rabbit", "The Tale of Peter Rabbit", "Beatrix Potter", "1902",
    "Flopsy, Mopsy, Cotton-tail and Peter — and Mr. McGregor's garden.", 14838,
    /^Once upon a time there were four little Rabbits/, /^THE END$/),
  tale("three-little-pigs", "The Three Little Pigs", "Joseph Jacobs", "1890",
    "From English Fairy Tales: straw, sticks and bricks, and the wolf at the door.", 7439,
    /^THE STORY OF THE THREE LITTLE PIGS$/, /^THE MASTER AND HIS PUPIL$/),

  // ── More novels ─────────────────────────────────────────────────────────────
  // The original's year, by the span of its volumes, which came out as its serial ran: the Journal des débats, August
  // 1844 to January 1846; Pétion's volumes, 1844–1846 (as the French work, le-comte-de-monte-cristo).
  novel("count-of-monte-cristo", "The Count of Monte Cristo", "Alexandre Dumas", "1844–1846",
    "All 117 chapters, from the Pharaon's return to Marseilles to 'Wait and hope.'", 1184,
    // Body headings are indented one space; the contents list is not.
    { headings: [{ re: /^ Chapter (\d+)\. /, label: (m) => `Chapter ${m[1]}` }], endAt: /^FOOTNOTES:/, footnoteNumbers: true }),
  novel("a-christmas-carol", "A Christmas Carol", "Charles Dickens", "1843",
    "Five staves, from Marley's ghost to 'God bless Us, Every One!'", 46,
    { headings: [{ re: /^STAVE ([IV]+):/, label: (m) => `Stave ${m[1]}` }] }),
  // The book's year, which is also this text's: the novel ran complete in Lippincott's Monthly Magazine of July 1890,
  // and came out as a book, revised and expanded to twenty chapters, from Ward, Lock and Company in 1891 (the text
  // Gutenberg #174 gives).
  novel("picture-of-dorian-gray", "The Picture of Dorian Gray", "Oscar Wilde", "1891",
    "Twenty chapters of a portrait that ages in the attic.", 174,
    { headings: [romanChapter(/^CHAPTER ([IVXL]+)\.$/)], endAt: /^THE END\s*$/ }),
  novel("jane-eyre", "Jane Eyre", "Charlotte Brontë", "1847",
    "From Gateshead and Lowood to Thornfield and 'Reader, I married him.'", 1260,
    { headings: [romanChapter(/^CHAPTER ([IVXL]+)(?:—CONCLUSION)?\s*$/)] }),
  novel("hunchback-of-notre-dame", "The Hunchback of Notre-Dame", "Victor Hugo · tr. Isabel F. Hapgood", "1831",
    "Eleven books of Paris in 1482 — Esmeralda, Quasimodo and the cathedral.", 2610,
    {
      startAt: /^\s*BOOK FIRST\.$/,
      startOccurrence: 1, // the first is in the contents
      endAt: /^\s*NOTE\s*$/,
      headings: [
        { re: /^\s*BOOK ([A-Z]+)\.$/, label: (m, s) => ((s.book = romanWord(m[1])), null) },
        { re: /^\s*CHAPTER ([IVXL]+)\./, label: (m, s) => `Book ${s.book} · Chapter ${m[1]}` },
      ],
    }),
  novel("the-metamorphosis", "The Metamorphosis", "Franz Kafka · tr. David Wyllie", "1915",
    "Gregor Samsa's transformation, in three parts.", 5200,
    { headings: [{ re: /^(I{1,3})\s*$/, label: (m) => `Part ${m[1]}` }] }),
  novel("huckleberry-finn", "Adventures of Huckleberry Finn", "Mark Twain", "1884",
    "Huck and Jim down the Mississippi, from St. Petersburg to the Phelps farm.", 76,
    {
      startAt: /^CHAPTER I\.$/,
      startOccurrence: -1, // the contents lists every chapter with a summary
      headings: [romanChapter(/^CHAPTER ([IVXL]+)\.$/), { re: /^CHAPTER THE LAST\.?$/, label: () => "Chapter the Last" }],
    }),

  // ── Plays & Epics: The Oedipus Trilogy ──────────────────────────────────────
  {
    id: "oedipus-trilogy",
    title: "The Oedipus Trilogy",
    author: "Sophocles · tr. F. Storr",
    category: "plays-epics",
    yearLabel: "c. 429–401 BCE",
    description: "Oedipus the King, Oedipus at Colonus and Antigone, played as one continuous story.",
    books: [
      { title: "Oedipus the King", gutenberg: 31, kind: "playset", play: { start: /^OEDIPUS THE KING$/, end: /^OEDIPUS AT COLONUS$/ } },
      { title: "Oedipus at Colonus", gutenberg: 31, kind: "playset", play: { start: /^OEDIPUS AT COLONUS$/, end: /^ANTIGONE$/ } },
      { title: "Antigone", gutenberg: 31, kind: "playset", play: { start: /^ANTIGONE$/, end: /^\*\*\* END OF THE PROJECT/ } },
    ],
  },

  // ── Memoirs & Letters ───────────────────────────────────────────────────────
  memoir("franklin-autobiography", "The Autobiography of Benjamin Franklin", "Benjamin Franklin", "1791",
    "From a Boston boyhood to the Pennsylvania Assembly — the printer's own account.", 20203,
    {
      // Chapter I's heading sits above an all-caps title and a short dateline, so anchor on the title.
      startAt: /^ANCESTRY AND EARLY YOUTH IN$/,
      initialLabel: "Chapter 1",
      headings: [romanChapter(/^([IVX]+)\s*$/)],
      endAt: /^APPENDIX\s*$/,
      dropParagraph: /^\[\d+\]/, // the editor's footnotes
      dropBracketed: true, // "[unfinished]" and similar editorial insertions
      prepare: (text) => text.replace(/[{}]/g, ""), // brace-drawn table of his daily schedule
    }),
  memoir("helen-keller-story", "The Story of My Life", "Helen Keller", "1903",
    "Part I, Chapters I–XXIII: Tuscumbia, Anne Sullivan, w-a-t-e-r and Radcliffe.", 2397,
    // Part II (letters) and Anne Sullivan's supplementary account follow from the Introduction on.
    { headings: [romanChapter(/^CHAPTER ([IVXL]+)\s*$/)], endAt: /^INTRODUCTION\s*$/ }),
  memoir("darwin-autobiography", "The Autobiography of Charles Darwin", "Charles Darwin", "1887",
    "Recollections of the development of his mind and character, from Shrewsbury to Down.", 2010,
    {
      startAt: /^A German Editor having written to me/,
      initialLabel: "Recollections",
      dropBracketed: true, // Francis Darwin's [editorial notes]
      headings: [
        { re: /^CAMBRIDGE 1828-1831\.$/, label: () => "Cambridge, 1828–1831" },
        { re: /^“VOYAGE OF THE ‘BEAGLE’/, label: () => "Voyage of the Beagle, 1831–1836" },
        { re: /^FROM MY RETURN TO ENGLAND/, label: () => "Return to England, 1836–1839" },
        { re: /^FROM MY MARRIAGE, JANUARY 29, 1839/, label: () => "Upper Gower Street, 1839–1842" },
        { re: /^RESIDENCE AT DOWN FROM/, label: () => "Residence at Down, 1842–1876" },
        { re: /^MY SEVERAL PUBLICATIONS\.$/, label: () => "My Several Publications" },
        { re: /^WRITTEN MAY 1ST, 1881\.$/, label: () => "Written May 1st, 1881" },
      ],
    }),
  {
    id: "marco-polo",
    title: "The Travels of Marco Polo",
    author: "Marco Polo & Rustichello da Pisa · ed. Yule & Cordier",
    category: "memoirs-letters",
    yearLabel: "c. 1300 / 1903",
    description: "The Prologue and all four books of the narrative — Yule's notes, essays and indices removed.",
    books: [
      { title: "The Travels of Marco Polo", gutenberg: 10636, kind: "prose", prose: { ...MARCO_POLO, startAt: /^\s*PROLOGUE\.\s*$/, startOccurrence: -1, endAt: /^\s*INDEX\s*$/ } },
      { title: "The Travels of Marco Polo", gutenberg: 12410, kind: "prose", prose: { ...MARCO_POLO, startAt: /^\s*CHAPTER XXXV\.\s*$/, initialState: { book: "II" }, endAt: /^\s*APPENDIX A\.—/ } },
    ],
  },
  {
    id: "mozart-letters",
    title: "The Letters of Wolfgang Amadeus Mozart",
    author: "W. A. Mozart · tr. Lady Wallace",
    category: "memoirs-letters",
    yearLabel: "1769–1781",
    description: "Letter by letter from Salzburg, Italy, Mannheim and Paris — dates revealed only after you submit.",
    books: [{ title: "The Letters of Mozart", gutenberg: 5307, kind: "letters", letters: { end: "CONTENTS OF VOLUME I. [LETTERS LISTED" } }],
  },

  // ── History & Documents ─────────────────────────────────────────────────────
  {
    id: "lincoln-douglas-debates",
    title: "The Lincoln–Douglas Debates",
    author: "Abraham Lincoln",
    category: "history-documents",
    yearLabel: "1858",
    description: "Lincoln's speeches in all seven joint debates, Ottawa to Alton (Douglas's are not in this edition).",
    books: [
      { title: "The Lincoln–Douglas Debates", gutenberg: 2655, kind: "prose", prose: { ...DEBATE_PROSE, startAt: /^FIRST JOINT DEBATE, AT OTTAWA/ } },
      { title: "The Lincoln–Douglas Debates", gutenberg: 2656, kind: "prose", prose: { ...DEBATE_PROSE, startAt: /^LINCOLN AND DOUGLAS FOURTH DEBATE/ } },
    ],
  },
  {
    id: "apollo-11",
    title: "NASA Apollo 11 Air-to-Ground Voice Transcription",
    author: "NASA Manned Spacecraft Center",
    category: "history-documents",
    yearLabel: "1969",
    description: "Every word between Houston and the crew, launch to splashdown — readouts, the landing and the first steps.",
    books: [
      {
        title: "Apollo 11",
        kind: "transcript",
        // NASA's Technical Air-to-Ground transcript as cleaned by the Spacelog project.
        url: "https://raw.githubusercontent.com/Spacelog/Spacelog/master/missions/a11/transcripts/TEC",
        // Mission phases by ground elapsed time (Spacelog's own act boundaries).
        phases: [
          ["00:00:00:00", "Launch"], ["00:00:14:44", "Earth Orbit"], ["00:02:51:08", "To the Moon"],
          ["03:04:15:47", "Lunar Orbit"], ["04:04:17:06", "Descent to the Moon"], ["04:06:46:06", "On the Moon"],
          ["05:00:59:04", "Return to Lunar Orbit"], ["05:15:35:14", "Towards Earth"], ["07:21:28:35", "Splashdown"],
        ],
      },
    ],
  },
  {
    id: "state-of-the-union",
    title: "U.S. State of the Union Addresses",
    author: "Presidents of the United States",
    category: "history-documents",
    yearLabel: "1790–2008",
    description: "All 222 addresses from Washington to George W. Bush, president by president — dates hidden until you submit.",
    books: [{ title: "State of the Union", gutenberg: 5050, kind: "sotu" }],
  },
  {
    id: "supreme-court",
    title: "U.S. Supreme Court Landmark Opinions",
    author: "Supreme Court of the United States",
    category: "history-documents",
    yearLabel: "1803–2010",
    description: "Twenty-four landmark cases from Marbury v. Madison to Citizens United, with their concurrences and dissents.",
    // The Caselaw Access Project made its text by OCR of the U.S. Reports' scans and did not proofread it; the
    // parser mends the slips it can tell ("Me." for "Mr.", scanning specks), but misread words remain ("tlie",
    // "tbe"), so the reader is told the source was machine-read.
    caution: "machine-read",
    books: [
      {
        title: "Supreme Court",
        kind: "opinions",
        // Caselaw Access Project paths (U.S. Reports volume / first page).
        cases: [
          // lineQuotes: early reports mark every line of a quotation (see joinLineQuotes).
          { title: "Marbury v. Madison", year: 1803, path: "us/5/0137-01", authors: { 0: "Marshall" }, lineQuotes: true },
          { title: "McCulloch v. Maryland", year: 1819, path: "us/17/0316-01", lineQuotes: true },
          { title: "Gibbons v. Ogden", year: 1824, path: "us/22/0001-01", lineQuotes: true },
          // The Court's opinion and the two dissents; the four concurrences are left out.
          { title: "Dred Scott v. Sandford", year: 1857, path: "us/60/0393-02", keep: ["majority", "dissent"], authors: { 4: "McLean" }, lineQuotes: true },
          { title: "Plessy v. Ferguson", year: 1896, path: "us/163/0537-01" },
          { title: "Lochner v. New York", year: 1905, path: "us/198/0045-01" },
          { title: "Schenck v. United States", year: 1919, path: "us/249/0047-01" },
          { title: "Korematsu v. United States", year: 1944, path: "us/323/0214-01" },
          { title: "Brown v. Board of Education", year: 1954, path: "us/347/0483-01" },
          { title: "Mapp v. Ohio", year: 1961, path: "us/367/0643-01" },
          { title: "Gideon v. Wainwright", year: 1963, path: "us/372/0335-01" },
          { title: "New York Times Co. v. Sullivan", year: 1964, path: "us/376/0254-01" },
          { title: "Griswold v. Connecticut", year: 1965, path: "us/381/0479-01" },
          { title: "Miranda v. Arizona", year: 1966, path: "us/384/0436-01" },
          { title: "Loving v. Virginia", year: 1967, path: "us/388/0001-01" },
          { title: "Tinker v. Des Moines", year: 1969, path: "us/393/0503-01" },
          { title: "Brandenburg v. Ohio", year: 1969, path: "us/395/0444-01" },
          { title: "New York Times Co. v. United States", year: 1971, path: "us/403/0713-01" },
          { title: "Roe v. Wade", year: 1973, path: "us/410/0113-01" },
          { title: "United States v. Nixon", year: 1974, path: "us/418/0683-01" },
          { title: "Texas v. Johnson", year: 1989, path: "us/491/0397-01" },
          { title: "Bush v. Gore", year: 2000, path: "us/531/0098-01" },
          { title: "District of Columbia v. Heller", year: 2008, path: "us/554/0570-01" },
          { title: "Citizens United v. FEC", year: 2010, path: "us/558/0310-01" },
        ],
      },
    ],
  },
  history("titanic", "The Loss of the S. S. Titanic", "Lawrence Beesley", "1912",
    "A survivor's account, from Southampton to the Carpathia — and the lessons of the loss.", 6675,
    { headings: [romanChapter(/^CHAPTER ([IVX]+)\s*$/)], endAt: /^THE END\s*$/ }),
  {
    id: "nuremberg-trial",
    title: "The Nuremberg Trial Transcripts",
    author: "International Military Tribunal",
    category: "history-documents",
    yearLabel: "1945–1946",
    description: "Indictment, the first twenty-nine days of proceedings, and the Judgment — dates hidden until you submit.",
    // Day 1 reads the whole Indictment into the record; that verbatim re-reading is left out.
    rereadSections: /^Day 1 · /,
    books: [
      {
        title: "Indictment",
        gutenberg: 51292,
        kind: "prose",
        extract: { start: /^\s*INDICTMENT(\[\d+\])?\s*$/, end: /^\s*APPENDIX A\s*$/ },
        prose: {
          prepare: unbold,
          startAt: /^\s*INDICTMENT/,
          dropParagraph: /^\[\d+\]/,
          headings: [
            { re: /^\s*INDICTMENT(\[\d+\])?\s*$/, label: () => "Indictment · Preamble" },
            { re: /^\s*COUNT (ONE|TWO|THREE|FOUR)—(.+?)\s*$/, label: (m) => `Indictment · Count ${titleCase(m[1])} — ${titleCase(m[2])}` },
          ],
        },
      },
      { title: "Opening Proceedings (Nov 14–30, 1945)", gutenberg: 51882, kind: "prose", prose: { ...NUREMBERG_PROCEEDINGS, startAt: /^\s*PRELIMINARY HEARING\s*$/ } },
      { title: "Prosecution Case (Dec 1–14, 1945)", gutenberg: 54225, kind: "prose", prose: { ...NUREMBERG_PROCEEDINGS, startAt: /^\s*[A-Z-]+ DAY\s*$/ } },
      { title: "Prosecution Case (Dec 17, 1945–Jan 8, 1946)", gutenberg: 54460, kind: "prose", prose: { ...NUREMBERG_PROCEEDINGS, startAt: /^\s*[A-Z-]+ DAY\s*$/ } },
      {
        title: "Judgment & Sentences",
        gutenberg: 51292,
        kind: "prose",
        extract: { start: /^\s*JUDGMENT\s*$/, end: /Tabulation of Sentences/ },
        prose: {
          prepare: unbold,
          startAt: /^\s*JUDGMENT\s*$/,
          dropParagraph: /^\[\d+\]/,
          headings: [
            { re: /^\s*JUDGMENT\s*$/, label: (m, s) => ((s.group = null), "Judgment · Opening") },
            { re: /^\s*DISSENTING OPINION OF THE SOVIET MEMBER/, label: (m, s) => ((s.dissent = true), "Soviet Dissenting Opinion") },
            { re: /^\s*SENTENCES\s*$/, label: () => "Judgment · Sentences" },
            { re: /^\s*[IVX]+\. _([^_]+)_?\.?\s*$/, label: (m) => `Soviet Dissenting Opinion · ${m[1].replace(/\.$/, "")}` },
            {
              re: /^\s*_([^_]{2,80})_\.?\s*$/,
              label: (m, s) => {
                const title = m[1].replace(/\.$/, "");
                if (s.dissent) return `Soviet Dissenting Opinion · ${title}`;
                if (!/[a-z]/.test(title)) return `Judgment · ${(s.group = titleCase(title))}`; // a defendant or organization
                if (s.group && DEFENDANT_SUBHEADS.test(title)) return `Judgment · ${s.group} · ${title}`;
                s.group = null;
                return `Judgment · ${title}`;
              },
            },
          ],
        },
      },
    ],
  },
  {
    id: "911-commission-report",
    title: "The 9/11 Commission Report",
    author: "National Commission on Terrorist Attacks Upon the United States",
    category: "history-documents",
    yearLabel: "2004",
    description: "All thirteen chapters, from 'We Have Some Planes' to 'How to Do It? A Different Way of Organizing the Government.'",
    books: [
      {
        title: "The 9/11 Commission Report",
        kind: "commission",
        prose: {
          footnoteNumbers: true, // some endnote numbers are not wrapped in <sup>
          headings: [
            { re: /^CHAPTER (\d+) \| (.+)$/, label: (m, s) => ((s.chapter = m[1]), `Chapter ${m[1]} · ${titleCase(m[2])}`) },
            { re: /^SECTION (\d+\.\d+) (.+)$/, label: (m, s) => `Chapter ${s.chapter} · ${m[1]} ${titleCase(m[2])}` },
          ],
        },
      },
    ],
  },
  history("art-of-war", "The Art of War", "Sun Tzu · tr. Lionel Giles", "c. 5th c. BCE",
    "Thirteen chapters of numbered maxims, Laying Plans to The Use of Spies — Giles's commentary removed.", 132,
    // Giles's commentary is bracketed and may run over several paragraphs.
    { headings: [{ re: /^Chapter ([IVX]+)\.? (.+)$/, label: (m) => `Chapter ${m[1]} · ${titleCase(m[2])}` }], dropBracketRuns: true, noteEndsAt: /^\d+(\s*[,–-]\s*\d+)*\.\s/ },
    "verses"),
  history("communist-manifesto", "The Communist Manifesto", "Karl Marx & Friedrich Engels", "1848",
    "From 'A spectre is haunting Europe' through Sections I–IV.", 61,
    {
      startAt: /^A spectre is haunting Europe/,
      initialLabel: "Preamble",
      headings: [{ re: /^([IV]+)\.\s*$/, label: (m) => `Section ${m[1]}` }],
      keepParagraph: /^WORKING MEN OF ALL COUNTRIES, UNITE!$/,
    }),
];

/**
 * The reasons a work's `caution` may give for errors in its text, as WorkMeta.caution in src/data/types.ts lists
 * them: read from scans by OCR, wholly or in part; built from a source that was itself machine-read from page
 * images; a transcription not proofread against its printing.
 */
const CAUTIONS = ["ocr", "ocr-part", "machine-read", "unproofread"];

/**
 * Work modules: each file in scripts/works/<language>/ (scripts/works/en for English) default-exports
 * one work (or an array of works) in the same shape as above, plus `language`, an optional
 * `englishTitle` and `langTag`, `credit`, `caution`, `oldHangul` and `smallHan` (see scripts/works/README.md). A
 * book may bring its own `load(helpers)` and `units(raw, helpers)` (see SOURCE_HELPERS and unitsForBook)
 * instead of a built-in kind, and its own `language` when it is not in the work's.
 */
async function loadWorkModules() {
  const dir = resolve(ROOT, "scripts/works");
  if (!existsSync(dir)) return [];
  const works = [];
  for (const language of readdirSync(dir).filter((d) => statSync(resolve(dir, d)).isDirectory()).sort()) {
    for (const file of readdirSync(resolve(dir, language)).filter((f) => f.endsWith(".mjs") && !f.startsWith("_") && !f.endsWith(".test.mjs")).sort()) {
      let module;
      try {
        module = await import(pathToFileURL(resolve(dir, language, file)).href);
        if (module.default === undefined) throw new Error(`scripts/works/${language}/${file} has no default export`);
      } catch (error) {
        // With --only, a broken module of another work (e.g. one still being written) is skipped.
        if (!only || only.includes(file.replace(/\.mjs$/, ""))) throw error;
        console.warn(`scripts/works/${language}/${file}: skipped (${error.message})`);
        continue;
      }
      for (const work of [module.default].flat()) {
        if (work.language !== language) throw new Error(`scripts/works/${language}/${file}: language must be "${language}"`);
        // A credit is shown as a line of text, linked to its https URL when there is one.
        const { credit } = work;
        if (credit !== undefined && (typeof credit?.text !== "string" || !credit.text.trim() || (credit.url !== undefined && !/^https:\/\/\S+$/.test(credit.url)))) {
          throw new Error(`scripts/works/${language}/${file}: credit must be { text, url? } with an https url`);
        }
        // The interface explains each caution in its own words, so a reason it does not know would show a sign
        // with nothing to say.
        if (work.caution !== undefined && !CAUTIONS.includes(work.caution)) {
          throw new Error(`scripts/works/${language}/${file}: caution must be one of ${CAUTIONS.map((reason) => `"${reason}"`).join(", ")}`);
        }
        // A work is cut and merged by its language's budgets, and a book in another language by that
        // language's, so they must exist: without them, a work would quietly take the English ones.
        if (!Object.hasOwn(LANGUAGE_SCALE, work.language)) throw new Error(`scripts/works/${language}/${file}: the work has language "${work.language}", which has no budgets (LANGUAGE_SCALE)`);
        const foreign = work.books.find((book) => book.language !== undefined && !Object.hasOwn(LANGUAGE_SCALE, book.language));
        if (foreign) throw new Error(`scripts/works/${language}/${file}: book "${foreign.title}" has language "${foreign.language}", which has no budgets (LANGUAGE_SCALE)`);
        works.push(work);
      }
    }
  }
  return works;
}

const WORKS = [...BUILT_IN_WORKS.map((work) => ({ language: "en", ...work })), ...(await loadWorkModules())];
// A built-in work may give a caution too (the Supreme Court opinions), checked as loadWorkModules checks a module's.
for (const work of BUILT_IN_WORKS) {
  if (work.caution !== undefined && !CAUTIONS.includes(work.caution)) throw new Error(`${work.id}: caution must be one of ${CAUTIONS.map((reason) => `"${reason}"`).join(", ")}`);
}

function memoir(id, title, author, yearLabel, description, gutenberg, prose) {
  return { id, title, author, category: "memoirs-letters", yearLabel, description, books: [{ title, gutenberg, kind: "prose", prose }] };
}

function history(id, title, author, yearLabel, description, gutenberg, prose, kind = "prose") {
  return { id, title, author, category: "history-documents", yearLabel, description, books: [{ title, gutenberg, kind, prose }] };
}

function novel(id, title, author, yearLabel, description, gutenberg, prose) {
  return { id, title, author, category: "novels", yearLabel, description, books: [{ title, gutenberg, kind: "prose", prose }] };
}

function kids(id, title, author, yearLabel, description, gutenberg, prose) {
  return { id, title, author, category: "fairy-tales-kids", yearLabel, description, books: [{ title, gutenberg, kind: "prose", prose }] };
}

function tale(id, title, author, yearLabel, description, gutenberg, start, end) {
  return { id, title, author, category: "fairy-tales-kids", yearLabel, description, books: [{ title, gutenberg, kind: "tale", tale: { start, end } }] };
}

// ── Fetching ──────────────────────────────────────────────────────────────────
// Anthologies (e.g. Grimm #2591) back several works; each id is read at most once per run.
const fetched = new Map();
function fetchText(id) {
  if (!fetched.has(id)) fetched.set(id, downloadText(id));
  return fetched.get(id);
}

/**
 * Gutenberg ebook `id` as text, cached in .cache/gutenberg. Read from Gutenberg's mirror, as its robot policy asks of
 * automated clients, not from www.gutenberg.org: the generated file, then the ftp tree's (gutenbergUrls in
 * scripts/lib/sources/gutenberg.mjs, which says why the two are the main site's files).
 */
async function downloadText(id) {
  const cached = resolve(CACHE_DIR, `${id}.txt`);
  if (!refresh && existsSync(cached)) return readFileSync(cached, "utf8");
  for (const url of gutenbergUrls(id)) {
    try {
      const response = await fetch(url, { headers: { "User-Agent": "chrono-text-build/1.0" } });
      if (!response.ok) continue;
      const text = await response.text();
      if (!/START OF (THE|THIS) PROJECT GUTENBERG/i.test(text)) continue;
      mkdirSync(CACHE_DIR, { recursive: true });
      writeFileSync(cached, text);
      return text;
    } catch {
      // try the next mirror
    }
  }
  throw new Error(`Could not download Gutenberg #${id}`);
}

// The 9/11 Commission Report (U.S. government work) is published as HTML, one page per chapter.
const COMMISSION_SOURCES = ["https://www.9-11commission.gov/report/", "https://govinfo.library.unt.edu/911/report/"];
const COMMISSION_CHAPTERS = Array.from({ length: 13 }, (_, i) => `911Report_Ch${i + 1}.htm`);

async function fetchCommissionReport() {
  const chapters = [];
  for (const file of COMMISSION_CHAPTERS) {
    const cached = resolve(WEB_CACHE_DIR, file);
    let html = !refresh && existsSync(cached) ? readFileSync(cached, "utf8") : null;
    for (const base of COMMISSION_SOURCES) {
      if (html) break;
      try {
        const response = await fetch(base + file, { headers: { "User-Agent": "chrono-text-build/1.0" } });
        const body = response.ok ? await response.text() : "";
        if (/<h2 align="center">/i.test(body)) {
          html = body;
          mkdirSync(WEB_CACHE_DIR, { recursive: true });
          writeFileSync(cached, html);
        }
      } catch {
        // try the mirror
      }
    }
    if (!html) throw new Error(`Could not download ${file} from the 9/11 Commission site or its mirror`);
    chapters.push(commissionChapterToText(html));
  }
  return asGutenbergText(chapters.join("\n\n"), "THE 9/11 COMMISSION REPORT");
}

/** Identifies the build to the sites it reads from (Wikimedia asks for a way to reach the operator). */
const USER_AGENT = "chrono-text-build/1.0 (+https://github.com/adofai07/chronotext)";

/**
 * A binary file (an archive, a non-UTF-8 text), cached in .cache/web under `name`. `headers` are
 * sent as well, e.g. a Range for one slice of a large file (give each slice its own `name`).
 */
async function fetchBytes(url, name, { headers = {} } = {}) {
  const cached = resolve(WEB_CACHE_DIR, name);
  if (!refresh && existsSync(cached)) return readFileSync(cached);
  const response = await fetch(url, { headers: { "User-Agent": USER_AGENT, ...headers } });
  if (!response.ok) throw new Error(`Could not download ${url}: HTTP ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  mkdirSync(dirname(cached), { recursive: true });
  writeFileSync(cached, bytes);
  return bytes;
}

/** A web page or file, cached in .cache/web under `name`; `headers` as for fetchBytes. */
async function fetchWeb(url, name, { headers = {} } = {}) {
  const cached = resolve(WEB_CACHE_DIR, name);
  if (!refresh && existsSync(cached)) return readFileSync(cached, "utf8");
  const response = await fetch(url, { headers: { "User-Agent": USER_AGENT, ...headers } });
  if (!response.ok) throw new Error(`Could not download ${url}: HTTP ${response.status}`);
  const text = await response.text();
  mkdirSync(dirname(cached), { recursive: true });
  writeFileSync(cached, text);
  return text;
}

/** The PEP sources at a pinned commit of github.com/python/peps: [{ header, source }] by number. */
async function fetchPeps(commit) {
  const dir = resolve(WEB_CACHE_DIR, `peps-${commit}`);
  if (refresh || !existsSync(dir)) {
    const response = await fetch(`https://codeload.github.com/python/peps/tar.gz/${commit}`, { headers: { "User-Agent": "chrono-text-build/1.0" } });
    if (!response.ok) throw new Error(`Could not download the PEPs: HTTP ${response.status}`);
    const archive = resolve(WEB_CACHE_DIR, `peps-${commit}.tar.gz`);
    writeFileSync(archive, Buffer.from(await response.arrayBuffer()));
    mkdirSync(dir, { recursive: true });
    // Relative paths: GNU tar reads "C:\…" as a remote host.
    execFileSync("tar", ["-xzf", `peps-${commit}.tar.gz`, "-C", `peps-${commit}`, "--strip-components=2", `peps-${commit}/peps`], { cwd: WEB_CACHE_DIR });
  }
  return readdirSync(dir)
    .filter((f) => /^pep-\d+\.rst$/.test(f))
    .map((f) => {
      const source = readFileSync(resolve(dir, f), "utf8");
      return { header: pepHeader(source), source };
    })
    .sort((a, b) => Number(a.header.pep) - Number(b.header.pep));
}

/** Fetching helpers a work module's `load` gets: cached downloads, so reruns work offline. */
const SOURCE_HELPERS = { fetchText, fetchWeb, fetchBytes, refresh };

/** Loads what a book is read from: a Gutenberg text, a vendored file or a web source. */
async function loadSource(book) {
  if (book.load) return book.load(SOURCE_HELPERS);
  if (book.kind === "commission") return fetchCommissionReport();
  if (book.kind === "transcript") return fetchWeb(book.url, "apollo-11-TEC.txt");
  if (book.kind === "peps") return fetchPeps(book.peps.commit);
  if (book.kind === "opinions") {
    return Promise.all(
      book.cases.map(async (c) => {
        const [, volume, page] = /^(.+)\/([^/]+)$/.exec(c.path);
        return { ...c, html: await fetchWeb(`https://static.case.law/${volume}/html/${page}.html`, `cases/${c.path.replace(/\//g, "_")}.html`) };
      }),
    );
  }
  if (book.source) return readFileSync(resolve(ROOT, book.source), "utf8");
  return fetchText(book.gutenberg);
}

/** Citations: "Plessy v. Ferguson", "Art. I, § 8", "163 U. S. 537", "(Ga. 1871)" never end a sentence. */
const LEGAL_SENTENCES = { abbreviations: new Set(["v", "art", "arts", "sec", "secs", "cl", "amend"]), digitStarts: false };

/** A PEP whose Copyright section places it in the public domain (or under CC0). */
const isPublicDomainPep = (source) => /public domain|CC0/i.test(source.slice(Math.max(0, source.search(/^Copyright\s*\n[=-]+/m))));

// ── Chunking into units ───────────────────────────────────────────────────────
/**
 * Chunking helpers a work module's `units(raw, helpers)` gets, bound to the work's language:
 * `groupProse(paragraphs, options)` and `splitSentences(text, options)` take the same options as in
 * scripts/lib/chunker.mjs, with `lang` (and for groupProse a detected `quoteStyle`) already set, and so do
 * `groupVerses(verses, options)` and `groupPlayLines(speeches, options)`. With `marks`, groupProse gives units
 * { text, opens?, closes? } that record the quotation marks it added at a passage's edges, for the merges.
 * `renderUnits(passages, render)` renders grouped passages and gives each the separator its cut took
 * out (`joinBefore`, see seamBetween there), with the language's sentence joiner.
 */
const chunkHelpers = (lang) => ({
  lang,
  groupProse: (paragraphs, options = {}) => groupProse(paragraphs, { quoteStyle: detectQuoteStyle(paragraphs.join(" ")), lang, ...options }),
  splitSentences: (text, options = {}) => splitSentences(text, { lang, ...options }),
  groupVerses: (verses, options = {}) => groupVerses(verses, { lang, ...options }),
  groupPlayLines: (speeches, options = {}) => groupPlayLines(speeches, { lang, ...options }),
  renderUnits: (passages, render) => renderUnits(passages, render, joinerFor(lang)),
  detectQuoteStyle,
  parseProse,
});

/**
 * One scene's (or flight phase's) passages, grouped with groupPlayLines, each with what it keeps for a later merge
 * (speechSeams in scripts/lib/repeats.mjs): a passage that carries on the speech the passage before it ends with names
 * its speaker again, and records that name (`speaker`), what parted the two in the speech (`joinBefore`) and the marks
 * the cut added (`opens`, `closes`), so that a merge of the two reads as one speech, its speaker named once. The
 * built-in play kinds read English plays, where groupPlayLines runs a line that opens in lower case on after the line
 * before with a space; `what` names the scene in an error. Returns [{ text, speaker?, joinBefore?, opens?, closes? }].
 */
function playUnits(speeches, options, what) {
  const passages = groupPlayLines(speeches, options);
  const runsOn = options.lang === "en" ? (line) => /^[a-z]/.test(line) : undefined;
  const seams = speechSeams(passages, speeches, { what, ...(runsOn ? { runsOn } : {}) });
  return passages.map((text, i) => ({ text, ...seams[i] }));
}

/**
 * A book's units. The prose kinds keep the quotation marks groupProse added where it cut a quotation (`opens`,
 * `closes`), and the play kinds what playUnits keeps, so that a merge drops them again (joinUnits in
 * scripts/lib/repeats.mjs) or is not made where one would stay inside the block (joinable).
 * @returns {Array<{ book?: string, section: string, suffix?: string, text: string, opens?: string, closes?: string }>}
 */
function unitsForBook(book, raw, id, reread, lang = "en") {
  if (book.units) return book.units(raw, chunkHelpers(lang));
  if (book.kind === "mormon") {
    return parseBookOfMormon(raw).flatMap((b) =>
      b.chapters.flatMap((verses, c) =>
        groupVerses(verses).map((g) => ({
          book: b.name,
          section: `${b.name} ${c + 1}:`,
          suffix: g.from === g.to ? String(g.from) : `${g.from}–${g.to}`,
          text: g.text,
        })),
      ),
    );
  }
  if (book.kind === "sotu") {
    const quoteStyle = detectQuoteStyle(raw);
    return parseStateOfTheUnion(raw).flatMap((address) =>
      groupProse(address.paragraphs, { quoteStyle, lang, marks: true }).map((unit) => ({ book: address.president, section: address.date, ...unit })),
    );
  }
  if (book.kind === "transcript") {
    return parseSpacelog(raw, { phases: book.phases }).flatMap((section) =>
      playUnits(section.speeches, { lang }, `${id}: ${section.label}`).map((unit) => ({ section: section.label, ...unit })),
    );
  }
  if (book.kind === "peps") {
    // A PEP with little prose (release schedules: mostly tables) is skipped.
    return raw
      // PEP 333 is skipped: PEP 3333 restates it almost word for word.
      .filter(({ header, source }) => book.peps.statuses.test(header.status) && isPublicDomainPep(source) && !book.peps.skip.includes(Number(header.pep)))
      .flatMap(({ header, source }) => {
        const sections = parsePep(source);
        const proseLength = (p) => p.replace(/\n```\n[\s\S]*?\n```/g, "").replace(/`/g, "").length;
        if (sections.reduce((sum, s) => sum + s.paragraphs.reduce((n, p) => n + proseLength(p) + 1, 0), 0) < book.peps.minChars) return [];
        const title = `PEP ${Number(header.pep)} — ${header.title}`;
        const quoteStyle = detectQuoteStyle(source);
        return sections.flatMap((section) => groupProse(section.paragraphs, { quoteStyle, code: true, marks: true }).map((unit) => ({ book: title, section: section.label, ...unit })));
      });
  }
  if (book.kind === "opinions") {
    return raw.flatMap((c) => {
      const sections = parseOpinions(c.html, c);
      const quoteStyle = detectQuoteStyle(sections.flatMap((s) => s.paragraphs).join(" "));
      return sections.flatMap((section) =>
        groupProse(section.paragraphs, { quoteStyle, sentences: LEGAL_SENTENCES, marks: true }).map((unit) => ({ book: `${c.title} (${c.year})`, section: section.label, ...unit })),
      );
    });
  }
  if (book.kind === "bible-json") {
    return parseBibleJson(JSON.parse(raw), { omitted: OMITTED_VERSES }).flatMap((b) =>
      b.chapters.flatMap((chapter, c) => {
        const verses = markVerseQuotes(chapter);
        const byNumber = new Map(verses.map((v) => [v.verse, v]));
        return groupVerses(verses).map((g) => ({
          book: b.name,
          section: `${b.name} ${c + 1}:`,
          suffix: g.from === g.to ? String(g.from) : `${g.from}–${g.to}`,
          text: quoteVersePassage(g.text, byNumber.get(g.from), byNumber.get(g.to)),
        }));
      }),
    );
  }
  if (book.kind === "bible") {
    return parseBible(raw).flatMap((b) =>
      b.chapters.flatMap((verses, c) =>
        groupVerses(verses).map((g) => ({
          book: b.name,
          section: `${b.name} ${c + 1}:`,
          suffix: g.from === g.to ? String(g.from) : `${g.from}–${g.to}`,
          text: g.text,
        })),
      ),
    );
  }
  if (book.kind === "play") {
    // parsePlay gives a speech in prose as one line; groupPlayLines cuts it again at its sentences.
    return parsePlay(raw, { id, ...book.play }).flatMap((scene) =>
      playUnits(scene.speeches, { proseWidth: PLAY_LINE_MAX, lang }, `${id}: ${scene.label}`).map((unit) => ({ section: scene.label, ...unit })),
    );
  }
  if (book.kind === "playset") {
    // A Greek tragedy has no acts or scenes, so sections name the stage of the play.
    const units = parseSpeeches(extractSubStory(raw, book.play.start, book.play.end), { footnoteNumbers: true }).flatMap((s) => playUnits(s.speeches, { lang }, `${id}: ${book.title}`));
    return units.map((unit, i) => ({ section: stageOf(i, units.length, lang), ...unit }));
  }
  if (book.kind === "tale") {
    const story = extractSubStory(raw, book.tale.start, book.tale.end);
    const sections = parseProse(story, { id, startAt: book.tale.start, initialLabel: "Tale", headings: [] });
    const passages = groupProse(sections.flatMap((section) => section.paragraphs), { ...TALE_CHUNKS, quoteStyle: detectQuoteStyle(story), lang, marks: true });
    // Short tales have no chapters, so sections name the stage of the story, in the tale's language.
    return passages.map((unit, i) => ({ section: stageOf(i, passages.length, lang), ...unit }));
  }
  if (book.kind === "letters") {
    const quoteStyle = detectQuoteStyle(raw);
    return parseLetters(raw, book.letters).flatMap((letter) =>
      groupProse(letter.paragraphs, { quoteStyle, lang, marks: true }).map((unit) => ({ section: letter.label, ...unit })),
    );
  }
  const source = book.extract ? extractSubStory(raw, book.extract.start, book.extract.end) : raw;
  const sections = parseProse(source, { id, ...book.prose });
  if (reread) {
    for (const section of sections.filter((s) => reread.sections.test(s.label))) {
      const before = section.paragraphs.length;
      // Sentences (30+ characters) found verbatim earlier are re-read; the rest of the session stays.
      const isReread = (sentence) => repeatKey(sentence).length >= 30 && reread.earlier.includes(repeatKey(sentence));
      section.paragraphs = section.paragraphs.map((p) => splitSentences(p, { lang }).filter((s) => !isReread(s)).join(joinerFor(lang))).filter((p) => /\p{L}/u.test(p));
      if (verbose && before > section.paragraphs.length) console.log(`${id}: ${section.label}: ${before - section.paragraphs.length} paragraph(s) fully re-read`);
    }
  }
  if (book.prose.dedupeEnding) {
    const last = sections.at(-1)?.paragraphs;
    if (last?.length) last[last.length - 1] = dedupeEnding(last[last.length - 1]);
  }
  if (book.kind === "verses") {
    // Numbered verses ("5, 6. The Moral Law …"): the numbers move into the citation, never the card.
    return sections.flatMap((section) => {
      const verses = [];
      for (const paragraph of section.paragraphs) {
        const m = /^(\d+)(?:\s*[,–-]\s*\d+)*\.\s+/.exec(paragraph);
        if (m) {
          const numbers = m[0].match(/\d+/g).map(Number);
          verses.push({ verse: numbers[0], lastVerse: numbers.at(-1), text: paragraph.slice(m[0].length) });
        } else if (verses.length) {
          verses[verses.length - 1].text += ` ${paragraph}`;
        }
      }
      return groupVerses(verses).map((g) => ({
        section: `${section.label} · `,
        suffix: g.from === g.to ? `§${g.from}` : `§${g.from}–${g.to}`,
        text: g.text,
      }));
    });
  }
  const quoteStyle = detectQuoteStyle(source);
  // Each unit records the quotation marks groupProse added at its edges (`opens`, `closes`) for the merges below.
  return sections.flatMap((section) => groupProse(section.paragraphs, { quoteStyle, lang, marks: true }).map((unit) => ({ section: section.label, ...unit })));
}

// ── Main ──────────────────────────────────────────────────────────────────────
const round1 = (n) => Math.round(n * 10) / 10;
mkdirSync(OUT_DIR, { recursive: true });
const manifest = [];
const report = [];
/** The last catalog's entries by id: a work that --only leaves alone keeps its unit count. */
const previous = new Map(existsSync(MANIFEST_FILE) ? JSON.parse(readFileSync(MANIFEST_FILE, "utf8")).map((entry) => [entry.id, entry]) : []);

for (const work of WORKS) {
  const existing = resolve(OUT_DIR, `${work.id}.json`);
  if (only && !only.includes(work.id)) {
    if (!existsSync(existing)) {
      // A work added elsewhere (e.g. another work module) and not built yet stays out of the catalog.
      console.warn(`${work.id}: not built yet, left out of the catalog`);
      continue;
    }
    const kept = JSON.parse(readFileSync(existing, "utf8"));
    // The books' languages, as the last catalog has them, else as the module's books name them.
    const keptLanguages = previous.get(work.id)?.bookLanguages ?? kept.books.map((title) => work.books.find((book) => book.title === title)?.language ?? work.language);
    manifest.push(manifestEntry(work, kept.books, kept.passages.length, previous.get(work.id)?.unitCount ?? kept.passages.length, statSync(existing).size, keptLanguages));
    continue;
  }

  const bookTitles = [];
  /** Each book's language (by index), which a book of another language than its work's sets (`language`). */
  const bookLanguages = [];
  const chunks = [];
  for (const book of work.books) {
    const raw = await loadSource(book);
    // Paragraphs a session merely re-reads from an earlier book of the work are left out.
    const reread = work.rereadSections && { sections: work.rereadSections, earlier: repeatKey(chunks.map((u) => u.text).join(" ")) };
    // A book in another language (a 漢文 book in a Korean work) is cut by that language's rules and budgets, and
    // its units carry it (withLanguage), so it is merged by them too.
    const bookLanguage = book.language ?? work.language;
    const bookUnits = withLanguage(unitsForBook(book, raw, work.id, reread, bookLanguage), bookLanguage, work.language);
    for (const unit of bookUnits) {
      const title = unit.book ?? book.title;
      let bookIndex = bookTitles.indexOf(title);
      if (bookIndex < 0) bookIndex = bookTitles.push(title) - 1;
      if ((bookLanguages[bookIndex] ??= bookLanguage) !== bookLanguage) throw new Error(`${work.id}: book "${title}" has units in ${bookLanguages[bookIndex]} and ${bookLanguage}`);
      chunks.push({ ...unit, bookIndex });
    }
  }
  // A passage repeated word for word elsewhere cannot be placed, so each copy joins a neighbour.
  // Lines of a play or poem stay on their own lines when blocks are joined (a work may set `joiner`);
  // running text joins like sentences of its language (no space in classical Chinese).
  const lang = work.language;
  const joiner = work.joiner ?? (["play", "playset", "transcript"].includes(work.books[0].kind) ? "\n" : joinerFor(lang));
  // A unit's `joinBefore` keeps what separated it from the text before it where it was cut (a line
  // break before a block of its own …), for the merges below; it is left out where it is the joiner.
  for (const chunk of chunks) if (chunk.joinBefore === joiner) delete chunk.joinBefore;
  // PEPs share boilerplate sections ("Security Implications: None known."), so a repeat may join the
  // neighbouring section of its PEP.
  const peps = work.books[0].kind === "peps";
  const repeatBudgets = (lang) => ({ maxLength: scaled(650, lang), hardMax: scaled(900, lang), sentences: { lang } });
  // A book in another language keeps its own joiner and budgets.
  const otherLanguages = [...new Set(chunks.map((chunk) => chunk.lang).filter(Boolean))];
  const deduped = mergeRepeats(chunks, {
    joiner,
    ...repeatBudgets(lang),
    scope: peps ? "book" : "section",
    sentences: { lang, ...(peps ? { codeSpans: true } : {}) },
    languages: Object.fromEntries(otherLanguages.map((other) => [other, { joiner: joinerFor(other), ...repeatBudgets(other) }])),
  });
  if (deduped.unresolved.length) console.warn(`${work.id}: ${deduped.unresolved.length} repeated passage(s) could not be merged, e.g. "${deduped.unresolved[0].slice(0, 80)}"`);
  if (verbose && deduped.merged) console.log(`${work.id}: merged ${deduped.merged} repeated passage(s)`);

  // Boundary review: the review reads these units (never the merged output, so reviews do not
  // cascade) and caches its answers, which are applied here.
  mkdirSync(REVIEW_UNITS, { recursive: true });
  const maxMerged = scaled(MERGED_MAX, lang);
  writeFileSync(resolve(REVIEW_UNITS, `${work.id}.json`), JSON.stringify({ id: work.id, title: work.title, language: lang, joiner, maxMerged, units: deduped.units }));
  const reviewed = applyReviews(deduped.units, work.title, reviews, { joiner, maxMerged });
  reviewStats.merged += reviewed.merged;
  reviewStats.missing += reviewed.missing;
  if (verbose && (reviewed.merged || reviewed.missing)) console.log(`${work.id}: review merged ${reviewed.merged} boundary(ies), ${reviewed.missing} not reviewed yet`);

  // Placement review: it reads the passages as the boundary review left them, and its answers join a
  // passage that cannot be placed on its own to the neighbour that places it (never across a section).
  mkdirSync(PLACEMENT_UNITS, { recursive: true });
  writeFileSync(
    resolve(PLACEMENT_UNITS, `${work.id}.json`),
    JSON.stringify({ id: work.id, title: work.title, language: lang, joiner, maxMerged, books: bookTitles, units: reviewed.units }),
  );
  const placed = applyPlacements(reviewed.units, work.title, placements, { joiner, maxMerged });
  const units = placed.units;
  placementStats.merged += placed.merged;
  placementStats.missing += placed.missing;
  if (verbose && (placed.merged || placed.missing)) console.log(`${work.id}: placement review merged ${placed.merged} passage(s), ${placed.missing} not reviewed yet`);

  const sectionKeys = new Map();
  const sections = [];
  const totalChars = units.reduce((sum, u) => sum + u.text.length, 0);
  let cumulative = 0;
  const passages = units.map((unit) => {
    if (containsBoilerplate(unit.text)) throw new Error(`${work.id}: boilerplate leaked into "${unit.text.slice(0, 80)}"`);
    const key = `${unit.bookIndex}|${unit.section}`;
    if (!sectionKeys.has(key)) sectionKeys.set(key, sections.push([unit.bookIndex, unit.section]) - 1);
    const percent = round1(((cumulative + unit.text.length / 2) / totalChars) * 100);
    cumulative += unit.text.length;
    const tuple = [sectionKeys.get(key), percent, unit.text];
    if (unit.suffix) tuple.push(unit.suffix);
    return tuple;
  });

  const payload = { v: 1, id: work.id, books: bookTitles, sections, passages };
  const json = JSON.stringify(payload);
  writeFileSync(existing, json);
  manifest.push(manifestEntry(work, bookTitles, passages.length, chunks.length, Buffer.byteLength(json), bookLanguages));
  report.push({
    id: work.id,
    passages: passages.length,
    kb: Math.round(Buffer.byteLength(json) / 1024),
    first: sections[passages[0][0]][1],
    last: sections[passages.at(-1)[0]][1],
  });
  if (verbose) {
    console.log(`
${work.id}
  FIRST: ${passages[0][2].slice(0, 140)}
  LAST:  ${passages.at(-1)[2].slice(-140)}`);
  }
}

/**
 * `unitCount`: the passages the work was cut into, before any were merged (verbatim repeats, the boundary and
 * placement reviews).
 * `bookLanguages`: each book's language, listed only when a book's is not the work's (the corpus tests judge its
 * passages' lengths by it).
 */
function manifestEntry(work, books, passageCount, unitCount, bytes, bookLanguages = []) {
  return {
    id: work.id,
    title: work.title,
    ...(work.englishTitle ? { englishTitle: work.englishTitle } : {}),
    language: work.language,
    ...(work.langTag ? { langTag: work.langTag } : {}),
    author: work.author,
    category: work.category,
    isSeries: books.length > 1,
    format:
      work.format ??
      { bible: "verse", "bible-json": "verse", mormon: "verse", verses: "verse", play: "play", playset: "play", transcript: "play", peps: "code" }[work.books[0].kind] ??
      "prose",
    yearLabel: work.yearLabel,
    description: work.description,
    ...(work.credit ? { credit: work.credit } : {}),
    ...(work.caution ? { caution: work.caution } : {}),
    ...(work.oldHangul ? { oldHangul: true } : {}),
    ...(work.smallHan ? { smallHan: true } : {}),
    passageCount,
    unitCount,
    bookCount: books.length,
    books,
    ...(bookLanguages.some((language) => language !== work.language) ? { bookLanguages } : {}),
    file: `books/${work.id}.json`,
    bytes,
  };
}

// The catalog is listed alphabetically by full title ("The Great Gatsby" files under T).
manifest.sort((a, b) => a.title.localeCompare(b.title, "en"));

if (writeCatalog) {
  writeFileSync(
    CATALOG_FILE,
    `// AUTO-GENERATED by scripts/build-books.mjs — do not edit by hand. Run \`npm run build:books\`.\n` +
      `import type { WorkMeta } from "./types";\n\n` +
      `export const CATALOG: WorkMeta[] = ${JSON.stringify(manifest, null, 2)};\n`,
  );
  writeFileSync(MANIFEST_FILE, JSON.stringify(manifest, null, 2));
}

console.table(report);
console.log(`Boundary review: ${reviewStats.merged} boundaries merged, ${reviewStats.missing} reviewable boundaries not reviewed yet`);
console.log(`Placement review: ${placementStats.merged} merges, ${placementStats.missing} passages not reviewed yet`);
