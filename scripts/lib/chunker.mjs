// Sentence splitting and passage grouping for prose, verses and dramatic verse.

import { joinerFor, scaleFor } from "./languages.mjs";

const ABBREVIATIONS = new Set([
  "mr", "mrs", "ms", "messrs", "mme", "mlle", "dr", "st", "jr", "sr", "capt", "col", "gen", "lt", "lieut",
  "sgt", "maj", "rev", "prof", "hon", "esq", "gov", "no", "vs", "etc", "viz", "mt", "ft", "sq", "co", "ltd",
  "bros", "inc", "vol", "ch", "bk", "cf", "fig", "pp", "p", "ibid", "op", "i.e", "e.g", "a.m", "p.m",
]);

// Terminal punctuation, optional closing quotes/brackets, whitespace, then something that starts a
// new sentence (optional opening quote/bracket and an upper-case letter or digit).
const BOUNDARY = /([.!?]+|…|\.{3})(["'”’)\]]*)(\s+)(?=["'“‘(\[]*[A-Z0-9])/g;
// The same, where a sentence may also open with a `code span`.
const CODE_BOUNDARY = /([.!?]+|…|\.{3})(["'”’)\]`]*)(\s+)(?=["'“‘(\[`]*[A-Z0-9])/g;

// Korean has no capital letters to mark a new sentence, so terminal punctuation and a space are the
// evidence. An ellipsis is a pause unless a quotation closes after it ("…”"), and a quotation
// followed by a quotative verb ("“가자.” 하고 말했다") is still the same sentence.
const KO_BOUNDARY = /([.!?]+|…+|\.{3})(["'”’」』〉》)\]]*)(\s+)(?=\S)/g;
// Any form of 하다 (하고, 하면서도, 했다, 할, 합니다, 허드니 …) or of the quotative 라 (라고, 이라고, 란) that
// follows a quotation carries the sentence on; a new sentence rarely opens with one.
const KO_RUNS_ON = /^(?:하|허|해|했|한|할|함|합|하였|하셨|하시|라|이라|란)[가-힣]{0,6}(?=[\s,.!?…'"”’」』〉》)]|$)/;
// Classical Chinese (lzh) ends a sentence with 。！？ (. ! ? in editions punctuated with Latin marks, as in
// 한국사데이터베이스) and any closing quotation marks; no space follows.
const LZH_BOUNDARY = /([。！？]+|[.!?]+)([」』”’]*)(\s*)/g;
// Japanese (ja) ends a sentence with 。！？ or a run of marks (！？, ‼, ……) and any closing marks, then optional
// whitespace (Aozora sets a full-width space after ！？, before a new sentence or a quotative alike). A closing 」
// or 』 ends one with no mark before it, as modern dialogue does (「そうか」); the lookahead keeps a match from
// being empty.
const JA_BOUNDARY = /(?=[。！？‼⁇⁈⁉!?…‥」』])([。！？‼⁇⁈⁉!?…‥]*)([」』）〕】〉》”’]*)(\s*)/g;
// A quotative after a quotation (」と, 」って, 」とか, 」という, 』など, 」なぞと …), or after ！ or ？ with or without the space
// (ドン！と音がした, それから？　と芸者に聞いている), carries the sentence on. A sentence may also open with と, so
// the words that do (ところが, とにかく, とうとう, とはいえ …) are not quotatives. とある stays one: after a
// quotation it is "it says" (「…記憶せよ」とある) far more often than "a certain". Exported for the Japanese work
// modules that join a line of speech to the quotative on the line after it before grouping.
export const JA_RUNS_ON = /^(?:と(?!ころ|にかく|もかく|もあれ|ても|うとう|うてい|はいえ|たんに|きに|きどき|りあえず|りわけ|っくに|っさに|んだ|んでもな|どのつまり|もすれば)|って|など|なんて|なぞと|なんぞと)/;
// After a closing 」 or 』 with no mark before it, a particle (「こころ」を読んだ) or a mark (「そうか」、と) carries
// the sentence on: the quotation is a name or a phrase, or its sentence ends later.
const JA_BARE_RUNS_ON = /^[\p{Script=Hiragana}\p{Pe}\p{Pf}\p{Po}\p{Pd}]/u;
/** The opening mark of each closing one a Japanese sentence may end with. */
const JA_OPENERS = { "」": "「", "』": "『", "）": "（", "〕": "〔", "】": "【", "〉": "〈", "》": "《", "”": "“" };
// Spanish (es) ends a sentence as English does, with » among the closing marks, and the next one opens with a capital
// (Á, Ñ and the rest) or a digit, behind any ¿ ¡ « “ ( or the dash of a line of dialogue, which a space may follow
// ("— ¿Quién?"). A ? or ! before a lower-case word ends no sentence, so a run of questions or cries written as one
// sentence stays one (¿Quién era? ¿de dónde venía?; ¡Ay! ¡qué dolor!), and a dash before a lower-case word opens the
// narrator's incise (—¿Quién es? —preguntó el cura), not a sentence.
const ES_BOUNDARY = /([.!?]+|…|\.{3})(["'”’»)\]]*)(\s+)(?=(?:[¿¡«“"'‘(\[]|[—–]\s?)*[\p{Lu}0-9])/gu;
/**
 * Spanish words a full stop never ends a sentence after: titles and forms of address (Sr., Dña., Vd., Excmo.), the
 * doubled capitals of plural ones (SS. MM., VV. EE., RR. PP.), the a. and d. of a. C. and d. C., and the
 * abbreviations of references (pág., núm., art.). An initial is one too (J. Hernández, D. Quijote, S. M.). The
 * English list is not used: no, col and the like are Spanish words, and "No." often ends a sentence. Nor is etc.: in
 * the Spanish sources every etc. before a capital ends its sentence, its full stop serving as the sentence's
 * (Escribió muchas cosas, etc. Después murió).
 */
const ES_ABBREVIATIONS = new Set([
  "sr", "sra", "srta", "sres", "sras", "dª", "dña", "vd", "ud", "vds", "uds", "excmo", "excma", "excmos", "excmas",
  "ilmo", "ilma", "ilmos", "ilmas", "dr", "dra", "lic", "sto", "sta", "fr", "a", "d", "pág", "págs", "cap", "núm",
  "núms", "art", "arts", "aa", "ee", "mm", "pp", "rr", "ss", "vv",
]);

/**
 * True when Spanish `text` ends with a word a full stop after it does not end a sentence after: one of
 * ES_ABBREVIATIONS or of `abbreviations`, an initial, or initials run together (S.M., D.ª).
 */
function endsWithAbbreviationEs(text, abbreviations) {
  const word = /(\p{L}[\p{L}.]*)$/u.exec(text)?.[1] ?? "";
  return ES_ABBREVIATIONS.has(word.toLowerCase()) || abbreviations?.has(word.toLowerCase()) || /^\p{Lu}$/u.test(word) || /^(?:\p{L}\.)+\p{L}$/u.test(word);
}

/**
 * The number of a paragraph or an item, which the full stop after it never makes a sentence of its own: a number
 * ("3."), an ordinal ("1.º.", "2º."), a Roman numeral ("II.") or a letter or number with its parenthesis ("a).").
 * A statute's numbered paragraph opens with one ("3. Para el conocimiento…"), and where the number ended a
 * sentence, groupStatute (scripts/works/es/_statute.mjs) could cut the paragraph off from it. The Roman numeral
 * must be a well-formed one, so that a word in capitals such as LID is not taken for one.
 */
const ES_PARAGRAPH_NUMBER = /^(?:\d+(?:\.?[ºª])?|(?=[IVXLCDM])M{0,3}(?:CM|CD|D?C{0,3})(?:XC|XL|L?X{0,3})(?:IX|IV|V?I{0,3})|(?:\p{L}|\d+)\))$/u;

/**
 * True when the » at `i` in Spanish `text` is a comillas de seguir rather than a closing mark: set before a word, or a
 * mark that opens one, at the start of a paragraph or after the space a passage joins paragraphs with, it carries a
 * quotation on over several paragraphs («… / »… / »…»), and so reopens it, as English reopens “ on each paragraph.
 * Nineteenth-century prints also set it right after the dash that opens a line of dialogue (—»Aquel cirrus negro…),
 * and may run such lines on after the sentence before with no space (—»¿Qué gato?—»¿O la gata?), as La Regenta
 * does. The corpus checks read «» by it too (quotesUnpaired in scripts/lib/corpus-rules.mjs).
 */
export const continuesAngle = (text, i) => {
  if (text[i] !== "»" || !/[\p{L}\p{N}¿¡«“"‘(\[—–]/u.test(text[i + 1] ?? "")) return false;
  const opensLine = (at) => at === 0 || /\s/.test(text[at - 1]);
  return opensLine(i) || (/[—–]/.test(text[i - 1] ?? "") && (opensLine(i - 1) || /[.!?…]/.test(text[i - 2] ?? "")));
};

/**
 * How many dialogue incises are open at each index of a Spanish text (before the character there), counting only
 * those that close in it. An incise opens with a dash before a lower-case word, the narrator's words set into a line
 * of dialogue or an aside set into a sentence (—Ya voy —dijo él—. Espera; Don Quijote —que así se llamaba— salió),
 * and closes at the next dash, set against the word before it. The dash that opens a line of dialogue opens none,
 * and a next dash after a space opens something else (—Ven —dijo él. —Ya voy): that incise ran to the end of its
 * sentence.
 */
function inciseDepths(text) {
  const depths = new Array(text.length + 1).fill(0);
  const dashes = [...text.matchAll(/[—–]/g)].map(({ index }) => index);
  const speech = text.search(/\S/);
  for (let k = 0; k < dashes.length - 1; k++) {
    const [at, close] = [dashes[k], dashes[k + 1]];
    if (at === speech || !/\p{Ll}/u.test(text[at + 1] ?? "") || /\s/.test(text[close - 1])) continue;
    // Open after the opening dash up to and including the closing one, which opens nothing itself.
    depths[at + 1]++;
    depths[close + 1]--;
    k++;
  }
  for (let i = 1; i < depths.length; i++) depths[i] += depths[i - 1];
  return depths;
}

/**
 * How many quotations or incises are open at each index of a Spanish text, counting only those that close in it: the
 * «» and “” (a comillas de seguir opening one), and the dialogue incises (inciseDepths).
 */
function spanishDepths(text) {
  const quotes = closedQuoteDepths(text, "«“", "»”", (i) => continuesAngle(text, i));
  return inciseDepths(text).map((depth, i) => depth + quotes[i]);
}

/**
 * Where the quotation or bracket closed by the mark at `at` opens in `text`, or -1 when it opens before the
 * text (a speech that began in an earlier paragraph).
 */
function openerOf(text, at) {
  const close = text[at];
  const open = JA_OPENERS[close];
  let depth = 0;
  for (let i = at; i >= 0; i--) {
    if (text[i] === close) depth++;
    else if (text[i] === open && --depth === 0) return i;
  }
  return -1;
}

/**
 * How many quotations are open at each index of a Japanese text (before the character there), counting
 * only the 「」 and 『』 that close in it: one left open runs on into the next paragraph, and nothing here
 * says where it ends. A closing mark closes the nearest open quotation of its kind; any opened inside it
 * and never closed stay uncounted. Another language gives its own marks, each opening mark of `opens` at the
 * index of its closing one in `closes`, and where a closing mark opens a quotation instead (`reopens(i)`: a
 * Spanish comillas de seguir).
 */
function closedQuoteDepths(text, opens = "「『", closes = "」』", reopens = () => false) {
  const depths = new Array(text.length + 1).fill(0);
  /** Open quotations, innermost last: [index, kind]. */
  const open = [];
  for (let i = 0; i < text.length; i++) {
    const closing = closes.indexOf(text[i]);
    const opening = closing >= 0 && reopens(i) ? closing : opens.indexOf(text[i]);
    if (opening >= 0) open.push([i, opening]);
    else if (closing >= 0) {
      const at = open.findLastIndex(([, kind]) => kind === closing);
      if (at < 0) continue;
      // Open after its opening mark up to and including its closing one.
      depths[open[at][0] + 1]++;
      depths[i + 1]--;
      open.length = at;
    }
  }
  for (let i = 1; i < depths.length; i++) depths[i] += depths[i - 1];
  return depths;
}

/**
 * True when `text` closes each Japanese bracket or quotation mark it opens (JA_OPENERS) and none it does not,
 * leaving out those of quotation style `style`, which groupProse closes and reopens itself where it cuts.
 */
function bracketsBalanced(text, style) {
  const tracked = QUOTE_MARKS[style][1];
  return Object.entries(JA_OPENERS).every(([close, open]) => {
    if (close === tracked) return true;
    let depth = 0;
    for (const mark of text) {
      if (mark === open) depth++;
      else if (mark === close && --depth < 0) return false;
    }
    return depth === 0;
  });
}

/** Where a paragraph's code blocks start (each "\n```\n…\n```"); they always end it. */
export const CODE_FENCE = "\n```\n";
/** Text without its code blocks and `code spans`, for tracking quotation marks. */
export const proseOnly = (text) => text.replace(/\n```\n[\s\S]*?\n```/g, " ").replace(/`[^`\n]*`/g, "");

/**
 * Splits running text into sentences, keeping abbreviations, initials and quoted dialogue intact.
 * `abbreviations` adds words that never end a sentence; `digitStarts: false` never starts one with
 * a digit (legal citations: "Ga. 1871", "Stat. 23"). With `codeSpans`, a sentence may open with a
 * `code span`, and code blocks stay whole at the end of the last sentence. `lang` is the text's
 * language ("ko" uses Korean rules, "lzh" classical Chinese ones, "ja" Japanese ones, "es" Spanish ones;
 * anything else, English). Spanish never ends a sentence inside a «» or “” quotation or a dialogue incise
 * (—dijo él—) that closes later in the text, and cuts such a sentence longer than `wholeQuoteMax` characters
 * as Japanese does below. Japanese never ends a sentence inside a quotation that closes later in the text
 * (「行こう。早く。」と言った。 is one sentence), unless the sentence holding it would be longer than
 * `wholeQuoteMax` characters: such a sentence is cut at the quotation's own sentence ends instead, as the
 * other languages cut every quotation; a piece still too long is also cut where a quotation set in its
 * middle closes (声を「ハッキリ」聞いた), as `embeddedQuotes: false` allows anywhere. A Japanese sentence keeps
 * the whitespace that follows it, since nothing is put back between sentences that are joined again.
 */
export function splitSentences(text, { abbreviations, digitStarts = true, codeSpans = false, lang = "en", wholeQuoteMax = Infinity, embeddedQuotes = true } = {}) {
  const fence = codeSpans ? text.indexOf(CODE_FENCE) : -1;
  if (fence >= 0) {
    const sentences = splitSentences(text.slice(0, fence), { abbreviations, digitStarts, codeSpans, lang, wholeQuoteMax, embeddedQuotes });
    const code = text.slice(fence);
    if (sentences.length) sentences[sentences.length - 1] += code;
    else sentences.push(code);
    return sentences;
  }
  const korean = lang === "ko";
  const japanese = lang === "ja";
  const spanish = lang === "es";
  const boundary = lang === "lzh" ? LZH_BOUNDARY : japanese ? JA_BOUNDARY : korean ? KO_BOUNDARY : spanish ? ES_BOUNDARY : codeSpans ? CODE_BOUNDARY : BOUNDARY;
  // With no room for a whole quotation, Japanese and Spanish cut inside quotations as the other languages do.
  const depths = wholeQuoteMax > 0 ? (japanese ? closedQuoteDepths(text) : spanish ? spanishDepths(text) : undefined) : undefined;
  const sentences = [];
  let start = 0;
  boundary.lastIndex = 0;
  let match;
  while ((match = boundary.exec(text))) {
    const punct = match[1];
    if (korean) {
      const closed = /["'”’」』〉》]/.test(match[2]);
      if (/^(…+|\.{3})$/.test(punct) && !closed) continue;
      if (closed && KO_RUNS_ON.test(text.slice(match.index + match[0].length))) continue;
    }
    if (japanese) {
      const [, , closers, space] = match;
      const after = text.slice(match.index + match[0].length);
      // Never inside a quotation that closes later (「彼は『行く。』と言った。」), nor before a quotative or particle.
      if (depths && depths[match.index + punct.length + closers.length] > 0) continue;
      // Nor before a comma: the quotation or the cry ends there, the sentence it is set in does not (…で、「金門、馬祖は
      // どうですか。」、総理大臣は…).
      if (/^[、，]/.test(after)) continue;
      if (punct === "") {
        if (JA_BARE_RUNS_ON.test(after)) continue;
        // A bare closing mark ends the sentence its quotation opens (「そうか」彼は…), or one inside a quotation
        // that opened before it; not one the quotation sits in the middle of, as a word or a phrase does (声を
        // 「ハッキリ」聞いた, 所謂『物を考える脳髄』諸君が), unless `embeddedQuotes` is false.
        const last = match.index + closers.length - 1 - [...closers].reverse().findIndex((mark) => mark in JA_OPENERS);
        const opener = openerOf(text, last);
        if (embeddedQuotes && opener > start && /\S/.test(text.slice(start, opener))) continue;
      } else if (!/[。！？‼⁇⁈⁉!?]/.test(punct) && closers === "" && space === "") {
        continue; // an ellipsis is a pause (それは……私は), unless a quotation closes or a space follows
      }
      // Not after a bare 。, after which a sentence may open with と as well (…来なかった。といって、…).
      if ((closers !== "" || !punct.includes("。")) && JA_RUNS_ON.test(after)) continue;
    }
    // Spanish: never inside a quotation or an incise that closes later («Ven. Ya», dijo; —Ya voy —dijo él. Y luego—: Ven).
    if (spanish && depths?.[match.index + punct.length + match[2].length] > 0) continue;
    // Never inside a `code span` (an odd number of backticks before the boundary).
    if (codeSpans && (text.slice(0, match.index + punct.length + match[2].length).match(/`/g) ?? []).length % 2 === 1) continue;
    if (punct === "." && match[2] === "") {
      if (!digitStarts && /\d/.test(text[match.index + match[0].length])) continue;
      if (spanish) {
        const before = text.slice(start, match.index);
        if (endsWithAbbreviationEs(before, abbreviations)) continue; // "Sr. D. Quijote", "pág. 12"
        if (ES_PARAGRAPH_NUMBER.test(before.trim())) continue; // "3. Para el conocimiento…", "II. De los jueces"
      } else {
        const word = /([A-Za-z][A-Za-z.]*)$/.exec(text.slice(start, match.index))?.[1] ?? "";
        if (ABBREVIATIONS.has(word.toLowerCase()) || abbreviations?.has(word.toLowerCase()) || /^[A-Z]$/.test(word) || /^(?:[A-Za-z]\.)+[A-Za-z]$/.test(word)) {
          continue; // "Mr. Holmes", "J. H. Watson", "i.e. this"
        }
      }
    }
    const end = match.index + punct.length + match[2].length;
    // Japanese joins its sentences with nothing, so a sentence keeps the space after it (おれは驚いた！　それきりだ。).
    const sentence = japanese ? text.slice(start, end + match[3].length).trimStart() : text.slice(start, end).trim();
    if (sentence) sentences.push(sentence);
    start = end + match[3].length;
  }
  const rest = text.slice(start).trim();
  if (rest) sentences.push(rest);
  if (depths && Number.isFinite(wholeQuoteMax)) {
    // A sentence too long for a card would be left out, so it is cut inside its quotations, and a piece still too
    // long where a quotation in its middle closes too: a cut there keeps the text, as one at a closing mark did.
    const inside = { abbreviations, digitStarts, codeSpans, lang, wholeQuoteMax: 0 };
    const cut = (sentence, options) => (sentence.length > wholeQuoteMax ? splitSentences(sentence, options) : [sentence]);
    return sentences.flatMap((sentence) => cut(sentence, inside).flatMap((piece) => cut(piece, { ...inside, embeddedQuotes: false })));
  }
  return sentences;
}

// ── Quotation tracking ────────────────────────────────────────────────────────

export const QUOTE_MARKS = { curly: ["“", "”"], straight: ['"', '"'], single: ["‘", "’"], corner: ["「", "」"], whiteCorner: ["『", "』"], angle: ["«", "»"] };

/**
 * Picks a text's primary quotation style from whichever opening mark it uses most. The «» of Spanish open with « and
 * with each » that reopens a quotation in a new paragraph (continuesAngle), which in Gutenberg's Quijote outnumber the
 * « four to one; they come last, so a text with none of any mark keeps the curly style it always had.
 */
export function detectQuoteStyle(text) {
  const count = (re) => (text.match(re) ?? []).length;
  const reopened = [...text.matchAll(/»/g)].filter(({ index }) => continuesAngle(text, index)).length;
  const counts = { curly: count(/“/g), straight: count(/"/g), single: count(/‘/g), corner: count(/「/g), whiteCorner: count(/『/g), angle: count(/«/g) + reopened };
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}

/**
 * Returns how many quotations are still open after `text`, starting from `depth`. Straight quotes
 * open after a space, bracket or dash and close otherwise; a single-style ’ only closes when it is
 * not an apostrophe inside or at the end of a word ("Hansel’s", "dwarfs’ house"). A Spanish » that
 * carries a quotation on into another paragraph (continuesAngle) opens it where none is open, and
 * leaves it open where one is.
 */
export function quoteDepthAfter(text, style, depth = 0) {
  return scanQuotes(text, style, depth).depth;
}

/**
 * True when `text` closes a quotation it never opened — e.g. a later stanza of a recited poem,
 * which by convention continues the speech without a fresh opening mark.
 */
export function continuesQuotation(text, style) {
  return scanQuotes(text, style, 0).unmatched > 0;
}

function scanQuotes(text, style, depth) {
  let unmatched = 0;
  const closeOne = () => {
    if (depth > 0) depth--;
    else unmatched++;
  };
  const [open, close] = QUOTE_MARKS[style];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const prev = text[i - 1] ?? " ";
    const next = text[i + 1] ?? " ";
    if (style === "curly" || style === "corner" || style === "whiteCorner") {
      if (ch === open) depth++;
      else if (ch === close) closeOne();
    } else if (style === "straight") {
      if (ch !== '"') continue;
      // Opens after a space or bracket; after a dash only when a word follows ("said—"Yes"),
      // since a broken-off speech also ends with a dash ("If there is anything I can do—").
      const opens = i === 0 || /[\s(\[]/.test(prev) || (/[—-]/.test(prev) && /[\p{L}\p{N}]/u.test(next));
      if (opens) depth++;
      else closeOne();
    } else if (style === "angle") {
      if (ch === open) depth++;
      else if (ch === close && continuesAngle(text, i)) depth = Math.max(depth, 1);
      else if (ch === close) closeOne();
    } else {
      // ’ doubles as the apostrophe, so it only ever closes a quotation that is open.
      if (ch === "‘") depth++;
      else if (ch === "’" && depth > 0 && !(/\p{L}/u.test(prev) && /\p{L}/u.test(next)) && (/[.,!?;:—…-]/.test(prev) || !/\p{L}/u.test(next))) {
        depth--;
      }
    }
  }
  return { depth, unmatched };
}

const ENDS = /(?:[.!?…]|[—―])[\s'"’”」』〉》)\]*_]*$/;
const LZH_ENDS = /(?:[.!?…。！？]|[—―])[\s'"’”」』〉》)\]*_]*$/;
const JA_ENDS = /(?:[.!?…‥。！？‼⁇⁈⁉]|[—―]|[」』])[\s'"’”」』〉》)\]*_）〕】]*$/;
const ES_ENDS = /(?:[.!?…]|[—―])[\s'"’”»)\]*_]*$/;

/**
 * True when text ends a sentence: terminal punctuation or a broken-off dash, optionally inside
 * closing quotes/brackets. A trailing colon, semicolon or comma means the sentence runs on.
 * Classical Chinese (`lang` "lzh") also ends one with the full-width 。！？, and Japanese ("ja") with those,
 * ‼ and the like, or a closing 」 or 』 with no mark before it (「そうか」). Spanish ("es") closes a sentence
 * with » too («¡Vamos!»).
 */
export const endsSentence = (text, lang = "en") => (lang === "ja" ? JA_ENDS : lang === "lzh" ? LZH_ENDS : lang === "es" ? ES_ENDS : ENDS).test(text.trim());

// Latin text at the end of a piece (a letter or digit, then only ASCII punctuation or closing quotes: "vivre.")
// and at the start of one (opening punctuation, then a letter or digit). Full-width letters (こころ's Ｋ) are set
// like the text around them, so they are not Latin text here.
const LATIN_END = /(?:(?![Ａ-Ｚａ-ｚ])\p{Script=Latin}|[0-9])[!-/:-@[-`{-~’”]*$/u;
const LATIN_START = /^[!-/:-@[-`{-~‘“]*(?:(?![Ａ-Ｚａ-ｚ])\p{Script=Latin}|[0-9])/u;

/**
 * What joins piece `b` of running text to piece `a` where a language joins its pieces with `space`: that,
 * except that a language joining them with nothing (classical Chinese, Japanese) still puts a space between two
 * pieces of Latin text (風立ちぬ's epigraph, "…il faut tenter de vivre." and then "PAUL VALÉRY").
 */
export const joinerBetween = (a, b, space = " ") => (space === "" && LATIN_END.test(a) && LATIN_START.test(b) ? " " : space);

export const PROSE_DEFAULTS = {
  min: 120,
  target: 220,
  max: 320,
  maxSentences: 4,
  minKeep: 40,
  hardMax: 650,
  quoteStyle: "curly",
  /** How far a passage may stretch to reach the end of an open quotation. */
  quoteMax: 480,
};

/**
 * Groups 1–4 consecutive sentences into passages of roughly 120–320 characters. Sentences are never
 * cut. A paragraph boundary closes the passage once it has reached `min`; shorter runs (e.g. quick
 * dialogue) continue into the next paragraph of the same section. Fragments under `minKeep` merge
 * into the previous passage when they fit, otherwise they are dropped (unless `fragments` keeps them,
 * below); single sentences longer than `hardMax` are skipped as unplayable.
 *
 * Quotations: passages prefer to break where no quotation is open, stretching up to `quoteMax`
 * characters (and two extra sentences) to reach the closing mark, and never merge across a
 * paragraph that ends inside a multi-paragraph speech. When a speech is longer than that, the
 * passage is closed with the closing mark and the next one reopens it, so every passage has
 * balanced quotation marks.
 *
 * Run-on paragraphs: a paragraph that ends mid-sentence ("…and said:" before a quoted speech, or a
 * sentence wrapped across paragraphs) never closes a passage; it carries into the next paragraph
 * for as long as the passage stays within `hardMax`. So does a Japanese line of dialogue whose
 * quotative opens the next paragraph (「…」 / とおっしゃった。); where the two do not fit, the end of the
 * speech opens the next passage with its quotative, cut where a sentence ends inside the quotation.
 *
 * `lang` scales every character budget (see LANGUAGE_SCALE) and sets what joins sentences (a space,
 * or nothing in classical Chinese and Japanese, but for a space between two pieces of Latin text: see
 * SENTENCE_JOINER and joinerBetween); `onDrop(text)` is told about each passage left out for being longer
 * than `hardMax`, and each fragment left out.
 *
 * Fragments kept: with `fragments`, a fragment that does not fit the passage before it is not dropped where a card
 * can hold it with a neighbour (a scene's opening line before a long sentence, a short reply between two long
 * speeches, a chapter's closing line). With "next" it opens the next passage, or joins the one before when no
 * passage follows; with "before" it joins the passage before, or opens the next one when the two would not fit.
 * In Japanese, which joins sentences with nothing, the text then reads as the source does. Either way the two must
 * fit within `hardMax`.
 */
export function groupProse(paragraphs, options = {}) {
  const { lang = "en", ...rest } = options;
  const settings = { ...PROSE_DEFAULTS, ...rest };
  // Character budgets are for English; other languages scale them (see LANGUAGE_SCALE).
  for (const key of ["min", "target", "max", "minKeep", "hardMax", "quoteMax"]) settings[key] = Math.round(settings[key] * scaleFor(lang));
  const { min, target, max, maxSentences, minKeep, hardMax, quoteStyle, quoteMax, sentences, code = false, fragments, onDrop } = settings;
  if (fragments !== undefined && fragments !== "next" && fragments !== "before") throw new Error(`groupProse: fragments must be "next" or "before", not ${JSON.stringify(fragments)}`);
  // With `code`, sentences may carry code (see splitSentences), which ends a sentence and holds no quotations.
  // A Japanese sentence keeps a quotation whole while it fits on a card with the two marks a cut may add;
  // a longer one would be left out, so it is cut inside, and the passages are balanced as below.
  const sentenceOptions = { wholeQuoteMax: hardMax - 2, ...sentences, lang, ...(code ? { codeSpans: true } : {}) };
  const ends = code ? (text) => /\n```$/.test(text) || endsSentence(text, lang) : (text) => endsSentence(text, lang);
  const space = joinerFor(lang);
  /** What joins piece `b` to piece `a` in this language (see joinerBetween). */
  const joint = (a, b) => joinerBetween(a, b, space);
  const japanese = lang === "ja";
  const prose = code ? proseOnly : (text) => text;
  const [open, close] = QUOTE_MARKS[quoteStyle];
  /** @type {Array<{ text: string, after: string, startsOpen: boolean, endsOpen: boolean }>} */
  const passages = [];
  let buffer = [];
  let length = 0;
  let depth = 0;
  /** Quote depth before each sentence of the buffer. */
  let depthsBefore = [];
  let startsOpen = false;
  /** With `fragments` "next" or "before", a fragment held back to open the next passage. */
  let held = null;

  /**
   * Passages `a` and `b` as one, joined as their sentences would be (by the space after `a`'s last sentence, or
   * the language's joiner), and kept balanced: a quotation `a` leaves open is closed, and reopened where `b` goes
   * on with it.
   */
  const joinPassages = (a, b) => {
    const seam = a.after || joint(a.text, b.text);
    return { text: `${a.text}${a.endsOpen ? close : ""}${seam}${b.startsOpen ? open : ""}${b.text}`, after: b.after, startsOpen: a.startsOpen, endsOpen: b.endsOpen };
  };
  /** A passage's length on a card, with the quotation marks it is rendered with. */
  const onCard = (passage) => passage.text.length + Number(passage.startsOpen) + Number(passage.endsOpen);
  /** Joins a fragment kept by `fragments` to the passage before it when the two fit on a card; says whether it did. */
  const joinBefore = (fragment) => {
    const previous = passages.at(-1);
    if (previous === undefined || onCard(joinPassages(previous, fragment)) > hardMax) return false;
    passages[passages.length - 1] = joinPassages(previous, fragment);
    return true;
  };

  /** Sentences as one text, joined as a passage joins them. */
  const joinSentences = (list) => list.reduce((text, sentence, i) => (i === 0 ? sentence : `${text}${joint(list[i - 1], sentence)}${sentence}`), "");

  const flush = (final = false) => {
    if (buffer.length === 0) return;
    const joined = joinSentences(buffer);
    // A Japanese sentence keeps the space after it (see splitSentences), which a passage ending with it leaves
    // out (`after`) unless a fragment joins it below.
    const text = japanese ? joined.trimEnd() : joined;
    let passage = { text, after: joined.slice(text.length), startsOpen, endsOpen: depth > 0 };
    buffer = [];
    depthsBefore = [];
    length = 0;
    startsOpen = depth > 0;
    if (held) {
      // The fragment held back opens this passage when the two fit on a card.
      const opened = joinPassages(held, passage);
      if (onCard(opened) <= hardMax) passage = opened;
      else if (!joinBefore(held)) onDrop?.(held.text);
      held = null;
    }
    // The cap includes any quotation marks added when the passage is rendered.
    if (passage.text.length + Number(passage.startsOpen) + Number(passage.endsOpen) > hardMax) return void onDrop?.(passage.text);
    if (passage.text.length < minKeep) {
      // A section made of one tiny sentence (e.g. a one-line chapter) is still kept.
      if (final && passages.length === 0 && passage.text.length >= 10) return void passages.push(passage);
      const previous = passages.at(-1);
      const seam = previous && (previous.after || joint(previous.text, passage.text));
      if (previous !== undefined && previous.text.length + seam.length + passage.text.length <= max + Math.round(80 * scaleFor(lang))) {
        // Keep both halves balanced: close the previous quotation and reopen it if it continues.
        passages[passages.length - 1] = joinPassages(previous, passage);
      } else if (fragments === undefined) onDrop?.(passage.text);
      else if (!(fragments === "before" && joinBefore(passage))) {
        // Kept: it opens the next passage, or with none to come joins the one before after all.
        if (!final) held = passage;
        else if (!joinBefore(passage)) onDrop?.(passage.text);
      }
      return;
    }
    passages.push(passage);
  };

  /**
   * True when Japanese `text` opens with the quotative that says the line of speech, or the cry, `speech` ends
   * with (「…」 / とおっしゃった。; ――しめた！ / と、心は躍り…), and so carries its sentence on.
   */
  const says = (speech, text) => /[」』！？‼⁇⁈⁉]\s*$/.test(speech) && JA_RUNS_ON.test(text);

  /**
   * Where a Japanese line of speech cannot share its passage with what follows the quotative that says it, the
   * end of the speech goes on to the next passage with the quotative, so that no passage opens with one: the
   * speech's last sentence or sentences, cut where one ends inside its quotation, the fewest that will do; the
   * passage left behind closes the quotation there and the next one reopens it, as at any cut in a quotation.
   * Failing that, the whole of the passage's last sentence goes, as a lead-in does (it may run over several
   * paragraphs: …見せて、 / 「…」 / と言うと…、 / 「…」). Takes that end off the buffer and returns it, or returns
   * undefined where there is none to take: what is taken (with `next`, the sentence after it) and what is left
   * must each fit on a card.
   */
  const takeSpeechEnd = (next) => {
    if (depth > 0) return undefined;
    let first = buffer.length - 1;
    while (first > 0 && (!ends(buffer[first - 1]) || says(buffer[first - 1], buffer[first]))) first--;
    const last = joinSentences(buffer.slice(first));
    // Where each sentence inside the quotations of the last one starts in it.
    const starts = [];
    let at = 0;
    for (const piece of splitSentences(last, { ...sentenceOptions, wholeQuoteMax: 0 })) {
      at = last.indexOf(piece, at);
      if (at < 0) return undefined;
      starts.push(at);
      at += piece.length;
    }
    for (const cut of [...starts.slice(1).reverse(), ...(first > 0 ? [0] : [])]) {
      const [left, taken] = [last.slice(0, cut), last.slice(cut)];
      const rest = [...buffer.slice(0, first), ...(left ? [left] : [])];
      const kept = joinSentences(rest).trimEnd();
      const keptDepth = quoteDepthAfter(prose(left), quoteStyle, depthsBefore[first]);
      const { depth: takenDepth, unmatched } = scanQuotes(prose(taken), quoteStyle, keptDepth);
      // Both must fit on a card with the marks added at the cut, which closes at most the one quotation, and the
      // end taken may close no other mark it does not open (『』, （）).
      if (taken.length + joint(taken, next).length + next.length + 2 > hardMax) continue;
      if (kept.length < minKeep || kept.length + Number(startsOpen) + Number(keptDepth > 0) > hardMax) continue;
      if (keptDepth > 1 || takenDepth !== 0 || unmatched !== 0 || !bracketsBalanced(taken, quoteStyle)) continue;
      buffer = rest;
      depthsBefore = depthsBefore.slice(0, rest.length);
      length = joinSentences(rest).length;
      depth = keptDepth;
      return taken;
    }
    return undefined;
  };

  for (const paragraph of paragraphs) {
    // Each paragraph reopens any quotation it continues, so quote state restarts here.
    // A paragraph opening in lower case also continues the sentence (e.g. after a quoted verse). In
    // Japanese, one opening with a quotative after a line of speech does: Aozora sets a quotation, or an
    // unbracketed cry, on a line of its own and what says it on the next (「…お休みなさい」 / とおっしゃった。;
    // ――しめた！ / と、心は躍り…).
    const continuesSentence = japanese ? buffer.length > 0 && says(buffer.at(-1), paragraph) : /^\p{Ll}/u.test(paragraph);
    const runsOn = buffer.length > 0 && (!ends(buffer.at(-1)) || continuesSentence);
    // A sentence wrapped across paragraphs inside a quotation (a letter, a long speech) carries on
    // without a fresh opening mark: keep the passage and its quote state.
    const carriesQuote = runsOn && depth > 0 && !paragraph.trimStart().startsWith(open) && length + joint(buffer.at(-1), paragraph).length + paragraph.length + 2 <= hardMax;
    // A run-on that reopens the quotation (letters reopen “ on every paragraph: "…In haste" /
    // "“Yours ever," / "“JOHN SEWARD.”") closes it here and stays in the same passage.
    const reopens = runsOn && depth > 0 && paragraph.trimStart().startsWith(open) && length + 1 + joint(buffer.at(-1), paragraph).length + paragraph.length + 2 <= hardMax;
    if (reopens) {
      buffer[buffer.length - 1] += close;
      depth = 0;
    }
    if (!carriesQuote && !reopens && (depth > 0 || (length >= min && !runsOn))) flush();
    // A paragraph normally starts outside any quotation; a poem stanza may continue one.
    const continues = !carriesQuote && continuesQuotation(prose(paragraph), quoteStyle);
    if (continues && buffer.length > 0) flush();
    if (!carriesQuote) depth = continues ? 1 : 0;
    // A passage that begins here takes the paragraph's state; one carried over keeps its own.
    if (buffer.length === 0) startsOpen = continues;
    const sentences = splitSentences(paragraph, sentenceOptions);
    for (const [i, sentence] of sentences.entries()) {
      const next = length === 0 ? sentence.length : length + joint(buffer.at(-1), sentence).length + sentence.length;
      const full = buffer.length >= maxSentences || next > max;
      const canStretch = depth > 0 && next <= quoteMax && buffer.length < maxSentences + 2;
      const runOn = !ends(buffer.at(-1) ?? ".") || (i === 0 && continuesSentence);
      const canFinish = buffer.length > 0 && runOn && next + 2 <= hardMax;
      if (buffer.length > 0 && full && !canStretch && !canFinish) {
        // A lead-in that cannot reach its continuation ("…did the following acts:") opens the next
        // passage instead of dangling at the end of this one, and so does a line of Japanese dialogue
        // that the next paragraph's quotative carries on, when a sentence ends before it.
        const leadIn = buffer.at(-1);
        const leadsIn = !ends(leadIn) || (japanese && i === 0 && continuesSentence && ends(buffer.at(-2) ?? "。"));
        // Not when the lead-in closes a quotation opened earlier: the passage left behind would end inside it.
        const carry = depth === 0 && depthsBefore.at(-1) === 0 && buffer.length > 1 && leadsIn && leadIn.length + joint(leadIn, sentence).length + sentence.length + 2 <= hardMax;
        // A Japanese line of speech that cannot go with its quotative, or a lead-in that is the quotative of the speech
        // before it (「…」 / などと源氏が言うと、 / 「…」), takes the end of the speech along instead (takeSpeechEnd),
        // so that the next passage does not open with the quotative. Failing that, a lead-in goes alone.
        const quoted = japanese && (carry ? says(buffer.at(-2), leadIn) : i === 0 && continuesSentence);
        const speechEnd = quoted ? takeSpeechEnd(sentence) : undefined;
        if (carry && speechEnd === undefined) {
          length -= leadIn.length + joint(buffer.at(-2), leadIn).length;
          buffer.pop();
          depthsBefore.pop();
        }
        flush();
        if (speechEnd !== undefined) {
          // It may start inside the quotation the passage before closes.
          buffer.push(speechEnd);
          depthsBefore.push(depth);
          length = speechEnd.length;
          depth = quoteDepthAfter(prose(speechEnd), quoteStyle, depth);
        } else if (carry) {
          buffer.push(leadIn);
          depthsBefore.push(0);
          length = leadIn.length;
        }
      }
      length = length === 0 ? sentence.length : length + joint(buffer.at(-1), sentence).length + sentence.length;
      buffer.push(sentence);
      depthsBefore.push(depth);
      depth = quoteDepthAfter(prose(sentence), quoteStyle, depth);
      // The paragraph's last sentence waits for the boundary, where a run-on next paragraph can join.
      if (length >= target && depth === 0 && ends(sentence) && i < sentences.length - 1) flush();
    }
  }
  flush(true);
  // A fragment still held back has no passage after it to open.
  if (held && !joinBefore(held)) onDrop?.(held.text);
  return passages.map((p) => `${p.startsOpen ? open : ""}${p.text}${p.endsOpen ? close : ""}`);
}

// ── Seams ─────────────────────────────────────────────────────────────────────
// Where a grouper cuts, the text loses what separated the two pieces: the string it would have put
// between them in one passage (" " between sentences, "\n" before a line or block of its own, "\n\n"
// before a stanza). A unit records it as `joinBefore` where it differs from the work's joiner, so a
// later merge of the two (joinUnits in scripts/lib/repeats.mjs) puts it back. groupProse joins every
// sentence with the language's joiner and groupVerses every verse with its `joiner`, and a play passage
// always opens a line with its speaker's name, so their passages need none, but for the space between
// two pieces of Latin text in a language that joins with nothing (joinerBetween); a module that renders
// grouped text (marks turned into line breaks …), or groups such a language, takes it from seamBetween.

/**
 * What separates two consecutive grouped passages `a` and `b` of one run of text once `render` has
 * turned each into the text a card shows: what render puts between them when they are one passage,
 * joined by `space` as the grouper joins sentences (with a space between Latin pieces where `space` is
 * nothing: joinerBetween). Throws when render changes more than whitespace where they meet.
 */
export function seamBetween(a, b, render = (text) => text, space = " ") {
  const [first, second, both] = [render(a), render(b), render(`${a}${joinerBetween(a, b, space)}${b}`)];
  const seam = both.slice(first.length, both.length - second.length);
  if (!both.startsWith(first) || !both.endsWith(second) || both.length < first.length + second.length || /\S/.test(seam)) {
    throw new Error(`seamBetween: "…${a.slice(-30)}" and "${b.slice(0, 30)}…" do not render the same as one passage`);
  }
  return seam;
}

/** Grouped passages of one run of text → rendered units { text, joinBefore } (the first has no joinBefore; see seamBetween). */
export const renderUnits = (passages, render = (text) => text, space = " ") =>
  passages.map((passage, i) => ({ text: render(passage), ...(i > 0 ? { joinBefore: seamBetween(passages[i - 1], passage, render, space) } : {}) }));

export const VERSE_DEFAULTS = { min: 100, max: 280, maxVerses: 3, sentenceMax: 650, sentenceMaxVerses: 8 };

/**
 * Groups consecutive verses of one chapter: substantial verses stand alone, short ones are joined
 * (2–3 verses) until the passage reaches ~100 characters without exceeding ~280. A passage never
 * stops mid-sentence while it can still reach the sentence's end within `sentenceMax` characters
 * and `sentenceMaxVerses` verses (KJV sentences often run across several verses). `lang` scales the
 * character budgets; `joiner` goes between verses (a newline keeps a poem's lines; the default is the
 * language's sentence joiner). `endsSentence(text)` replaces the punctuation rule for where a verse
 * ends a sentence, for a text that rarely punctuates (a Korean Bible ends verses with 니라, 하라, 도다 …).
 * Input: [{ verse: number, text }]. Output: [{ from, to, text }].
 */
export function groupVerses(verses, options = {}) {
  const { lang = "en", joiner = joinerFor(lang), endsSentence: ends = (text) => endsSentence(text, lang), ...rest } = options;
  const settings = { ...VERSE_DEFAULTS, ...rest };
  // Character budgets are for English; other languages scale them (see LANGUAGE_SCALE).
  for (const key of ["min", "max", "sentenceMax"]) settings[key] = Math.round(settings[key] * scaleFor(lang));
  const { min, max, maxVerses, sentenceMax, sentenceMaxVerses } = settings;
  const groups = [];
  let buffer = [];
  let length = 0;
  const flush = () => {
    if (buffer.length === 0) return;
    // A verse may carry several numbers ("5, 6."): `lastVerse` closes the range.
    const last = buffer.at(-1);
    groups.push({ from: buffer[0].verse, to: last.lastVerse ?? last.verse, text: buffer.map((v) => v.text).join(joiner) });
    buffer = [];
    length = 0;
  };
  for (const verse of verses) {
    const next = length === 0 ? verse.text.length : length + joiner.length + verse.text.length;
    const full = buffer.length >= maxVerses || length >= min || next > max;
    // Many verses end mid-sentence ("…and for days, and years:"); keep going to the sentence's end.
    // A verse opening in lower case ("they and every kind…") continues the sentence, even after a dash.
    const midSentence = buffer.length > 0 && (!ends(buffer.at(-1).text) || /^["“‘(]*\p{Ll}/u.test(verse.text));
    const canExtend = midSentence && next <= sentenceMax && buffer.length < sentenceMaxVerses;
    if (buffer.length > 0 && full && !canExtend) flush();
    buffer.push(verse);
    length = length === 0 ? verse.text.length : length + joiner.length + verse.text.length;
  }
  flush();
  return groups;
}

/** How many «» quotations are open after `text`, from `open` before it: each « opens one, and each » closes one. */
const anglesAfter = (text, open) => [...text.matchAll(/[«»]/g)].reduce((depth, [mark]) => (mark === "«" ? depth + 1 : Math.max(0, depth - 1)), open);

/** The marks that balance a play passage's quotations, { reopen, close }, to set before and after it (see balanceQuotes). */
function quoteBalance(text, lang, open) {
  const opens = (text.match(/“/g) ?? []).length;
  const closes = (text.match(/”/g) ?? []).length;
  const reopen = closes > opens ? "“".repeat(closes - opens) : "";
  const close = opens > closes ? "”".repeat(opens - closes) : "";
  if (lang !== "es") return { reopen, close };
  return { reopen: `${"«".repeat(open)}${reopen}`, close: `${close}${"»".repeat(anglesAfter(text, open))}` };
}

/**
 * Play passages are cut by line count, so a quoted speech-within-a-speech can be split; close or
 * reopen the quotation marks so each passage stays balanced: the curly ones by their count in the
 * passage, and in Spanish (`lang` "es") the «» too, in which a play quotes songs, coplas and speeches
 * over many lines of verse, so that a passage may fall wholly inside one. `open` is how many «» are
 * open before the passage (read from the start of its scene, each « opening one and each » closing
 * one): the passage reopens them, and closes those still open at its end, outside the “”. A » that
 * carries a quotation on over several paragraphs, as Spanish prose sets one (continuesAngle), is read
 * as closing it.
 */
export function balanceQuotes(text, { lang = "en", open = 0 } = {}) {
  const { reopen, close } = quoteBalance(text, lang, open);
  return `${reopen}${text}${close}`;
}

export const PLAY_DEFAULTS = { min: 120, max: 280, maxLines: 6, minKeep: 30, sentenceMax: 520, sentenceMaxLines: 12, proseWidth: Infinity };

/**
 * A paragraph of prose in `lang` as pieces of about `width` characters (a line of the source) that end at a
 * sentence, else at a comma, colon or semicolon.
 */
function prosePieces(paragraph, width, lang) {
  if (paragraph.length <= width) return [paragraph];
  return splitSentences(paragraph, { lang }).flatMap((sentence) =>
    sentence.split(/(?<=[,;:])\s+/).reduce((pieces, part) => {
      if (pieces.length && pieces.at(-1).length + 1 + part.length <= width) pieces[pieces.length - 1] += ` ${part}`;
      else pieces.push(part);
      return pieces;
    }, []),
  );
}

/**
 * Groups dramatic lines: 2–6 consecutive lines of a speech, or a short exchange of several
 * speeches, targeting ~120–280 characters. Input: [{ speaker, lines: string[] }] for one scene.
 * Output text uses "\n" between verse lines and "SPEAKER. " at the start of each speech segment;
 * prose lines (starting lower-case) are joined to the previous line with a space, but in Spanish,
 * whose verse opens a line in lower case wherever it carries a sentence on ("¿Sabe el maestre que
 * estoy / en la villa?") and whose modules give prose as whole paragraphs, every line keeps its own
 * line. A line longer than `proseWidth` is a paragraph of prose (parsePlay joins a play's wrapped
 * prose into one line): it is cut into pieces about that long at its sentences and clauses
 * (prosePieces), grouped as lines are and joined with a space on the card, so a passage of prose
 * ends where a sentence does. Like verses, a
 * passage keeps going to the end of the speaker's sentence, within `sentenceMax` characters and
 * `sentenceMaxLines` lines. A passage shorter than `minKeep` (a scene's last words, a short speech
 * before one too long to share its card) joins the one before it, or the one after it when it comes
 * first. When a passage carries on a quotation, the mark that balances it goes after the speaker's name
 * (balanceQuotes: in Spanish the «» too, read over the scene's lines before the passage).
 * `lang` scales the character budgets, all but `proseWidth`, which measures the source (see LANGUAGE_SCALE),
 * and sets where a line ends a sentence and where prose is cut (endsSentence, splitSentences).
 */
export function groupPlayLines(speeches, options = {}) {
  const { lang = "en", ...rest } = options;
  const settings = { ...PLAY_DEFAULTS, ...rest };
  for (const key of ["min", "max", "minKeep", "sentenceMax"]) settings[key] = Math.round(settings[key] * scaleFor(lang));
  const { min, max, maxLines, minKeep, sentenceMax, sentenceMaxLines, proseWidth } = settings;
  const sentenceEnds = (line) => endsSentence(line, lang);
  /** A line that opens in lower case runs on after the one before, as English prose wrapped in its lines does (see above). */
  const runsOnByCase = (line) => lang !== "es" && /^[a-z]/.test(line);
  const groups = [];
  let items = [];
  let length = 0;
  /** How many «» quotations are open before the next line (see balanceQuotes). */
  let angles = 0;

  const render = (lines) => {
    let text = "";
    let lastSpeech = -1;
    for (const item of lines) {
      if (item.speech !== lastSpeech) {
        text += `${text ? "\n" : ""}${item.speaker}. ${item.line}`;
        lastSpeech = item.speech;
      } else {
        text += item.runsOn || runsOnByCase(item.line) ? ` ${item.line}` : `\n${item.line}`;
      }
    }
    return text;
  };
  /** A group of lines as its passage: rendered, with its quotation marks balanced after the first speaker's name. */
  const shown = (lines) => {
    const text = render(lines);
    const { reopen, close } = quoteBalance(text, lang, lines[0].angles);
    if (!reopen || text.startsWith("“")) return `${reopen}${text}${close}`;
    const label = `${lines[0].speaker}. `;
    return `${label}${reopen}${text.slice(label.length)}${close}`;
  };
  const flush = (count = items.length) => {
    if (items.length === 0) return;
    groups.push(items.slice(0, count));
    items = items.slice(count);
    length = items.reduce((sum, item) => sum + item.line.length + 1, 0);
  };
  /** When a sentence outruns the caps, break after the last line ending a sentence, else a clause, else a phrase. */
  const lastPause = () => {
    for (const ends of [sentenceEnds, (line) => /[;:]['"’”)\]]*$/.test(line.trim()), (line) => /,['"’”)\]]*$/.test(line.trim())]) {
      // Only where the passage before the break is still a playable size.
      for (let k = items.length - 2; k >= 0; k--) if (ends(items[k].line) && render(items.slice(0, k + 1)).length >= min / 2) return k + 1;
    }
    return items.length;
  };

  speeches.forEach((speech, s) => {
    if (length >= min) flush();
    const lines = speech.lines.flatMap((paragraph) => prosePieces(paragraph, proseWidth, lang).map((line, i) => ({ line, runsOn: i > 0 })));
    for (const { line, runsOn } of lines) {
      const next = length + line.length + 1;
      const last = items.at(-1);
      const canFinish = last?.speech === s && !sentenceEnds(last.line) && next <= sentenceMax && items.length < sentenceMaxLines;
      if (items.length > 0 && (items.length >= maxLines || next > max) && !canFinish) {
        flush(last.speech === s && !sentenceEnds(last.line) ? lastPause() : items.length);
      }
      items.push({ speaker: speech.speaker, line, speech: s, runsOn, angles });
      angles = anglesAfter(line, angles);
      length += line.length + 1;
    }
  });
  flush();
  const kept = [];
  for (const group of groups) {
    const last = kept.at(-1);
    if (last && (shown(group).length < minKeep || shown(last).length < minKeep)) last.push(...group);
    else kept.push(group);
  }
  return kept.map(shown);
}

/**
 * Modern Bibles run speeches across verses with straight double quotes (never nested; inner
 * quotes are single). Walking one chapter, each " alternately opens and closes a quotation — so a
 * stray space before a closing mark does not matter — except that a verse opening with " while a
 * speech is open starts a new paragraph of it, which by convention reopens without closing: the
 * previous verse gets the ” it implies. Marks become curly, and each verse records whether a
 * quotation is open before and after it, so passages cut from them can be balanced with
 * `quoteVersePassage`. Returns new verse objects.
 */
export function markVerseQuotes(verses) {
  const marked = verses.map((v) => ({ ...v }));
  let open = false;
  marked.forEach((verse, i) => {
    let text = verse.text;
    const reopens = open && text.startsWith('"');
    if (reopens) {
      marked[i - 1].text += "”";
      marked[i - 1].openAfter = false;
      open = false;
    }
    verse.openBefore = open;
    text = text.replace(/"/g, () => ((open = !open) ? "“" : "”"));
    verse.text = text.replace(/([.!?,;:—…’])\s+”/g, "$1”");
    verse.openAfter = open;
  });
  return marked;
}

/** Adds the opening/closing marks a passage of marked verses needs to stand on its own. */
export const quoteVersePassage = (text, first, last) => `${first.openBefore ? "“" : ""}${text}${last.openAfter ? "”" : ""}`;
