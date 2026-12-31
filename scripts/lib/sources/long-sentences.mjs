// Sentences longer than a card, for the work modules that cut them at their clauses instead of leaving them out, in
// the languages CLAUSE_RULES describes (Spanish, French, German). The English modules have their own
// (scripts/works/en/_long-sentences.mjs, _gutenberg-novel.mjs), which read only “” and cut at English clause marks.
//
// groupProse (scripts/lib/chunker.mjs) leaves out a sentence longer than a card: its hardMax, 650 characters scaled
// for the language (715 in Spanish), with the quotation marks it may add. Older prose runs many such periods, clause
// after clause, with only ; and : inside (Gutenberg's Quijote has 138, Bernal Díaz's Historia verdadera over a
// thousand). `groupCut(paragraphs, helpers, options)` groups a section's paragraphs as groupProse does, after cutting
// each sentence longer than the card (cutLimits) at its clause ends (cutSentence):
//   - after ; or : and any closing marks, and with `commas` after a comma too (a passage that ends on one counts as
//     cut mid-sentence in the corpus checks), but never inside a parenthesis or an incise set off by dashes (—dijo
//     Sancho—, – so sagte er –), which would open on one card and close on the next;
//   - into pieces of at most `longest` characters, aiming at pieces of about `piece`, and preferring a clause that
//     opens with a capital, a figure or a mark that opens a sentence (¿ ¡ « „ …) to one that opens in lower case.
// Each piece after the first opens a paragraph of its own, so groupProse ends a passage on a piece and goes on with
// the next; the first may share its passage with the sentences before it, and the last with those after it. A
// sentence with no clause end to cut at is left to groupProse, which leaves it out and tells `onDrop`.
//
// The language is the one the module's helpers are bound to (`helpers.lang`), and its rules (CLAUSE_RULES) say which
// marks may close a clause before the space, what a clause the cut prefers opens with, and how a dash sets an incise
// apart. The budgets are groupProse's, scaled for the language when the cut is made, so a language whose scale is
// added later (LANGUAGE_SCALE in scripts/lib/languages.mjs) takes it from then on.
//
// Quotations: where a sentence is cut inside a quotation (the work's quotation style), the next piece reopens it, as
// a paragraph does that carries a quotation on, so that groupProse closes it at the end of the passage before and
// opens it again at the start of the next. Two pieces of a sentence are too long to share a passage, but should
// groupProse put a reopening piece after the text before it all the same, the marks come out again there, and the
// passage reads as the source does.

import { QUOTE_MARKS, continuesQuotation, keepMarks, quoteDepthAfter } from "../chunker.mjs";
import { scaled } from "../languages.mjs";

/**
 * The marks each language cuts a long sentence by:
 * - `closers`: one mark that may follow a clause's ; : or , before the space, a closing quotation mark or bracket (as
 *   a RegExp source, repeated). French sets a no-break space before its », so its closer may start with one; German
 *   closes „…“ and »…« (and the Swiss «…», which it may also print), so “ and « close there too;
 * - `opens`: what a clause that opens a piece the cut prefers opens with, a capital or a figure behind any mark that
 *   opens a sentence (French sets a space after « and after the dash of a line of dialogue);
 * - `incise`: how a dash sets an incise apart (insideIncise): "lower", as the Spanish rules read one, a dash before a
 *   lower-case word, to the next dash or the end of the sentence; "paired", a dash inside the sentence and the next
 *   one, as French and German set an aside apart (– so sagte er –; — dit-on —), where a capital after the dash says
 *   nothing, since German capitalises every noun.
 */
export const CLAUSE_RULES = {
  es: { closers: "[»”’)\\]]", opens: /^[¿¡«“"‘(—–]*[\p{Lu}\p{N}]/u, incise: "lower" },
  fr: { closers: "[\\u00A0\\u202F]?[»”’)\\]]", opens: /^(?:[«“"‘(—–][\u00A0\u202F ]?)*[\p{Lu}\p{N}]/u, incise: "paired" },
  de: { closers: "[“‘«‹”’»›)\\]]", opens: /^[„‚»›«‹“"‘(—–]*[\p{Lu}\p{N}]/u, incise: "paired" },
};

/** The rules of `lang`, or a throw naming it, since a language without them would be cut by another's marks. */
function rulesFor(lang, what) {
  const rules = CLAUSE_RULES[lang];
  if (!rules) throw new Error(`${what}: no clause rules for "${lang}" (CLAUSE_RULES in scripts/lib/sources/long-sentences.mjs)`);
  return rules;
}

/**
 * The budgets of a cut in `lang`, from groupProse's hardMax (650 scaled for the language), the longest passage it
 * keeps with the quotation marks it adds:
 * - `card`: the longest sentence groupProse surely keeps (hardMax less the two quotation marks a cut may add);
 * - `longest`: the longest piece of a cut sentence (with the mark that reopens a quotation and REOPENED before it,
 *   and the mark that closes it after, it still fits on a card);
 * - `piece`: the length the pieces aim at;
 * - `firstMin`, `lastMin`: the shortest a piece before the last and the last may be, so that none is left out as a
 *   fragment.
 */
export function cutLimits(lang) {
  const hardMax = scaled(650, lang);
  return { card: hardMax - 2, longest: hardMax - 3, piece: scaled(520, lang), firstMin: scaled(100, lang), lastMin: scaled(60, lang) };
}

/**
 * U+E001 (private use), set after the mark a piece reopens a quotation with while it is grouped, so that the mark is
 * told from the source's own marks and taken out again (see groupCut).
 */
const REOPENED = "\uE001";

/**
 * Which characters of a sentence are inside an incise set off by dashes: inside[i] for the character at i.
 *
 * "lower" (Spanish): an incise opens with a dash before a lower-case word, as the Spanish rules read one (inciseDepths
 * in scripts/lib/chunker.mjs: —dijo Sancho—, —que así se llamaba—), with or without a space between them, and closes
 * at the next dash, or runs to the end of the sentence. The dash that opens the sentence, a line of dialogue, opens
 * none; nor does a dash before anything else: it opens a speech set after other marks (a tale carried on, "»—Paréceme,
 * ¡oh Anselmo!…"; a speaker's name, "BERGANZA.—«Digo, pues…"; a colon, "allí mismo:—¡Calle usted…"), or parts the
 * items of a run (El conde Lucanor's proverbs, "…la vida—Errar para perdonar…"), and sets no incise apart.
 *
 * "paired" (French, German): a dash inside the sentence opens an aside and the next dash closes it (Er war – so sagte
 * man – sehr reich; Il était — dit-on — fort riche). A dash the sentence opens with (a line of dialogue) opens none, nor
 * does one between two figures (1870–71), and a last dash with none after it is a pause or a break, which sets
 * nothing apart.
 */
function insideIncise(sentence, mode) {
  const inside = new Array(sentence.length).fill(false);
  if (mode === "paired") {
    const dashes = [];
    for (let i = 1; i < sentence.length; i++) {
      if (/[—–]/.test(sentence[i]) && !(/\d/.test(sentence[i - 1]) && /\d/.test(sentence[i + 1] ?? ""))) dashes.push(i);
    }
    for (let k = 0; k + 1 < dashes.length; k += 2) inside.fill(true, dashes[k], dashes[k + 1]);
    return inside;
  }
  let open = false;
  for (let i = 0; i < sentence.length; i++) {
    if (/[—–]/.test(sentence[i])) {
      if (open) open = false;
      else if (i > 0 && /^\s?\p{Ll}/u.test(sentence.slice(i + 1, i + 3))) open = true;
    }
    inside[i] = open;
  }
  return inside;
}

/**
 * Where a sentence in `lang` may be cut: after ; or : (and with `commas`, after a comma) and any closing marks, before
 * the space. Not inside a parenthesis, nor inside an incise (insideIncise: —Señor —dijo Sancho—; … may be cut after the
 * incise, not inside it). `opens`: the clause after the point opens with a capital, a figure or a mark that opens a
 * sentence.
 */
export function clausePoints(sentence, { commas = false, lang } = {}) {
  const rules = rulesFor(lang, "clausePoints");
  const points = [];
  const incise = insideIncise(sentence, rules.incise);
  for (const m of sentence.matchAll(new RegExp(`([;:,])((?:${rules.closers})*)(\\s+)`, "g"))) {
    if (m[1] === "," && !commas) continue;
    const end = m.index + m[1].length + m[2].length;
    const before = sentence.slice(0, end);
    const count = (re) => (before.match(re) ?? []).length;
    if (count(/\(/g) > count(/\)/g) || incise[m.index]) continue;
    const next = end + m[3].length;
    points.push({ end, next, weak: m[1] === ",", opens: rules.opens.test(sentence.slice(next)) });
  }
  return points;
}

/**
 * Where a sentence longer than the card is cut ([{ end, next }]: a piece ends at `end` and the next starts at `next`),
 * into pieces of at most `longest` characters, at clausePoints; none for a shorter sentence, or for one with no clause
 * end to cut it at.
 */
function cutPoints(sentence, { commas = false, lang }) {
  const { card, longest, piece, firstMin, lastMin } = cutLimits(lang);
  if (sentence.length <= card) return [];
  const points = clausePoints(sentence, { commas, lang });
  const cuts = [];
  let start = 0;
  while (sentence.length - start > longest) {
    const rest = sentence.length - start;
    const ideal = start + rest / Math.ceil(rest / piece);
    const fitting = points.filter((p) => p.end - start >= firstMin && p.end - start <= longest && sentence.length - p.next >= lastMin);
    if (!fitting.length) return [];
    // A comma only where no ; or : will do; among the rest, the one nearest the ideal length, a clause that opens a
    // sentence counting as nearer.
    const cost = (p) => Math.abs(p.end - ideal) + (p.weak ? 1000 : 0) - (p.opens ? 60 : 0);
    const best = fitting.reduce((a, b) => (cost(b) < cost(a) ? b : a));
    cuts.push(best);
    start = best.next;
  }
  return cuts;
}

/**
 * A sentence in `lang` cut at its clause ends into pieces of at most `longest` characters, or the sentence alone
 * where it fits on a card or has no clause end to cut it at. Joined with spaces, the pieces are the sentence again.
 * `commas`: cut after a comma where no ; or : will do.
 */
export function cutSentence(sentence, { commas = false, lang } = {}) {
  rulesFor(lang, "cutSentence");
  const cuts = cutPoints(sentence, { commas, lang });
  return [0, ...cuts.map((p) => p.next)].map((from, i) => sentence.slice(from, cuts[i]?.end ?? sentence.length));
}

/**
 * A paragraph as one or more paragraphs, broken where a sentence longer than the card is cut. A piece that starts
 * inside a quotation groupProse would not know is open there opens with the mark that opens one and REOPENED: a
 * piece after a cut inside one, and the first piece where the paragraph carries on a quotation (it closes one it
 * never opens, as groupProse reads a paragraph) and the piece does not close it itself. The quotation is read as
 * groupProse reads it (continuesQuotation, quoteDepthAfter).
 */
function cutParagraph(paragraph, sentences, quoteStyle, options) {
  const out = [];
  let from = 0;
  let at = 0;
  for (const sentence of sentences) {
    at = paragraph.indexOf(sentence, at);
    if (at < 0) throw new Error(`groupCut: the sentences do not rebuild "${paragraph.slice(0, 60)}…"`);
    for (const { end, next } of cutPoints(sentence, options)) {
      out.push({ from, to: at + end });
      from = at + next;
    }
    at += sentence.length;
  }
  if (out.length === 0) return [paragraph];
  out.push({ from, to: paragraph.length });
  const [open] = QUOTE_MARKS[quoteStyle];
  const start = continuesQuotation(paragraph, quoteStyle) ? 1 : 0;
  return out.map(({ from, to }) => {
    const piece = paragraph.slice(from, to);
    const inside = from === 0 ? start > 0 && !continuesQuotation(piece, quoteStyle) : quoteDepthAfter(paragraph.slice(0, from), quoteStyle, start) > 0;
    return inside ? `${open}${REOPENED}${piece}` : piece;
  });
}

/**
 * Groups one section's paragraphs into passages as groupProse(paragraphs, options) does, after cutting each sentence
 * longer than the card at its clause ends, as the header says. The helpers are a work module's (`lang`, `groupProse`,
 * `splitSentences` and `detectQuoteStyle`, bound to its language, which must have CLAUSE_RULES), so that sentences
 * are split here as groupProse splits them. `options` are groupProse's, with its own card (hardMax), and `quoteStyle`
 * detected from the paragraphs where it is not given; `commas` cuts after a comma where no ; or : will do. Returns the
 * passages' texts, or with `marks` units { text, opens?, closes? } as groupProse gives them: the marks added at a
 * passage's start and end, a reopening piece's mark among them (as its `opens`), for a later merge (joinUnits and
 * joinable in scripts/lib/repeats.mjs).
 */
export function groupCut(paragraphs, { lang, groupProse, splitSentences, detectQuoteStyle }, { commas = false, marks = false, ...options } = {}) {
  rulesFor(lang, "groupCut");
  if (options.hardMax !== undefined) throw new Error("groupCut: cuts for groupProse's own hardMax, which options may not change");
  const { card } = cutLimits(lang);
  // From the source's marks, before any piece reopens a quotation.
  const quoteStyle = options.quoteStyle ?? detectQuoteStyle(paragraphs.join(" "));
  const [open, close] = QUOTE_MARKS[quoteStyle];
  const split = (text) => splitSentences(text, { wholeQuoteMax: card, ...options.sentences });
  const cut = paragraphs.flatMap((paragraph) => cutParagraph(paragraph, split(paragraph), quoteStyle, { commas, lang }));
  const reopened = `${open}${REOPENED}`;
  const units = groupProse(cut, { ...options, quoteStyle, marks: true }).map((passage) => {
    // A passage that opens with a reopening piece opens the quotation with its mark; inside a passage, the mark goes,
    // and so does the one groupProse closed the quotation with before it.
    let text = passage.text.replaceAll(`${close} ${reopened}`, " ");
    let { opens } = passage;
    if (text.startsWith(reopened)) {
      text = `${open}${text.slice(reopened.length)}`;
      opens = open;
    }
    text = text.replaceAll(reopened, "");
    if (text.includes(REOPENED)) throw new Error(`groupCut: a reopening mark is left in "${text.slice(0, 60)}…"`);
    return { text, ...keepMarks({ opens, closes: passage.closes }, text) };
  });
  return marks ? units : units.map((unit) => unit.text);
}
