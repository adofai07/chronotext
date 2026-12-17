// Daddy-Long-Legs (Jean Webster, 1912), from Project Gutenberg #157.
//
// Scope: the opening chapter, "Blue Wednesday", and every letter Jerusha (Judy) Abbott writes to the
// Trustee she calls Daddy-Long-Legs, through the last one, "the first love-letter I ever wrote". Left out:
// the title page, the dedication ("TO YOU") and the heading of the letters ("The Letters of Miss Jerusha
// Abbott to Mr. Daddy-Long-Legs Smith"). The book's drawings are not in this text; the lines that point to
// them ("Here is your portrait:") stay.
//
// Sections: "Blue Wednesday", then the letters by number, as the book does not number them, with the
// place and date Judy puts at the head of each ("Letter 3 · 10th October", "Letter 11 · Towards the end
// of the Christmas vacation. Exact date unknown"). A letter is set off from the next by three blank lines
// or more; inside one, a new day starts after two blank lines with a dateline of its own ("Letter 2 ·
// Tuesday"), or after one blank line with a day's name alone ("Letter 51 · Wednesday", "Letter 54 ·
// Thursday"). A dateline is set far to the right, sometimes on the salutation's block ("11th February" /
// "Dear D.-L.-L.,"); one letter is dated under its signature instead ("Monday, 3rd hour"). The datelines
// go into the citation and stay off the cards.
//
// Sign-offs: a letter's closing stays ("Yours most respectfully,", "Yours, about to be examined,"), and
// so does the bare signature set to the right under it ("Judy", "J. Abbott", "A Friend") when more of the
// letter follows, a postscript or a line ("Yours ever, / Judy / Answer soon."): the signature is glued to
// what follows, so that no card ends on it. A signature that ends the letter, or a day of it, goes ("Judy",
// "Jerusha Abbott", "(Miss) Jerusha Abbott", "Votre Judy"), as the junk filter drops a short line without
// a stop: a card ending on a name would end mid-sentence. A signature with a stop of its own stays ("J.
// A.", "Judy Abbott / (Nee Jerusha.)").
//
// Verse keeps its lines (markVerse): Tommy Dillon's chant, the poems Judy copies out, the bookplate rhyme,
// and the notices she sets apart ("ARE YOU BALD?", "LATEST WAR BULLETIN!", the three answers "Mr. Smith is
// quite bald, / or / …" she offers his secretary), all set in from the margin. Read without the junk
// filter, the letters keep their lines in capitals ("I HATE THE JOHN GRIER HOME.", "R.S.V.P.") and Judy's
// line of exclamation marks.
//
// Passages: wholeUnits (scripts/works/en/_whole-prose.mjs). Quotation marks: speech is in single marks,
// typed straight, which go untracked like an apostrophe; double marks are rare.

import { cleanInline, stripGutenbergBoilerplate } from "../../lib/gutenberg.mjs";
import { GLUE, LINE, markVerse, wholeUnits } from "./_whole-prose.mjs";

/** Set in from the margin, with short lines: verse, a notice or a sign-off. */
const isVerse = (lines) => lines.every((line) => /^\s{2,}\S/.test(line) && line.trim().replace(/\s+/g, " ").length <= 60);
const indent = (line) => /^ */.exec(line)[0].length;
/** A dateline's lines are set far to the right. */
const isDateLine = (line) => indent(line) >= 20;
/** A bare signature: a name of up to three words, no stop ("Judy", "Votre Judy", "(Miss) Jerusha Abbott"). */
const isName = (line) => /^(?:\(\w+\) )?[A-Z][\w.'-]*(?: [\w.'-]+){0,2}$/.test(line.trim()) && !/[.!?,;:]$/.test(line.trim());

/** "215 FERGUSSEN HALL" / "24th September" → "215 FERGUSSEN HALL, 24th September". */
const datelineText = (lines) =>
  lines
    .map((line) => line.trim().replace(/\s+/g, " "))
    .reduce((out, line) => (!out ? line : /[,.]$/.test(out) || /^\p{Ll}/u.test(line) ? `${out} ${line}` : `${out}, ${line}`), "");

/**
 * Takes an entry's dateline out of its blocks: the lines set far to the right that open its first or
 * second block (the second after an address line, "To Mr. Daddy-Long-Legs Smith"), else a short line
 * without a stop that ends the entry under its signature. Returns its text, or null.
 */
function takeDateline(blocks) {
  for (let b = 0; b < Math.min(2, blocks.length); b++) {
    const lines = blocks[b].split("\n");
    const count = lines.findIndex((line) => !isDateLine(line));
    if (count === 0) continue;
    const rest = count < 0 ? [] : lines.slice(count);
    if (rest.length) blocks[b] = rest.join("\n");
    else blocks.splice(b, 1);
    return datelineText(count < 0 ? lines : lines.slice(0, count));
  }
  const last = blocks.at(-1);
  if (blocks.length > 1 && !last.includes("\n") && indent(last) === 0 && last.length <= 30 && !/[.!?,;:]$/.test(last)) return datelineText([blocks.pop()]);
  return null;
}

/**
 * An entry's paragraphs: its blocks without the bare signature that ends it, verse marked, each block's
 * lines joined and cleaned, and a bare signature that more of the entry follows glued to that.
 */
function paragraphsOf(blocks) {
  const kept = blocks
    .map((block, i) => {
      const lines = block.split("\n");
      const last = lines.at(-1);
      // A closing with the name under it, set further right ("Yours ever," / "Judy"), or a name alone, set far right.
      const signed = isName(last) && (lines.length > 1 ? indent(last) >= indent(lines[0]) + 8 : indent(last) >= 20);
      if (!signed) return block;
      const head = lines.slice(0, -1);
      if (i === blocks.length - 1) return head.length ? head.join("\n") : null;
      // More of the entry follows (a postscript, a line): GLUE marks the paragraph to join the next one. A
      // name under a paragraph of running text still starts a line ("…might open the letter. / Judy").
      return `${head.length && !isVerse(head) ? `${head.join("\n")}${LINE}\n${last.trimEnd()}` : block.trimEnd()}${GLUE}`;
    })
    .filter(Boolean);
  const paragraphs = markVerse(kept.join("\n\n"), isVerse)
    .split(/\n(?:[ \t]*\n)+/)
    .map((block) =>
      cleanInline(
        block
          .split("\n")
          .map((line) => line.trim())
          .join(" ")
          // "PS." and the heads of Judy's numbered news ("1st.", "2nd.") are not sentences of their own, and
          // her spaced "! ! !" (the clock striking twelve) keeps its spaces, which the cleaning would close up.
          .replace(new RegExp(`^(${LINE}?)(PS|\\d+(?:st|nd|rd|th))\\. +`), `$1$2.${GLUE} `)
          .replace(/! (?=!)/g, `!${GLUE} ${GLUE}`),
      ),
    )
    .filter((text) => /[\p{L}\p{N}!?]/u.test(text));
  // A signature runs on into what follows it, which starts a line ("Yours ever, / Judy / Answer soon.").
  for (let i = paragraphs.length - 2; i >= 0; i--) {
    if (!paragraphs[i].endsWith(GLUE)) continue;
    const next = paragraphs[i + 1];
    paragraphs.splice(i, 2, `${paragraphs[i].slice(0, -1)}${next.startsWith(LINE) ? " " : `${LINE} `}${next}`);
  }
  if (paragraphs.some((text) => text.endsWith(GLUE))) throw new Error("daddy-long-legs: a signature was left at the end of an entry");
  return paragraphs;
}

/** A day's name, a dateline of its own after a single blank line too ("Wednesday"). */
const DAY = "(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day";

/** Blocks parted by one blank line or more (two part a postscript from a sign-off). */
const blocksOf = (text) => text.split(/\n(?:[ \t]*\n)+/).filter((block) => block.trim());

/** [{ label, paragraphs }]: "Blue Wednesday", then each letter and each new day inside one. */
export function parseLetters(raw) {
  const body = stripGutenbergBoilerplate(raw);
  const opening = /^Blue Wednesday$/m.exec(body);
  const heading = /^The Letters of\n\s*\nMiss Jerusha Abbott\n\s*\nto\n\s*\nMr\. Daddy-Long-Legs Smith\n/m.exec(body);
  if (!opening || !heading) throw new Error("daddy-long-legs: the opening chapter or the letters' heading moved");
  const sections = [{ label: "Blue Wednesday", paragraphs: paragraphsOf(blocksOf(body.slice(opening.index + opening[0].length, heading.index))) }];
  const letters = body.slice(heading.index + heading[0].length).split(/\n(?:[ \t]*\n){3,}/).filter((letter) => letter.trim());
  letters.forEach((letter, n) => {
    // Inside a letter, two blank lines and a dateline start a new day, and so do one blank line and a day's name alone.
    for (const [k, entry] of letter.split(new RegExp(`\\n(?:[ \\t]*\\n){2}(?= {20,}\\S)|\\n[ \\t]*\\n(?= {20,}${DAY}[ \\t]*\\n[ \\t]*\\n)`)).entries()) {
      const blocks = blocksOf(entry);
      const dateline = takeDateline(blocks);
      if (k > 0 && !dateline) throw new Error(`daddy-long-legs: letter ${n + 1} has a day without a dateline`);
      sections.push({ label: dateline ? `Letter ${n + 1} · ${dateline}` : `Letter ${n + 1}`, paragraphs: paragraphsOf(blocks) });
    }
  });
  return sections;
}

export default {
  id: "daddy-long-legs",
  title: "Daddy-Long-Legs",
  language: "en",
  author: "Jean Webster",
  category: "fairy-tales-kids",
  yearLabel: "1912",
  description: "An orphan's letters to the unknown Trustee who sends her to college, from Blue Wednesday to her first love-letter.",
  books: [
    {
      title: "Daddy-Long-Legs",
      gutenberg: 157,
      units: (raw, helpers) => wholeUnits(parseLetters(raw), helpers, { quoteStyle: "straight" }),
    },
  ],
};
