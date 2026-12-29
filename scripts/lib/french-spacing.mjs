// French typography for every French source, as the French works' spelling rule has it (as printed, typography
// normalised; see "French conventions" in scripts/works/README.md): French sets a space before its high marks and
// inside its guillemets, and the sources set it as they please, a plain space (Gutenberg's "Charbovari !"), a no-break
// one (Wikisource's &nbsp;), a thin one, or none at all (Gutenberg's "rasseoir; puis", "«Je suis"). A plain space there
// lets a browser break the line before a ? or after a «, and the sentence rules, the quotation tracking and the corpus
// checks read the marks by their spaces (FR_BOUNDARY and continuesAngle in scripts/lib/chunker.mjs, quotesUnpaired and
// spacingFault in scripts/lib/corpus-rules.mjs), so every French text is given the same spaces when it is loaded,
// before it is grouped:
//
//   - U+202F NARROW NO-BREAK SPACE before ; ! ? and a closing », and after «;
//   - U+00A0 NO-BREAK SPACE before : and before a % after a figure;
//   - whatever spaces the source has there (plain, no-break, thin, several) become that one, and where it has none,
//     one is put in.
//
// Not touched: a mark that opens a line or follows another of them (?! keeps its space before the ? only), one after an
// opening bracket or quotation mark ((?), « ? »), a : between figures (10:30, 3:16), and a mark not followed by a space,
// the end of the text or another mark (a URL's "http://", a ratio, "Yahoo!"), none of which French spaces. An HTML
// entity's ; (&amp;) is left alone too, though a passage must keep none (markupFor).
//
// Guillemets de suite: a » that opens a line (a paragraph, or a line of verse) carries a quotation on rather than
// closing one (continuesAngle with "fr"); it keeps no space before it and takes the U+202F after it that « takes. Any
// other » closes a quotation. The text is normalised line by line, so give it real lines: prose as whole paragraphs,
// unwrapped but not yet joined, where each still opens a line, and verse or a play's speeches line by line. Not a
// hard-wrapped text as Gutenberg types it, whose wrap may set a closing » at a line's start ("je suis là" / "» et il
// partit"), where it would be read as a guillemet de suite. Inside a joined passage, a » after the plain space that
// joins two paragraphs is a closing one to frenchSpacing, but not to frenchSpacingFault, which reads it by the space
// after it as continuesAngle does.
//
//   frenchSpacing(text)        → the text with French spacing; idempotent
//   frenchSpacingFault(text)   → the first place a passage departs from it ({ index, found, expected }), or null

const NNBSP = "\u202F";
const NBSP = "\u00A0";
/** The horizontal spaces a source may set at a mark: plain, no-break, the en to hair spaces, narrow no-break. */
const SPACES = "[ \\t\\u00A0\\u2000-\\u200A\\u202F]";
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

/** True when the » at `i` of a line opens it, after any indentation: a guillemet de suite. */
const opensLine = (line, i) => /^[ \t]*$/.test(line.slice(0, i));

/** One line (no "\n") with French spacing. */
function spaceLine(line) {
  let out = line;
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
  // « takes U+202F after it, unless it ends the line; a closing » takes it before it, a guillemet de suite after it.
  out = out.replace(new RegExp(`«${SPACES}*(?=\\S)`, "gu"), `«${NNBSP}`);
  // The space after a closing » is a word space, or the one a : after it takes (» : …), so it stays as it is.
  out = out.replace(new RegExp(`(${SPACES}*)»(${SPACES}*)`, "gu"), (whole, spaces, after, offset, text) => {
    const ends = !/\S/.test(text[offset + whole.length] ?? "");
    if (opensLine(text, offset + spaces.length)) return `${spaces}»${ends ? after : NNBSP}`;
    return `${NNBSP}»${after}`;
  });
  return out;
}

/** French `text` with the spaces French sets at its marks (see the header). */
export const frenchSpacing = (text) => text.split("\n").map(spaceLine).join("\n");

/**
 * The first place a French passage departs from frenchSpacing, as { index, found, expected } (what the passage has
 * from `index`, and what French spacing puts there), or null when it has French spacing throughout. A passage joins
 * its paragraphs with a plain space, so a » after a plain space and before a no-break one is a guillemet de suite
 * opening a paragraph (continuesAngle with "fr"), as frenchSpacing left it.
 */
export function frenchSpacingFault(text) {
  // Each guillemet de suite of a joined paragraph opens a line again, as it did when the text was spaced.
  const lines = text.replace(/ »(?=[\u00A0\u202F])/g, "\n»");
  const spaced = frenchSpacing(lines);
  if (spaced === lines) return null;
  let i = 0;
  while (spaced[i] === lines[i]) i++;
  return { index: i, found: text.slice(Math.max(0, i - 12), i + 12), expected: spaced.slice(Math.max(0, i - 12), i + 12).replaceAll("\n»", " »") };
}
