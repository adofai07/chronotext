#!/usr/bin/env node
// Checks one built book file against the corpus rules in src/data/books.test.ts, before the work is
// in the catalog (e.g. while a work module is being written):
//
//   node scripts/check-book.mjs <id> [--lang=ko|lzh|ja|es|de|fr] [--book-langs=lzh,ko] [--poems] [--tale] [--short] [--format=code] [--ends=<regex>] [--cut-limit=<fraction>] [--unclosed-quotes] [--old-hangul]
//
//   --lang    the work's language, which scales the character budgets (default en); a Japanese passage
//             may also end with a closing 」 or 』 (「そうか」), and must not keep Aozora's notation; a Spanish
//             one may also end with a closing » («¡Vamos!»), but on a comma only where its last line is a
//             letter's closing line ("Queda de usted su afectísimo amigo,"), must pair its «» (a » that opens a
//             paragraph of a quotation running over several reopens it), and must not keep Gutenberg's
//             [Ilustración] and [Nota] or Wikisource's [[links]]; a German one pairs „ with the “ (or ”) that
//             closes it, its »« the other way round, and a French one its « » with their spaces, a guillemet de
//             suite reopening a quotation (quotesUnpaired, curlyUnpaired), and must set its marks with French
//             spacing throughout (spacingFault)
//   --book-langs  each book's language, in order, for a work with a book in another language than its own
//             (--book-langs=lzh,ko: the 漢文 해례본, then the 언해본): each book's passages are judged by its
//             language's budgets, the length and median rules language by language; implied once the
//             manifest lists the work with its `bookLanguages`
//   --poems   lines may end unpunctuated
//   --tale    a short tale, as the corpus tests' SHORT_TALES: at least 18 passages as cut, the five stage
//             sections (Beginning, Early, Middle, Late, Finale; with --lang=ja 冒頭, 序盤, 中盤, 終盤, 結末, or
//             instead the story's own parts, at least two; with --lang=es Comienzo, Primera parte, Mitad, Última
//             parte, Final; with --lang=de Anfang, Erster Teil, Mitte, Letzter Teil, Schluss; with --lang=fr Début,
//             Première partie, Milieu, Dernière partie, Fin), its first and last passages within 4% of the ends,
//             and a median of at least 60 characters
//   --short   a short work, as the corpus tests' SHORT_WORKS: at least 100 passages as cut (instead of more
//             than 250), at least 3 sections, its first and last passages within 2% of the ends, and the length
//             and median rules of its language
//   --format  the work's format, when public/books/manifest.json does not list the work yet: "code"
//             checks the prose outside code blocks and spans, as the corpus tests do
//   --ends    where a passage may end, as a regex tested against its trimmed text, replacing the
//             sentence-ending rule for a text that rarely punctuates (--ends="(니라|하라|도다)$");
//             the corpus tests take the same rule from OWN_ENDINGS
//   --cut-limit  the share of passages that may end mid-sentence (default 0.005), for a work the corpus
//             tests give its own limit (krv-bible: 0.015; fukuo-jiden: 0.025 and ley-de-enjuiciamiento-criminal:
//             0.01, the CUT_LIMIT their modules export; the Spanish works' CUT_LIMITS_ES in the corpus tests)
//   --unclosed-quotes  a passage may leave a 「 open, though every 」 in it must close a 「 before it, for a
//             work whose print seldom closes one (the corpus tests' UNCLOSED_QUOTES: fukuo-jiden)
//   --old-hangul  count an Old Hangul syllable (conjoining jamo) as one character and its tone mark as none,
//             as the corpus tests do for `oldHangul` works (readerLength); implied once the manifest lists
//             the work as one
//
// Prints each rule with its measured value and exits with 1 if any fails.

import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired, spacingFault, taleStagesFor } from "./lib/corpus-rules.mjs";
import { readerLength, scaled } from "./lib/languages.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const id = process.argv[2];
const flag = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const lang = flag("lang") ?? "en";
const poems = process.argv.includes("--poems");
const tale = process.argv.includes("--tale");
const short = process.argv.includes("--short");
const unclosedQuotes = process.argv.includes("--unclosed-quotes");
/** The sections of a short tale with no parts of its own, named by the stage of the story in its language. */
const STAGES = taleStagesFor(lang);
const ends = flag("ends") && new RegExp(flag("ends"), "u");
const cutLimit = Number(flag("cut-limit") ?? 0.005);
if (!id || id.startsWith("--")) {
  throw new Error("usage: node scripts/check-book.mjs <id> [--lang=ko|lzh|ja|es|de|fr] [--book-langs=lzh,ko] [--poems] [--tale] [--short] [--format=code] [--ends=<regex>] [--cut-limit=<fraction>] [--unclosed-quotes] [--old-hangul]");
}
const manifest = resolve(ROOT, "public/books/manifest.json");
const listed = existsSync(manifest) ? JSON.parse(readFileSync(manifest, "utf8")).find((w) => w.id === id) : undefined;
const format = flag("format") ?? listed?.format ?? "prose";
const oldHangul = process.argv.includes("--old-hangul") || listed?.oldHangul === true;
const work = JSON.parse(readFileSync(resolve(ROOT, `public/books/${id}.json`), "utf8"));
const texts = work.passages.map(([, , text]) => text);
const chars = (n, language = lang) => scaled(n, language);
/** Each book's language: --book-langs, else the manifest's `bookLanguages`, else the work's. */
const bookLanguages = flag("book-langs")?.split(",") ?? listed?.bookLanguages ?? [];
if (bookLanguages.length && bookLanguages.length !== work.books.length) throw new Error(`--book-langs lists ${bookLanguages.length} languages for ${work.books.length} books (${work.books.join(", ")})`);
const languageOf = ([section]) => bookLanguages[work.sections[section][0]] ?? lang;

// The corpus tests' rule (BOILERPLATE in src/data/books.test.ts): three asterisks are Gutenberg's (its *** START /
// *** END markers, a row of asterisks), but not where they stand for a name the print suppresses ("el señor de M***",
// "la condesa de ***", "M. ***", "« *** »", "der *** Kirche"), follow a comma or more asterisks, or follow a question
// or an exclamation mark and its space where a comma or a word in lower case comes next ("ne compte plus ? ***, qui",
// "une grande création ! *** vint"); the last is matched apart (ASTERISKS_AFTER_MARK), without the flag i, under which
// \p{Ll} would take a capital too.
const BOILERPLATE = /project gutenberg|gutenberg\.org|\bebook\b|start of (the|this) project|end of (the|this) project|(?<!\p{L} ?|\bM\. |[„«‚‹(][ \u202F]?|, |\*|[?!] )\*\*\*(?![ \u202F]*»)/iu;
const ASTERISKS_AFTER_MARK = /(?<=[?!] )\*\*\*(?!,| \p{Ll})/u;
const isBoilerplate = (text) => BOILERPLATE.test(text) || ASTERISKS_AFTER_MARK.test(text);
// The corpus tests' allowance for the Bundesverfassungsgericht (COURT_BRACKETS in src/data/books.test.ts): the page of
// a decision it quotes, in square brackets after a figure, a full stop or an outline's letters ("BVerfGE 35, 263
// [274]"), and its asides in angle brackets ("<insbesondere S. 15 ff.>"), taken out before the markup rule is applied.
const COURT_BRACKETS = /(?<=[\d.] |\b\p{Ll}{1,3} )\[\d+\]|<[^<>="/\n]*[ .][^<>="/\n]*>/gu;
const COURT_BRACKETS_WORKS = new Set(["entscheidungen-des-bundesverfassungsgerichts"]);
// Code works are checked outside their code, as in the corpus tests.
const CODE_BLOCKS = /\n```\n[\s\S]*?\n```/g;
const withoutCode = (text) => text.replace(CODE_BLOCKS, " [code]").replace(/`[^`\n]*`/g, "code");
const prose = (text) => (format === "code" ? withoutCode(text) : text);
const count = (text, re) => (text.match(re) ?? []).length;
/** True when a 」 in `text` closes no 「 before it. */
const closesUnopened = (text) => {
  let depth = 0;
  for (const [mark] of text.matchAll(/[「」]/g)) if ((depth += mark === "「" ? 1 : -1) < 0) return true;
  return false;
};
// With --unclosed-quotes a passage may leave a 「 open, as its print does, but not close one it never opened.
const corners = (t) => (unclosedQuotes ? closesUnopened(t) : count(t, /「/g) !== count(t, /」/g));
// As in the corpus tests, the size and shares are of the passages the build cut the work into before any
// were merged (the manifest's unitCount); for a work the manifest does not list yet, of its passages.
const units = listed?.unitCount ?? texts.length;
const fraction = (list) => list.length / units;
// An Old Hangul syllable is several code points (L V T jamo, a tone mark) but one character to a reader, and its
// tone mark none. Each language's passages are judged by its budgets.
const byLanguage = new Map();
for (const passage of work.passages) {
  if (!byLanguage.has(languageOf(passage))) byLanguage.set(languageOf(passage), []);
  byLanguage.get(languageOf(passage)).push(readerLength(passage[2], oldHangul));
}
const languages = [...byLanguage.keys()];
const long = languages.reduce((sum, language) => sum + byLanguage.get(language).filter((n) => n > chars(650, language)).length, 0);
// A passage's own language may have marks of its own to pair (quotesUnpaired: «» in Spanish and French, the guillemets
// either way round in German), and German closes „ with “ (curlyUnpaired).
const unbalanced = work.passages
  .map((passage) => [prose(passage[2]), languageOf(passage)])
  .filter(([t, language]) => curlyUnpaired(t, language) || count(t, /"/g) % 2 === 1 || corners(t) || count(t, /『/g) !== count(t, /』/g) || quotesUnpaired(t, language))
  .map(([t]) => t);
// Where a passage may end and what markup it must not keep depend on its language (scripts/lib/corpus-rules.mjs).
const complete = ends ? (t) => ends.test(t) : endsComplete;
const cut = work.passages.map((passage) => [withoutCode(passage[2]).trim(), languageOf(passage)]).filter(([t, language]) => !complete(t, language)).map(([t]) => t);
const marked = work.passages
  .filter((passage) => markupFor(languageOf(passage)).test(COURT_BRACKETS_WORKS.has(id) ? prose(passage[2]).replace(COURT_BRACKETS, "") : prose(passage[2])))
  .map(([, , t]) => t);
// A French passage sets its marks with French spacing, as the corpus tests require (spacingFault); no other language has
// such a rule, so the rule is shown only for a work with French passages.
const unspaced = work.passages
  .map((passage) => [passage[2], spacingFault(prose(passage[2]), languageOf(passage))])
  .filter(([, fault]) => fault)
  .map(([t, fault]) => `${JSON.stringify(fault.found)} → ${JSON.stringify(fault.expected)} in "${t.slice(0, 60)}…"`);
const percents = work.passages.map(([, percent]) => percent);
// A passage sits at its midpoint, so a short tale or work starts and ends a little further from 0 and 100.
const edge = tale ? 4 : short ? 2 : 0.5;
const labels = work.sections.map(([, label]) => label);
// A Japanese tale with parts of its own keeps them; any other tale is cited by the stages of the story.
const ownParts = tale && lang === "ja" && !labels.some((label) => STAGES.includes(label));

const books = bookLanguages.length ? ` · books in ${bookLanguages.join(", ")}` : "";
console.log(`${id}: ${texts.length} passages (${units} as cut) · lang ${lang}${books} · format ${format}${tale ? " · short tale" : ""}${short ? " · short work" : ""}${ends ? ` · ends ${ends}` : ""}${oldHangul ? " · Old Hangul syllables count as one" : ""}`);
/** One language's passages, shortest first, and what names them in a rule when the work has several languages. */
const of = (language) => {
  const lengths = byLanguage.get(language).sort((a, b) => a - b);
  return { lengths, median: lengths[Math.floor(lengths.length / 2)], name: languages.length > 1 ? ` (${language}: ${lengths.length} passages)` : "" };
};
const rules = [
  tale ? ["at least 18 passages as cut", units, units >= 18] : short ? ["at least 100 passages as cut", units, units >= 100] : ["more than 250 passages as cut", units, units > 250],
  ownParts
    ? ["at least 2 sections, the tale's own parts", labels.join(", "), labels.length >= 2]
    : tale
      ? [`sections ${STAGES.join(", ")}`, labels.join(", "), labels.join() === STAGES.join()]
      : ["at least 3 sections", work.sections.length, work.sections.length >= 3],
  ...languages.flatMap((language) => {
    const { lengths, name } = of(language);
    return [
      [`shortest passage ≥ ${chars(10, language)}${name}`, lengths[0], lengths[0] >= chars(10, language)],
      [`longest passage ≤ ${chars(900, language)}${name}`, lengths.at(-1), lengths.at(-1) <= chars(900, language)],
    ];
  }),
  [`≤ 0.2% over ${languages.map((language) => chars(650, language)).join(" / ")} characters`, long / units, long / units <= 0.002],
  ...languages.map((language) => {
    const { median, name } = of(language);
    const [low, high] = [chars(tale ? 60 : 100, language), chars(360, language)];
    return [`median between ${low} and ${high}${name}`, median, median >= low && median <= high];
  }),
  ["≤ 0.5% unbalanced quotation marks", fraction(unbalanced), fraction(unbalanced) <= 0.005, unbalanced],
  [`≤ ${+(cutLimit * 100).toFixed(2)}% ending mid-sentence`, fraction(cut), poems || fraction(cut) <= cutLimit, cut.map((t) => `…${t.slice(-50)}`)],
  ["no boilerplate", texts.filter(isBoilerplate).length, !texts.some(isBoilerplate), texts.filter(isBoilerplate)],
  ["no markup", marked.length, marked.length === 0, marked],
  ...(languages.includes("fr") ? [["French spacing throughout", unspaced.length, unspaced.length === 0, unspaced]] : []),
  [`spans 0–${edge}% to ${100 - edge}–100%`, `${percents[0]}–${percents.at(-1)}`, percents[0] <= edge && percents.at(-1) >= 100 - edge && percents.every((p, i) => i === 0 || p >= percents[i - 1])],
  ["no verbatim repeats", texts.length - new Set(texts).size, new Set(texts).size === texts.length],
];

let failed = 0;
for (const [rule, value, ok, examples] of rules) {
  console.log(`${ok ? "ok  " : "FAIL"} ${rule}: ${typeof value === "number" && value < 1 && value > 0 ? `${(value * 100).toFixed(2)}%` : value}`);
  if (!ok) {
    failed++;
    for (const example of (examples ?? []).slice(0, 5)) console.log(`       ${example.slice(0, 160)}`);
  }
}
process.exit(failed ? 1 : 0);
