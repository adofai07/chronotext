// 風の又三郎 (Matasaburo the Wind Imp), 宮沢賢治 (1896–1933): the red-haired boy 高田三郎 joins the one-room school
// by the mountain stream on the first of September, and the children, who take him for the wind spirit 又三郎,
// spend the days with him until, one stormy morning, he is gone. First published after the author's death, in the
// third volume of the 文圃堂 「宮沢賢治全集」 (1934).
//
// Source: 青空文庫's 新字新仮名 text, card 462 (https://www.aozora.gr.jp/cards/000081/card462.html), the ZIP
// files/462_ruby_716.zip, pinned by its SHA-256. Its 底本 is 岩波文庫 『童話集　風の又三郎』 (1951; 24th printing,
// reset, 1967), which does not head the days with dates as later editions do.
//
// Rights: 宮沢賢治 died in 1933, so the story is in the public domain in Japan, in Korea and in the United States.
//
// Cleaning: parseAozora (scripts/works/ja/_aozora.mjs) leaves out the header and the colophon, drops the ruby
// readings (keeping their base), the 傍点 notes (keeping the words they mark) and each line's indentation, and
// keeps the sums the teacher writes on the blackboard, which the print draws as figures (25－12＝, 17×4＝). The
// text has no 外字. Then:
// - the print leaves a blank line where a new day begins (six times), and after the wind song, which opens the
//   story and comes back in 一郎's dream. parseAozora reads each as a scene break (its `blankLines` option); the
//   ＊ lines that set off 嘉助's dream on the moor are scene breaks too. A song stays with the narration it leads
//   into: the gap after it is a line break, not a scene break;
// - the song's lines (どっどど　どどうど…) and the children's chants (「あんまり川を濁すなよ、／いつでも先生言うでな
//   いか。」, 「雨はざっこざっこ雨三郎、／風はどっこどっこ又三郎。」), which the print sets line by line, keep their
//   lines: parseAozora gives each line as a paragraph, and they become one paragraph of lines;
// - the editors' notes on the manuscript's gaps go, and the gap is shown as □, one for each character the note
//   counts, as the 1948 Assembly records show their illegible characters
//   (scripts/works/ko/constituent-assembly-1948.mjs): （二字空白）, three times where the page and lesson numbers
//   are left blank, becomes □□ (読本の□□ページの□□課), and （不詳）, a word the editors could not read, one □
//   (馬にやる□を煮る).
//
// Sections: the 底本 heads no days, but sets each new day apart with a blank line, so the story's seven days are its
// parts, numbered 1 to 7 as the corpus numbers parts the print leaves unnumbered (春琴抄's ○, 夫婦善哉's blank
// lines). Only the first day is dated in the text (さわやかな九月一日の朝でした); the dates the later editions
// head their days with are not in this one, and are not supplied.
// Passages: groupProse at the usual size, scene by scene.

import { keepBreaks, textsOf } from "../../lib/scenes.mjs";
import { BREAK, applyErrata, groupSceneUnits, loadAozora, parseAozora, splitScenes } from "./_aozora.mjs";

const CARD = "https://www.aozora.gr.jp/cards/000081/card462.html";
const ZIP = "https://www.aozora.gr.jp/cards/000081/files/462_ruby_716.zip";
const SHA256 = "c7564ce0a0358483b8d5bef89b82aff9e9455d98eb1c48915b5bdf2496130712";
const TITLE = "風の又三郎";

/**
 * U+2063 INVISIBLE SEPARATOR before a line that starts a new line on the card (as LINE in
 * scripts/works/en/_gutenberg-prose.mjs): it is not whitespace, so grouping keeps it in place, and `lines` turns it
 * into a line break once the passages are cut. At the start of a passage it goes, kept as the passage's
 * joinBefore (renderUnits), so that a later merge starts the line again.
 */
const LINE = String.fromCharCode(0x2063);
const lines = (text) => text.replace(new RegExp(`^${LINE}`), "").replaceAll(LINE, "\n");

/** How many blank lines the body has between two lines of text: six before a new day, two after a song. */
const BLANK_LINES = 8;
/** The days, set apart by the blank lines before them. */
const DAYS = 7;

/** The wind song, line by line: four lines at the start, and in 一郎's dream with its first line once more. */
const WIND = "どっどど　どどうど　どどうど　どどう";
const SONGS = [
  [WIND, "青いくるみも吹きとばせ", "すっぱいかりんも吹きとばせ", WIND, WIND],
  [WIND, "青いくるみも吹きとばせ", "すっぱいかりんも吹きとばせ", WIND],
];
/** The scene break the print sets as a line of its own. */
const STAR = "＊";
const STARS = 2;
/** How many chants run over several lines (one inside 一郎's call to the others). */
const CHANTS = 7;

/** The editors' notes on the manuscript's gaps: [text, replacement, how many times]. */
const EDITS = [
  ["（二字空白）", "□□", 3],
  ["馬にやる（不詳）を煮る", "馬にやる□を煮る"],
];

/**
 * The story's paragraphs, ready to group: each song as one paragraph of lines, on a line of its own, that the
 * narration after it follows on a new line (the break of the blank line after it dropped), and each chant as one
 * paragraph of lines. The breaks left are the blank lines before a new day; the ＊ lines stay as they are, for
 * `days` to turn into scene breaks within their day. Throws unless each is where and as often as it was checked.
 */
function prepare(paragraphs) {
  const out = applyErrata(paragraphs.join("\n"), EDITS, "kaze-no-matasaburo").split("\n");
  if (out.filter((p) => p === STAR).length !== STARS) throw new Error(`kaze-no-matasaburo: expected ${STARS} ${STAR} lines`);
  for (const song of SONGS) {
    const at = out.findIndex((_, i) => song.every((line, k) => out[i + k] === line));
    if (at < 0) throw new Error(`kaze-no-matasaburo: a ${song.length}-line song is missing`);
    const after = at + song.length;
    if (out[after] !== BREAK || out[after + 1] === undefined) throw new Error("kaze-no-matasaburo: a song is no longer followed by a blank line and the narration");
    out.splice(at, song.length + 2, LINE + song.join(LINE), LINE + out[after + 1]);
  }
  if (out.includes(WIND)) throw new Error("kaze-no-matasaburo: a line of the wind song is left over");
  // A chant: a paragraph that leaves a 「 open, and the lines after it up to the one that closes it.
  const opened = (text) => (text.match(/「/g) ?? []).length - (text.match(/」/g) ?? []).length;
  const joined = [];
  let chants = 0;
  for (let i = 0; i < out.length; i++) {
    let paragraph = out[i];
    if (opened(paragraph) > 0) {
      chants++;
      while (opened(paragraph) > 0) {
        if (++i >= out.length || out[i] === BREAK || out[i] === STAR) throw new Error(`kaze-no-matasaburo: a quotation is never closed: ${paragraph.slice(0, 40)}`);
        paragraph += LINE + out[i];
      }
    }
    joined.push(paragraph);
  }
  if (chants !== CHANTS) throw new Error(`kaze-no-matasaburo: ${chants} quotation(s) over several lines, expected ${CHANTS}`);
  return joined;
}

/** The prepared paragraphs day by day, with the ＊ lines as scene breaks (throws unless there are DAYS of them). */
function days(paragraphs) {
  const out = splitScenes(paragraphs).map((day) => day.map((p) => (p === STAR ? BREAK : p)));
  if (out.length !== DAYS) throw new Error(`kaze-no-matasaburo: ${out.length} day(s), expected ${DAYS}`);
  return out;
}

function units(raw, { groupProse, renderUnits }) {
  let blanks = 0;
  const onNote = (kind) => {
    if (kind === "blank") blanks++;
  };
  const { sections } = parseAozora(raw, { blankLines: "break", onNote });
  if (blanks !== BLANK_LINES) throw new Error(`kaze-no-matasaburo: ${blanks} blank line(s) inside the text, expected ${BLANK_LINES}`);
  if (sections.length !== 1 || sections[0].heading !== "") throw new Error(`kaze-no-matasaburo: expected one untitled run of text, found ${sections.length} section(s)`);
  // groupProse reports a sentence longer than a card, or a fragment too short to keep that it could not join:
  // every sentence is kept, so either stops the build.
  const onDrop = (text) => {
    throw new Error(`kaze-no-matasaburo: a passage would be left out (${text.length} characters): "${text.slice(0, 40)}…"`);
  };
  // Each day is grouped on its own, and the passages of all of them are rendered as one run of text, so a passage
  // that opens a day keeps the line break it starts with as its joinBefore.
  const grouped = days(prepare(sections[0].paragraphs)).flatMap((day, d) =>
    groupSceneUnits(groupProse, day, { quoteStyle: "corner", onDrop }).map((unit) => ({ day: String(d + 1), ...unit })),
  );
  return keepBreaks(grouped, renderUnits(textsOf(grouped), lines)).map((unit, i) => ({ section: grouped[i].day, ...unit }));
}

export default {
  id: "kaze-no-matasaburo",
  title: TITLE,
  englishTitle: "Matasaburo the Wind Imp",
  language: "ja",
  author: "宮沢賢治",
  category: "fairy-tales-kids",
  yearLabel: "1934",
  description: "谷川の岸の小さな学校に赤い髪の転校生がやって来た九月一日から、嵐の朝にもうほかへ行ったと知らされるまで、子どもたちが風の又三郎と呼んだ高田三郎との日々。",
  credit: { text: "青空文庫", url: CARD },
  books: [{ title: TITLE, load: (helpers) => loadAozora(helpers, ZIP, SHA256), units }],
};
