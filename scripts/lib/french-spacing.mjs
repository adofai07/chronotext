// French typography for every French source, as the French works' spelling rule has it (as printed, typography
// normalised; see "French conventions" in scripts/works/README.md): French sets a space before its high marks, inside
// its guillemets and on each side of a dash, and the sources set it as they please, a plain space (Gutenberg's
// "Charbovari !"), a no-break one (Wikisource's &nbsp;), a thin one, or none at all (Gutenberg's "rasseoir; puis",
// "«Je suis", and the dash its proofreaders run together with the words on both sides, "il fait--plus que
// Durtal--l'éloge"). A plain space there lets a browser break the line before a ? or after a « or a dialogue dash, and
// the sentence rules, the quotation tracking and the corpus checks read the marks by their spaces (FR_BOUNDARY and
// continuesAngle in scripts/lib/chunker.mjs, quotesUnpaired and spacingFault in scripts/lib/corpus-rules.mjs), so every
// French text is given the same spaces when it is loaded, before it is grouped:
//
//   - U+202F NARROW NO-BREAK SPACE before ; ! ? and a closing », and after «;
//   - U+00A0 NO-BREAK SPACE before : and before a % after a figure;
//   - a dash (—, or – with a space on either side) has a space on each side, as French sets the dash of a line of
//     dialogue (— Viens.), of a reply run on in a paragraph (Oui. — Non.), of a pause (; — et) and of an aside (il
//     fait — plus que Durtal — l'éloge). The space after it is U+00A0 where the dash opens what follows it, so that the
//     line never breaks between the dash and its first word: where it opens a line, or follows an opening bracket or
//     guillemet or a mark of punctuation (a sentence's stop, a colon, a semicolon or a comma, and any closing marks
//     after it), which is also where a passage may begin with it; a plain space after a dash that follows a word, as
//     the dashes of an aside mostly do. The space before it is a plain one, but none after an opening bracket or
//     guillemet (whose own space stays: « — Ici) and U+00A0 before a dash that ends a line (contribué… —), which keeps
//     to its word as a closing mark does. A dash before punctuation or a closing mark (—, —») takes no space after it,
//     the mark taking its own;
//   - whatever spaces the source has there (plain, no-break, thin, several) become that one, and where it has none,
//     one is put in.
//
// Not touched: a mark that opens a line or follows another of them (?! keeps its space before the ? only), one after an
// opening bracket or quotation mark ((?), « ? »), a : between figures (10:30, 3:16), and a mark not followed by a space,
// the end of the text or another mark (a URL's "http://", a ratio, "Yahoo!"), none of which French spaces. An HTML
// entity's ; (&amp;) is left alone too, though a passage must keep none (markupFor). Nor a hyphen, a dash between two
// figures (1870—71, 1870–71), an en dash inside a word, between two letters or figures, which links two words rather
// than parting them (Paris–Rouen), a run of dashes (a ditto mark, "paquebot 13 ——", or a name left out), or a line of
// dashes alone.
//
// Guillemets de suite: a » that opens a line (a paragraph, or a line of verse) carries a quotation on rather than
// closing one (continuesAngle with "fr"); it keeps no space before it and takes the U+202F after it that « takes. Any
// other » closes a quotation and takes U+202F before it, the spaces after it being no concern of its own (a word
// space, the U+00A0 a : after it takes, or the U+202F before a second closing », « Il dit : « Viens. » »). The text is
// normalised line by line, so give it real lines: prose as whole paragraphs, unwrapped but not yet joined, where each
// still opens a line, and verse or a play's speeches line by line. Not a hard-wrapped text as Gutenberg types it, whose
// wrap may set a closing » at a line's start ("je suis là" / "» et il partit"), where it would be read as a guillemet
// de suite. Inside a joined passage, a » after the plain space that joins two paragraphs is a closing one to
// frenchSpacing, but not to frenchSpacingFault, which reads it by the space after it as continuesAngle does, and reads
// the dashes that opened and ended the paragraphs joined so by their spaces too.
//
//   frenchSpacing(text)        → the text with French spacing; idempotent
//   frenchSpacingFault(text)   → the first place a passage departs from it ({ index, found, expected }), or null

const NNBSP = "\u202F";
const NBSP = "\u00A0";
/** The horizontal spaces a source may set at a mark: plain, no-break, the en to hair spaces, narrow no-break. */
const SPACES = "[ \\t\\u00A0\\u2000-\\u200A\\u202F]";
const SPACE = new RegExp(SPACES, "u");
/** What may follow a spaced mark: a space or a line's end, a closing mark or bracket, or another mark. */
const FOLLOWS = "(?=$|[\\s»”’\"')\\]}.,;:!?…—–-])";
/** What a space is never put after: a line's start or a space, an opening bracket or quotation mark, another such mark. */
const NO_SPACE_AFTER = /[\s([{«“‘"';:!?]/u;

/**
 * The marks French spaces before, with the space each takes: ; ! ? with U+202F, : with U+00A0 (not between figures),
 * and % after a figure with U+00A0. Each pattern takes the spaces before the mark (`$1`) and the mark (`$2`).
 */
const BEFORE = [
  { re: new RegExp(`(${SPACES}*)([;!?]+)${FOLLOWS}`, "gu"), space: NNBSP },
  { re: new RegExp(`(${SPACES}*)(:)(?!\\d)${FOLLOWS}`, "gu"), space: NBSP },
  { re: new RegExp(`(?<=\\d)(${SPACES}*)(%)`, "gu"), space: NBSP },
];

/** An opening bracket or quotation mark, which a dash after it follows with no space between. */
const OPENING = /[«“‘([{]/u;
/** A closing mark that may follow a mark of punctuation: a dash after both follows the punctuation. */
const CLOSING = /[»”’)\]}]/u;
/** Punctuation or a closing mark: a dash before one takes no space after it, the mark taking its own. */
const TIGHT = /[,.;:!?»”’)\]}]/u;

/** A letter or a figure: an en dash between two of them is inside a word. */
const WORD = /[\p{L}\p{N}]/u;

/** True when the line's text before `i` is indentation only. */
const atLineStart = (line, i) => /^[ \t]*$/.test(line.slice(0, i));

/**
 * The spaces of one dash at `at` in `line` (see the header), as [start, end, text]: the gap before it and the gap
 * after it, each to be replaced by `text`; or [] for a dash left as it is.
 */
function dashGaps(line, at) {
  const [prevChar, nextChar] = [line[at - 1], line[at + 1]];
  // Between two figures, or an en dash inside a word: a letter or figure on each side (Paris–Rouen). An en dash run
  // together with anything else (oui–; or 1870–») is spaced, so that a second pass finds what the first one left.
  if (/\d/.test(prevChar ?? "") && /\d/.test(nextChar ?? "")) return [];
  if (line[at] === "–" && WORD.test(prevChar ?? "") && WORD.test(nextChar ?? "")) return [];
  let l = at;
  while (l > 0 && SPACE.test(line[l - 1])) l--;
  let r = at + 1;
  while (r < line.length && SPACE.test(line[r])) r++;
  const [prev, next] = [line[l - 1], line[r]];
  const opensLine = l === 0;
  const endsLine = r === line.length;
  // After an opening mark, or a guillemet de suite (a » that opens the line).
  const opening = prev !== undefined && (OPENING.test(prev) || (prev === "»" && atLineStart(line, l - 1)));
  // After a mark of punctuation and any closing marks (a guillemet de suite is none).
  let k = l - 1;
  while (k >= 0 && (SPACE.test(line[k]) || (CLOSING.test(line[k]) && !(line[k] === "»" && atLineStart(line, k))))) k--;
  const punctuation = k >= 0 && /[.!?…:;,]/.test(line[k]);
  const opens = opensLine || opening || punctuation;
  const before = opensLine ? line.slice(l, at) : opening ? "" : endsLine ? NBSP : " ";
  const ellipsis = next === "." && line[r + 1] === ".";
  const after = endsLine || (TIGHT.test(next) && !ellipsis) ? "" : opens ? NBSP : " ";
  return [
    [l, at, before],
    [at + 1, r, after],
  ];
}

/** One line's dashes with French spacing (see the header). */
function spaceDashes(line) {
  if (!/[—–]/.test(line) || /^[\s—–]*$/.test(line)) return line;
  /** The gaps to replace, by their start: two dashes with one gap between them share it (U+00A0 wins). */
  const gaps = new Map();
  for (const { 0: run, index } of line.matchAll(/[—–]+/g)) {
    // A run of dashes (a ditto mark, a name left out) keeps its spaces.
    if (run.length > 1) continue;
    for (const [start, end, text] of dashGaps(line, index)) {
      const had = gaps.get(start);
      if (!had || (text === NBSP && had.text !== NBSP)) gaps.set(start, { end, text });
    }
  }
  let out = "";
  let i = 0;
  for (const start of [...gaps.keys()].sort((a, b) => a - b)) {
    const { end, text } = gaps.get(start);
    out += line.slice(i, start) + text;
    i = end;
  }
  return out + line.slice(i);
}

/** One line (no "\n") with French spacing. */
function spaceLine(line) {
  let out = spaceDashes(line);
  for (const { re, space } of BEFORE) {
    out = out.replace(re, (whole, spaces, mark, offset, text) => {
      const before = text[offset - 1];
      // No space after a line's start, an opening mark or another spaced mark; nor in an HTML entity (&amp;).
      if (spaces === "" && (before === undefined || NO_SPACE_AFTER.test(before))) return whole;
      if (mark === ";" && /&#?\w+$/.test(text.slice(0, offset))) return whole;
      // A mark the line opens with, after indentation only, keeps it.
      if (/^[ \t]*$/.test(text.slice(0, offset)) && spaces !== "") return whole;
      return `${space}${mark}`;
    });
  }
  // « takes U+202F after it, unless it ends the line.
  out = out.replace(new RegExp(`«${SPACES}*(?=\\S)`, "gu"), `«${NNBSP}`);
  // A » that opens the line is a guillemet de suite: U+202F after it, unless it ends the line, and none before it.
  out = out.replace(new RegExp(`^([ \\t]*)»${SPACES}*(?=\\S)`, "u"), `$1»${NNBSP}`);
  // Any other » closes a quotation: U+202F before it. The spaces after it are not its own and stay as they are.
  out = out.replace(new RegExp(`(${SPACES}*)»`, "gu"), (whole, spaces, offset, text) => (atLineStart(text, offset + spaces.length) ? whole : `${NNBSP}»`));
  return out;
}

/** French `text` with the spaces French sets at its marks (see the header). */
export const frenchSpacing = (text) => text.split("\n").map(spaceLine).join("\n");

/**
 * The first place a French passage departs from frenchSpacing, as { index, found, expected } (what the passage has
 * from `index`, and what French spacing puts there), or null when it has French spacing throughout. A passage joins
 * its paragraphs with a plain space, so what opened or ended a paragraph is read by its spaces as opening or ending a
 * line, as it did when the text was spaced: a » after a plain space and before a no-break one is a guillemet de suite
 * (continuesAngle with "fr"), a dash after a plain space and before U+00A0 opened a line (or followed a mark of
 * punctuation, which is spaced alike), and a dash after U+00A0 and before a plain space ended one.
 */
export function frenchSpacingFault(text) {
  const lines = text
    .replace(/ (?=[—–]\u00A0)/g, "\n")
    .replace(/(?<=\u00A0[—–]) /g, "\n")
    .replace(/ (?=»[\u00A0\u202F])/g, "\n");
  const spaced = frenchSpacing(lines);
  if (spaced === lines) return null;
  let i = 0;
  while (spaced[i] === lines[i]) i++;
  const joined = (s) => s.replace(/\n(?=[»—–])|(?<=\u00A0[—–])\n/g, " ");
  return { index: i, found: text.slice(Math.max(0, i - 12), i + 12), expected: joined(spaced.slice(Math.max(0, i - 12), i + 12)) };
}
