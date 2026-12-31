// Code pénal: France's criminal code in force, the code of 1992 (lois n° 92-683 to 92-686 of 22 July 1992, in
// force since 1 March 1994) with every amendment since, in its two parts: the partie législative, the code as
// Parliament enacts it (its seven livres and the Livre IV bis on war crimes), and the partie réglementaire, the
// décrets en Conseil d'État that define the contraventions and apply the code.
//
// Source: the DILA's LEGI base (the consolidated codes Légifrance serves), read from its full stock,
// Freemium_legi_global_20261108-140000.tar.gz of 8 November 2026 (https://echanges.dila.gouv.fr/OPENDATA/LEGI/;
// 1,260,809,118 bytes, SHA-256 90c9dc4a0a362943eef055881f00a727ac5d5f08fb9b4ec472e9da6da572bda2). The code
// (LEGITEXT000006070719) was taken out of it once, unchanged, with scripts/works/fr/_legi.mjs, which keeps each
// section and each article version in force on the stock's own day (LEGI_AS_OF, 8 November 2026), and vendored as
// scripts/sources/code-penal/legi-LEGITEXT000006070719.tar.gz (491 sections, 1,301 articles; SHA-256 in CODE below,
// checked on every build with the archive's manifest). The text is the code as it stood on that day, every article
// in the version then in force. The Licence Ouverte 2.0 lets anyone redistribute the files, crediting the DILA with
// the file's URL, name and date (`credit`, dilaCredit in _dila.mjs).
//
// What is kept: every article in force, in the order of the code, under the headings of its livres, titres,
// chapitres, sections and paragraphes, each article labelled as French law cites it ("Article 121-1", "Article
// R610-1"), each alinéa and each item of a list a line of its own. Left out: the DILA's notes on an article (NOTA:
// when a change comes into force, where an article was moved from), which are not the code's text and which
// _legi.mjs never reads, and what the DILA writes into an article's text in square brackets, its own notes on a
// decision of the Conseil constitutionnel: "[Dispositions déclarées non conformes à la Constitution par la décision
// …]", which stands where the Conseil struck words out (art. 131-21's last alinéa; in art. 131-26-2 an item of its
// list that the Conseil struck out whole). Those notes are taken out with the punctuation they leave dangling, so the
// sentence reads as the law now reads (ERRATA, each of which must match once).
//
// Typography, as the corpus normalises it (README, French conventions): LEGI types the guillemets of the official
// text as straight quotation marks set apart by spaces (" Art. 226-28.-Le fait… "), and as “ ” in its newer
// records; they become « » (frenchQuotes), the « of a quotation that runs over several alinéas, which LEGI repeats at
// the head of each, a guillemet de suite (»), as French sets it, and in art. R711-3 the dash of each item set apart
// from the mark after it ("- « tribunal judiciaire » par…", where LEGI runs them together). LEGI types the œ of
// "œuvre", "manœuvre", "sœur" and "mœurs" as "oe" in its older records and as œ in its newer ones; the older ones
// take it too (ligatures: every "oeu", the only form the code holds; "moelle", "coercitive" and "coefficient" keep
// their o and e). Each item that opens "I.-", "I. -" or "II. ―" opens "I. – ", as the Journal officiel sets it
// (itemLine in _legi.mjs), and French spacing is set on every line (frenchSpacing). The capitals keep LEGI's
// accents (Etat, as the Journal officiel printed the code).
//
// Books and sections: one book per part, "Partie législative" and "Partie réglementaire - Décrets en Conseil
// d'Etat", as LEGI heads them; one section per titre, cited with its livre as French cites the code ("Livre Ier,
// titre II : De la responsabilité pénale"), or per livre where a livre has no titres ("Livre VI : Des
// contraventions"). The headings below the titre (chapitres, sections, paragraphes) are lines of the text, each set
// once, before the first article under it.
//
// Passages: each section is grouped by groupStatute (scripts/works/ko/_lawgo.mjs) bound to French, which cuts between
// articles where it can, then before an alinéa, then between the items of a list (ITEM and FIRST_ITEM in _legi.mjs:
// 1°, a), I. –, 1., a dash), into passages near the French budgets; an article's label and the headings above it stay
// with its text, a line that introduces a list stays with the list, and a passage ends on a sentence or clause, or
// on an item of a list (PASSAGE_END). A line longer than a card is cut at its sentences, by the French sentence rules
// with the abbreviations the code uses (CODE_ABBREVIATIONS: art., in the articles it quotes, "« Art. 226-25.-I.-…"; the
// references "L. 121-1", "R. 610-1", "D. 123-19" are initials, which no sentence ends on), and its sentences into
// pieces groupStatute may cut between where it must (codeSentences: at a clause's ; or :, else at a comma, else before
// a conjunction), so that no passage runs past a card. The code's definitions run to sentences of a thousand
// characters with no semicolon or colon (the aggravating circumstances of the violences, the cases of extradition),
// so some passages end inside a sentence (CUT_LIMIT) and open in lower case (START_LIMIT). The code repeats itself
// word for word (the same list of complementary penalties closes many chapters), and a passage that would repeat
// another is joined to a neighbour or cut again with it (uniqueUnits), so that every passage is unique and fits on a
// card. A passage cut inside a quotation closes it and the next reopens it, with their narrow no-break space,
// recorded as its `closes` and `opens`; a passage that opens on a guillemet de suite reopens it itself.
//
// The reader of a code (readCode, codeSections, codeUnits, codeBook and the helpers around them) is exported for the
// other codes read from LEGI the same way: code-de-procedure-penale, code-de-procedure-civile and code-du-travail; and
// codeUnits for the Code civil of 1804 (code-civil-des-francais), grouped the same way with its own items.

import { fileURLToPath } from "node:url";
import { sentenceEndFor } from "../../lib/corpus-rules.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { scaled } from "../../lib/languages.mjs";
import { repeatKey } from "../../lib/repeats.mjs";
import { clausePoints } from "../../lib/sources/long-sentences.mjs";
import { groupStatute } from "../ko/_lawgo.mjs";
import { dilaCredit } from "./_dila.mjs";
import { FIRST_ITEM, ITEM, LEGI_AS_OF, LEGI_STOCK, legiWork } from "./_legi.mjs";

const ID = "code-penal";

// ── The LEGI codes (shared with code-de-procedure-penale, code-de-procedure-civile and code-du-travail; codeUnits
//    with code-civil-des-francais) ────────────────────────────────────────────────────────────────────────────

/** The stock the codes were taken from, as each archive's manifest names it. */
export const STOCK = { file: LEGI_STOCK.file, sha256: "90c9dc4a0a362943eef055881f00a727ac5d5f08fb9b4ec472e9da6da572bda2", asOf: LEGI_AS_OF };

/** The credit the Licence Ouverte asks for: the DILA, the base, the stock's name and date, linked to it. */
export const LEGI_CREDIT = dilaCredit("LEGI", STOCK.file);

/**
 * The words a full stop never ends a sentence after in the codes, beyond the French rules' own (scripts/lib/chunker.mjs:
 * al., cf., the initials of "L. 121-1" and "R. 610-1"): art., which the articles that quote another set before its
 * number ("« Art. 226-25.-I.-Le fait…»"), in lower case without its stop.
 */
export const CODE_ABBREVIATIONS = ["art"];

/**
 * Where a passage of a French statute may end: on a sentence or a clause, as anywhere in the corpus (sentenceEndFor in
 * scripts/lib/corpus-rules.mjs), or on an item of a list, which a code may end without a stop ("3° Les personnes
 * morales,"): a passage whose last line opens as an item does (ITEM in _legi.mjs). For the corpus tests' OWN_ENDINGS
 * and `node scripts/check-book.mjs <id> --lang=fr --ends=<PASSAGE_END.source>`.
 */
export const PASSAGE_END = new RegExp(`(?:${sentenceEndFor("fr").source})$|(?:^|\\n)${ITEM.source.slice(1)}[^\\n]*$`, "u");

/**
 * An abbreviation at a passage's end, which no passage may end on: al., cf., chap., or an initial ("L.", "R."), but the
 * Roman numerals a sentence may end on ("prévue au I.", "du livre V.") and the letter that ends an article's number
 * ("des articles 380-2-1 A ou 380-2-1 B."). Not art., which is a word too ("de son commerce ou de son art."), and which
 * the sentence rules never end a sentence on before the figure it abbreviates.
 */
export const ABBREVIATION_END = /(?<![\p{L}\p{N}])(?:(?<!\d )[A-HJ-UWYZ]|al|cf|chap)\.$/u;

/**
 * The guillemets of an article's lines, as LEGI types them: straight quotation marks set apart by spaces (" mot "),
 * or “ ” in its newer records, become « » (French spacing then sets their narrow no-break space). A quotation that
 * runs over several alinéas opens each of them again, which a « at a line's head while one is open shows: that mark
 * becomes a guillemet de suite (»), which French sets there. Read in order through the article: a straight mark opens
 * a quotation where none is open and closes the one that is; “ opens one, ” closes one. Throws, naming `where`, on a
 * mark that cannot be read so (one that opens straight after a letter or a figure, one that closes straight before
 * one, a ” with no quotation open, a “ inside one, a quotation left open at the article's end): a module puts such a
 * mark right with an erratum first.
 */
export function frenchQuotes(lines, where = "frenchQuotes") {
  let open = false;
  const out = lines.map((line) =>
    line.replace(/["“”]/g, (mark, at) => {
      const before = line[at - 1] ?? "";
      const after = line[at + 1] ?? "";
      const fail = (why) => {
        throw new Error(`${where}: ${why}: "${line.slice(Math.max(0, at - 40), at + 40)}"`);
      };
      const opening = mark === "“" || (mark === '"' && !open);
      if (open && at === 0 && mark !== "”") return "»";
      if (opening) {
        if (open) fail("a quotation opened inside another");
        if (/[\p{L}\p{N}]/u.test(before) || !after) fail("a quotation mark that opens nothing");
        open = true;
        return "«";
      }
      if (!open) fail("a quotation mark that closes nothing");
      if (/[\p{L}\p{N}]/u.test(after) || at === 0) fail("a quotation mark that closes nothing");
      open = false;
      return "»";
    }),
  );
  if (open) throw new Error(`${where}: a quotation left open at the end of the article`);
  return out;
}

/**
 * A line with the œ that LEGI's older records type as "oe" (in "oeuvre", "manoeuvre", "soeur", "moeurs": every "oeu"
 * of the codes, the only form they hold), and the number of them set.
 */
export function ligatures(line) {
  let count = 0;
  const text = line.replace(/([Oo])eu/g, (_, o) => {
    count++;
    return `${o === "O" ? "Œ" : "œ"}u`;
  });
  return { text, count };
}

/** A table's rows as lines, each row's cells joined by a spaced en dash (Code du travail, art. L1235-3). */
export const tableLines = (rows) => rows.map((row) => row.filter(Boolean).join(" – "));

/** A heading as a label or a book's title shows it: no stop at its end. */
const unstopped = (heading) => heading.replace(/\.$/, "");

/**
 * The text of a code read from its vendored archive: `spec` is { work, text, archive, sha256, parts, labels,
 * errata }, `labels` a function of an article's number giving its label where articleLabel has none (null for
 * none), `errata` { article id: [[from, to, count?]] } applied to its raw HTML. Returns { articles: [{ id, num,
 * label, path, lines }], ligatures, quoted }, `path` the headings above the article (œ and French spacing set), `lines` its
 * alinéas and items as the corpus sets them: guillemets (frenchQuotes), œ (ligatures), French spacing. `ligatures`
 * counts the œ set, `quoted` the articles whose guillemets were read.
 */
export function readCode(spec) {
  const { text, archive, sha256, parts = null, errata = {} } = spec;
  const where = (id) => `${spec.work} ${id}`;
  // The labels of the numbers articleLabel does not know ("préliminaire", "ANNEXE, art. 1"), from the module's rule.
  const tree = legiWork(archive, sha256, { text, parts, content: false });
  const labels = {};
  for (const article of tree.articles) {
    const label = spec.labels?.(article.num);
    if (label) labels[article.num] = label;
  }
  const unused = Object.keys(errata).filter((id) => !tree.articles.some((article) => article.id === id));
  if (unused.length) throw new Error(`${spec.work}: errata for articles the code does not hold: ${unused.join(", ")}`);
  const read = legiWork(archive, sha256, { text, parts, labels, errata, table: tableLines });
  let set = 0;
  let quoted = 0;
  const titles = new Set();
  const articles = read.articles.map((article) => {
    const raw = article.lines.map((line) => {
      const { text: line2, count } = ligatures(line);
      set += count;
      return line2;
    });
    if (raw.some((line) => /["“”]/.test(line))) quoted++;
    const lines = frenchQuotes(raw, where(`${article.label} (${article.id})`)).map(frenchSpacing);
    const bad = lines.find((line) => /[[\]]|\(\d\)|\(\*\)/.test(line));
    if (bad) throw new Error(`${where(article.id)}: a note of the DILA's left in the text: "${bad.slice(0, 80)}"`);
    const path = article.path.map((p) => {
      const { text: title, count } = ligatures(p.title);
      if (!titles.has(p.id)) set += count;
      titles.add(p.id);
      return { id: p.id, title: frenchSpacing(title) };
    });
    return { id: article.id, num: article.num, label: article.label, path, lines };
  });
  return { articles, ligatures: set, quoted };
}

/**
 * A heading as a label shows it: its stop taken off, and a name the source sets in capitals ("LA RÉSOLUTION AMIABLE
 * DES DIFFÉRENDS") in the sentence case `cased` gives it ({ capitals: sentence case }), with its number's word in
 * sentence case too ("TITRE XXXII" → "Titre XXXII"). Throws on a name in capitals `cased` does not give, so that each
 * is read before it is set.
 */
export function headingLabel(heading, cased = {}) {
  const text = unstopped(heading);
  const m = /^(\S+(?: \S+){0,3}?)(\u00A0: )(.+)$/u.exec(text);
  const [number, colon, name] = m ? [m[1], m[2], m[3]] : [text, "", ""];
  const word = (w) => (/^\p{Lu}{2,}(?:-\p{Lu}+)?$/u.test(w) && !/^[IVXLC]+$/.test(w) ? `${w[0]}${w.slice(1).toLowerCase()}` : w);
  const numberCased = number.split(" ").map((w, i) => (i === 0 ? word(w) : w)).join(" ");
  if (!name) return numberCased;
  if (/\p{Ll}/u.test(name)) return `${numberCased}${colon}${name}`;
  if (!Object.hasOwn(cased, name)) throw new Error(`headingLabel: no sentence case for the heading in capitals "${name}"`);
  return `${numberCased}${colon}${cased[name]}`;
}

/**
 * A section's label from the headings that make it, from the level under the book's down: the first as it reads
 * without its name, the last with it, the levels joined with a comma and each after the first in lower case, as
 * French cites a code ("Livre II, titre III : Du jugement des contraventions").
 */
export function sectionLabel(headings, cased = {}) {
  const labels = headings.map((heading) => headingLabel(heading, cased));
  return labels
    .map((label, i) => {
      const number = i < labels.length - 1 ? label.split("\u00A0: ")[0] : label;
      return i === 0 ? number : `${number[0].toLowerCase()}${number.slice(1)}`;
    })
    .join(", ");
}

/**
 * The sections of a code: runs of articles in order, each { book, label, blocks }, `book` the title of the heading at
 * `bookLevel` of its path (or `fallback(article)` where its path is not that deep: the CPP's article préliminaire),
 * `label` that of the `sectionDepth` headings under it (sectionLabel), or the book's title where there are none,
 * and `blocks` its articles for groupStatute: { id, headings, lines }, `headings` the deeper headings the article is
 * the first under (each set once) and then its label. `bookLevel` null gives one book, `title`. Throws on a section
 * that comes twice.
 */
export function codeSections(articles, { bookLevel, sectionDepth, cased = {}, title, fallback = (article) => ({ book: article.label, label: article.label }) }) {
  const sections = [];
  let previous = [];
  for (const article of articles) {
    const path = article.path;
    let book;
    let label;
    let from;
    if (bookLevel === null) {
      book = title;
      const levels = path.slice(0, sectionDepth);
      label = levels.length ? sectionLabel(levels.map((p) => p.title), cased) : fallback(article).label;
      from = levels.length;
    } else if (path.length > bookLevel) {
      book = headingLabel(path[bookLevel].title, cased);
      const levels = path.slice(bookLevel + 1, bookLevel + 1 + sectionDepth);
      label = levels.length ? sectionLabel(levels.map((p) => p.title), cased) : book;
      from = bookLevel + 1 + levels.length;
    } else {
      ({ book, label } = fallback(article));
      from = path.length;
    }
    let section = sections.at(-1);
    if (!section || section.book !== book || section.label !== label) {
      if (sections.some((s) => s.book === book && s.label === label)) throw new Error(`codeSections: the section "${book} / ${label}" comes twice`);
      sections.push((section = { book, label, blocks: [], from }));
      previous = path.slice(0, from);
    }
    const deeper = path.slice(from);
    let same = 0;
    const before = previous.slice(from);
    while (same < deeper.length && same < before.length && deeper[same].id === before[same].id) same++;
    previous = path;
    section.blocks.push({ id: article.id, headings: [...deeper.slice(same).map((p) => p.title), article.label], lines: article.lines });
  }
  return sections.map(({ from, ...section }) => section);
}

/**
 * A run of passages with the quotations a cut leaves open closed at its end and reopened at the next one's start,
 * with their narrow no-break space (the marks recorded as `closes` and `opens`, which a merge drops again: joinUnits
 * in scripts/lib/repeats.mjs); a passage that opens on a guillemet de suite reopens the quotation itself. Throws on a
 * quotation inside another, which the codes never open, and on one left open at the run's end.
 */
export function carryQuotes(units, what = "carryQuotes") {
  let open = false;
  const out = units.map((unit) => {
    const suite = /^»[\u202F\u00A0]/.test(unit.text);
    const opens = open && !suite ? "«\u202F" : "";
    let text = `${opens}${unit.text}`;
    let depth = 0;
    for (const { 0: mark, index } of text.matchAll(/[«»]/g)) {
      const lineStart = index === 0 || text[index - 1] === "\n";
      if (mark === "«") depth++;
      else if (lineStart) depth = Math.max(depth, 1);
      else depth--;
      if (depth > 1 || depth < 0) throw new Error(`${what}: a quotation inside another, or one closed twice: "${text.slice(0, 80)}"`);
    }
    const closes = depth ? "\u202F»" : "";
    open = depth > 0;
    text = `${text}${closes}`;
    return { ...unit, text, ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) };
  });
  if (open) throw new Error(`${what}: a quotation left open at the end`);
  return out;
}

/**
 * The longest piece of a sentence the codes' grouping works with. groupStatute cuts a line longer than a card at its
 * sentences, and a sentence still longer than a card (or than the room an article's headings leave its first line)
 * after the comma nearest its middle; it throws on a sentence with no comma there. The codes' sentences are cut here
 * first, before groupStatute sees them (codeSentences), each longer than CLAUSE_PIECE: at its clauses (after ; or :,
 * clausePoints in scripts/lib/sources/long-sentences.mjs), else after a comma, else before a conjunction (et, ou,
 * soit), else between two words, nearest the middle, again and again. groupStatute then has pieces to choose from: it
 * ends a passage after one only where it must (the cut costs it as much as one inside a sentence), and a cut it makes
 * so falls on a clause where it can. CLAUSE_PIECE is short enough for the room the longest headings leave an article's
 * first line (the CPP's Chapitre VI of the Livre V's Titre VII quater runs to 400 characters), and a piece is never
 * shorter than CLAUSE_MIN.
 */
export const CLAUSE_PIECE = scaled(200, "fr");
const CLAUSE_MIN = scaled(60, "fr");

/** The places a sentence may be cut, by kind: after ; or :, after a comma, before a conjunction; outside a parenthesis. */
function sentencePoints(sentence) {
  const outside = (at) => {
    const before = sentence.slice(0, at);
    return (before.match(/\(/g) ?? []).length === (before.match(/\)/g) ?? []).length && (before.match(/«/g) ?? []).length === (before.match(/»/g) ?? []).length;
  };
  const fit = (p) => p.end >= CLAUSE_MIN && sentence.length - p.next >= CLAUSE_MIN && sentence.slice(p.end, p.next) === " " && outside(p.end);
  const clauses = clausePoints(sentence, { lang: "fr" }).filter(fit);
  const commas = [...sentence.matchAll(/, (?=\S)/g)].map((m) => ({ end: m.index + 1, next: m.index + 2 })).filter(fit);
  const conjunctions = [...sentence.matchAll(/ (?=(?:et|ou|soit) )/g)].map((m) => ({ end: m.index, next: m.index + 1 })).filter(fit);
  const words = [...sentence.matchAll(/ (?=\p{L})/gu)].map((m) => ({ end: m.index, next: m.index + 1 })).filter(fit);
  return [clauses, commas, conjunctions, words];
}

/** A sentence cut into pieces of CLAUSE_PIECE at most where it can (see CLAUSE_PIECE). */
function cutClauses(sentence) {
  if (sentence.length <= CLAUSE_PIECE) return [sentence];
  const points = sentencePoints(sentence).find((list) => list.length);
  if (!points) return [sentence];
  // Nearest the middle, a clause that opens with a capital or a figure counting as nearer.
  const middle = sentence.length / 2;
  const cost = (p) => Math.abs(p.end - middle) - (p.opens ? 60 : 0);
  const best = points.reduce((a, b) => (cost(b) < cost(a) ? b : a));
  return [...cutClauses(sentence.slice(0, best.end)), ...cutClauses(sentence.slice(best.next))];
}

/** The codes' sentences: the French rules with CODE_ABBREVIATIONS, each longer than CLAUSE_PIECE cut (cutClauses). */
export function codeSentences(helpers) {
  const words = new Set(CODE_ABBREVIATIONS);
  return (text) => helpers.splitSentences(text, { abbreviations: words }).flatMap((sentence) => cutClauses(sentence.trim()));
}

/** The longest passage uniqueUnits makes, and the shortest piece it leaves: groupStatute's card and a short line. */
const CARD = scaled(650, "fr");
const SHORTEST = scaled(60, "fr");

/**
 * Where two passages' text (`whole`) may be cut again (uniqueUnits): { left, right, seam } at a line break or between
 * two sentences of a line, but not where they were cut before (`original`, the first's length), after a heading line,
 * or where the first piece would not end as a passage may (PASSAGE_END) or would end on an abbreviation; both pieces
 * no longer than a card, no shorter than SHORTEST, and unique. The cut that leaves the longer piece shortest, or null.
 * Where there is none, and only then, after a comma of a line, outside a parenthesis or a quotation: the codes repeat
 * items of a list longer than half a card word for word (the aggravating circumstances of arts. 222-8 to 222-13 of the
 * Code pénal), which no line or sentence end parts from a neighbour that fits, so the pair is cut inside a sentence.
 */
function recut(whole, { headings, splitSentences, unique, original }) {
  return recutAt(whole, { headings, splitSentences, unique, original }) ?? recutAt(whole, { headings, splitSentences, unique, original, commas: true });
}

function recutAt(whole, { headings, splitSentences, unique, original, commas = false }) {
  const points = cutPointsOf(whole, { headings, splitSentences, commas });
  const fits = points
    .filter((point) => !commas || point.comma)
    .map(({ end, seam }) => ({ left: whole.slice(0, end), right: whole.slice(end + seam.length), seam, end }))
    .filter(({ left, right, end }) => end !== original && left.length <= CARD && right.length <= CARD && left.length >= SHORTEST && right.length >= SHORTEST)
    .filter(({ left, right }) => (commas || PASSAGE_END.test(left)) && !ABBREVIATION_END.test(left) && left !== right && unique(left) && unique(right));
  return fits.sort((x, y) => Math.max(x.left.length, x.right.length) - Math.max(y.left.length, y.right.length))[0] ?? null;
}

/**
 * Three passages' text cut again into three (uniqueUnits' last resort, for a repeated passage whose neighbours are each
 * too long to share a card with it): [{ text, seam }] at two of the places recutAt cuts, line and sentence ends before
 * commas, every piece no longer than a card, no shorter than SHORTEST and unique, at two places of which one at most
 * is where it was cut before (`originals`); the cut whose longest piece is shortest, or null.
 */
function recutThree(whole, originals, { headings, splitSentences, unique }) {
  for (const commas of [false, true]) {
    const points = cutPointsOf(whole, { headings, splitSentences, commas });
    let best = null;
    for (const [k, p] of points.entries()) {
      const left = whole.slice(0, p.end);
      if (left.length > CARD || left.length < SHORTEST || ABBREVIATION_END.test(left) || !unique(left) || (!p.comma && !PASSAGE_END.test(left))) continue;
      for (const q of points.slice(k + 1)) {
        if (p.end === originals[0] && q.end === originals[1]) continue;
        const middle = whole.slice(p.end + p.seam.length, q.end);
        const right = whole.slice(q.end + q.seam.length);
        if (middle.length > CARD || right.length > CARD || middle.length < SHORTEST || right.length < SHORTEST) continue;
        if (ABBREVIATION_END.test(middle) || !unique(middle) || !unique(right) || (!q.comma && !PASSAGE_END.test(middle))) continue;
        const size = Math.max(left.length, middle.length, right.length);
        if (!best || size < best.size) best = { size, pieces: [{ text: left }, { text: middle, seam: p.seam }, { text: right, seam: q.seam }] };
      }
    }
    if (best) return best.pieces;
  }
  return null;
}

/**
 * The places a passage's text may be cut again: { end, seam, comma? } at each line end but after a heading line, and
 * between two sentences of a line; with `commas`, after a comma of a line instead of between its sentences.
 */
function cutPointsOf(whole, { headings, splitSentences, commas }) {
  const points = [];
  let offset = 0;
  for (const line of whole.split("\n")) {
    let at = 0;
    for (const sentence of splitSentences(line)) {
      const start = line.indexOf(sentence, at);
      if (start < 0) break;
      at = start + sentence.length;
      if (!commas && at < line.length && line[at] === " ") points.push({ end: offset + at, seam: " " });
    }
    if (commas && !headings.has(line)) {
      for (const m of line.matchAll(/, (?=\S)/g)) {
        const before = line.slice(0, m.index);
        const count = (re) => (before.match(re) ?? []).length;
        // Not a few words into the line or before its end ("4° Sur un magistrat,"), nor inside a parenthesis or a
        // quotation.
        if (m.index < SHORTEST || line.length - m.index < SHORTEST) continue;
        if (count(/\(/g) === count(/\)/g) && count(/«/g) === count(/»/g)) points.push({ end: offset + m.index + 1, seam: " ", comma: true });
      }
    }
    offset += line.length;
    if (offset < whole.length && !headings.has(line)) points.push({ end: offset, seam: "\n" });
    offset += 1;
  }
  return points.sort((a, b) => a.end - b.end);
}

/**
 * Passages that repeat another word for word cut again, so that each is unique while every passage still fits on a
 * card. The codes repeat themselves (the same list of complementary penalties closes many of the Code pénal's
 * chapters, and the same sentence on legal persons), and the build joins a repeated passage to a whole neighbour, which
 * in a code's long articles runs past a card. Here a repeated unit is joined to a neighbour of its section where the
 * two fit in one passage; else the two are cut again at another line or sentence end between them (recut); else the
 * passage alone is cut in two, its twin left whole; else it and its two neighbours are cut again into three
 * (recutThree); else it is left to the build. `units` are a code's units in order, before any quotation mark is added at a cut; `headings`
 * the heading lines of its blocks, after which no cut is made.
 */
export function uniqueUnits(units, { headings, splitSentences }) {
  const list = units.map((unit) => ({ ...unit }));
  for (let pass = 0; pass < 200; pass++) {
    const counts = new Map();
    for (const unit of list) counts.set(repeatKey(unit.text), (counts.get(repeatKey(unit.text)) ?? 0) + 1);
    const unique = (text) => !counts.has(repeatKey(text));
    let done = false;
    for (let i = 0; i < list.length && !done; i++) {
      if (counts.get(repeatKey(list[i].text)) < 2 || list[i].opens || list[i].closes) continue;
      for (const at of [i, i - 1]) {
        const [a, b] = [list[at], list[at + 1]];
        if (!a || !b || a.book !== b.book || a.section !== b.section || a.opens || a.closes || b.opens || b.closes) continue;
        const seam = b.joinBefore ?? "\n";
        const whole = `${a.text}${seam}${b.text}`;
        if (whole.length <= CARD && unique(whole)) {
          list.splice(at, 2, { ...a, text: whole });
          done = true;
          break;
        }
        const cut = recut(whole, { headings, splitSentences, unique, original: a.text.length });
        if (cut) {
          list.splice(at, 2, { ...a, text: cut.left }, { book: b.book, section: b.section, text: cut.right, joinBefore: cut.seam });
          done = true;
          break;
        }
      }
      // Itself cut in two, where its twin stays whole.
      const own = done ? null : recut(list[i].text, { headings, splitSentences, unique, original: -1 });
      if (own) {
        list.splice(i, 1, { ...list[i], text: own.left }, { book: list[i].book, section: list[i].section, text: own.right, joinBefore: own.seam });
        done = true;
        break;
      }
      // Its two neighbours with it, cut again into three.
      const [a, b, c] = [list[i - 1], list[i], list[i + 1]];
      if (done || !a || !c || a.book !== c.book || a.section !== c.section || b.section !== a.section) continue;
      const [ab, bc] = [b.joinBefore ?? "\n", c.joinBefore ?? "\n"];
      const whole = `${a.text}${ab}${b.text}${bc}${c.text}`;
      const pieces = recutThree(whole, [a.text.length, a.text.length + ab.length + b.text.length], { headings, splitSentences, unique });
      if (pieces) {
        list.splice(i - 1, 3, { ...a, text: pieces[0].text }, ...pieces.slice(1).map(({ text, seam }) => ({ book: a.book, section: a.section, text, joinBefore: seam })));
        done = true;
      }
    }
    if (!done) break;
  }
  return list;
}

/**
 * The units of a code's sections: each section grouped by groupStatute bound to French, with the code's sentences
 * (codeSentences) and items (`item` and `firstItem`, a code's own: ITEM and FIRST_ITEM of _legi.mjs where not given),
 * each unit given its book and section, then the passages that repeat
 * another cut again (uniqueUnits), and then the quotations a cut leaves open carried over it (carryQuotes). Throws
 * unless each section's passages rebuild its lines in order, every heading, label and line once.
 */
export function codeUnits(sections, helpers, what = "codeUnits", { item = ITEM, firstItem = FIRST_ITEM } = {}) {
  if (helpers.lang !== "fr") throw new Error(`${what}: the helpers are bound to "${helpers.lang}", not French`);
  const splitSentences = codeSentences(helpers);
  const units = sections.flatMap(({ book, label, blocks }) => {
    const where = `${what} ${book} / ${label}`;
    const lines = blocks.flatMap((block) => [...block.headings, ...block.lines]);
    const bad = lines.find((line) => typeof line !== "string" || !line || line !== line.trim() || line.includes("\n"));
    if (bad !== undefined) throw new Error(`${where}: a line that is empty, untrimmed or not one line: ${JSON.stringify(bad)}`);
    const grouped = groupStatute(blocks, { splitSentences, lang: "fr", item, firstItem });
    const rebuilt = grouped.map((unit, i) => `${i ? unit.joinBefore : ""}${unit.text}`).join("");
    if (rebuilt !== lines.join("\n")) {
      const whole = lines.join("\n");
      let at = 0;
      while (at < whole.length && whole[at] === rebuilt[at]) at++;
      throw new Error(`${where}: the passages do not rebuild the text, from "${whole.slice(at, at + 60)}"`);
    }
    return grouped.map((unit) => ({ book, section: label, ...unit }));
  });
  const headings = new Set(sections.flatMap(({ blocks }) => blocks.flatMap((block) => block.headings)));
  const unique = uniqueUnits(units, { headings, splitSentences });
  // The quotations a cut leaves open, carried over the cuts section by section, once the passages are final.
  const runs = [];
  for (const unit of unique) {
    if (runs.at(-1)?.[0].book === unit.book && runs.at(-1)[0].section === unit.section) runs.at(-1).push(unit);
    else runs.push([unit]);
  }
  return runs.flatMap((run) => carryQuotes(run, `${what} ${run[0].book} / ${run[0].section}`));
}

/** A code's one `books` entry: it reads the archive and its units carry their own book titles. */
export const codeBook = (spec, layout) => ({
  title: layout.firstBook,
  load: () => readCode(spec),
  units: (read, helpers) => codeUnits(codeSections(read.articles, layout), helpers, spec.work),
});

// ── The Code pénal ───────────────────────────────────────────────────────────

/** The code in LEGI and its vendored archive. */
export const CODE = {
  work: ID,
  text: "LEGITEXT000006070719",
  archive: fileURLToPath(new URL("../../sources/code-penal/legi-LEGITEXT000006070719.tar.gz", import.meta.url)),
  sha256: "4fbec2b9e68e6d72ae52c1df776fd25266bc3eddd5c0e8a621f5fb65f5f8bf8b",
  parts: null,
  /**
   * The DILA's notes in the text and a typing slip, by article (see the header): the notes on the Conseil
   * constitutionnel's decisions in arts. 131-21 and 131-26-2, and the dash of R711-3's items run into the mark after
   * it.
   */
  errata: {
    // 131-21: the words the Conseil struck out (décision n° 2024-869 DC) ended the alinéa.
    LEGIARTI000049778726: [[", [Dispositions déclarées non conformes à la Constitution par la décision du Conseil constitutionnel n° 2024-869 DC du 20 juin 2024].", "."]],
    // 131-26-2: an item of the list the Conseil struck out (décision n° 2017-752 DC).
    LEGIARTI000051741809: [["<p>[Dispositions déclarées non conformes à la Constitution par la décision n° 2017-752 DC du 8 septembre 2017.]</p>", ""]],
    // R711-3: "-" tribunal judiciaire "…" with no space after the item's dash.
    LEGIARTI000039066499: [['<p>-" ', '<p>- " ', 4]],
  },
};

/** The layout: a book per part, a section per titre (with its livre). */
export const LAYOUT = { firstBook: "Partie législative", bookLevel: 0, sectionDepth: 2 };

/**
 * The share of the passages that may end inside a sentence, for the corpus tests and `node scripts/check-book.mjs
 * code-penal --lang=fr --ends=<PASSAGE_END.source> --cut-limit=<CUT_LIMIT>`: the code's definitions run to long
 * sentences with no semicolon or colon (the aggravating circumstances of the violences, the cases of extradition), cut
 * at a comma, and so is a passage repeated word for word that no line or sentence end parts from its neighbours: 62
 * of the 2,365 passages as cut (2.62%).
 */
export const CUT_LIMIT = 0.028;
/** The share of the passages that may open in lower case: those after such a cut, or after a clause cut at ; or : (94, 3.97%). */
export const START_LIMIT = 0.042;

export default {
  id: ID,
  title: "Code pénal",
  englishTitle: "Penal Code",
  language: "fr",
  author: "France",
  category: "history-documents",
  yearLabel: "1992",
  description:
    "De la loi pénale et de la responsabilité aux crimes contre l'humanité, aux atteintes aux personnes, aux biens et à la nation, puis aux contraventions de la partie réglementaire, le droit pénal français tel qu'il est en vigueur.",
  credit: LEGI_CREDIT,
  joiner: "\n",
  books: [codeBook(CODE, LAYOUT)],
};
