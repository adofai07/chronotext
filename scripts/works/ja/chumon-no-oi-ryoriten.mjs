// 注文の多い料理店 (The Restaurant of Many Orders), 宮沢賢治 (1896–1933): two young gentlemen out hunting, lost in
// the mountains, walk into the restaurant 山猫軒 and obey the orders written on its doors until they see who is
// to be eaten. First published as the title story of the collection 「イーハトヴ童話　注文の多い料理店」
// (杜陵出版部・東京光原社, 1 December 1924).
//
// Source: 青空文庫's 新字新仮名 text, card 43754 (https://www.aozora.gr.jp/cards/000081/card43754.html), the ZIP
// files/43754_ruby_17594.zip, pinned by its SHA-256. Its 底本 is 「注文の多い料理店」 (新潮文庫, 1990; 17th
// printing 1997).
//
// Rights: 宮沢賢治 died in 1933 and the story was published in 1924, so it is in the public domain in Japan, in
// Korea and in the United States.
//
// Cleaning: parseAozora (scripts/works/ja/_aozora.mjs) leaves out the header and the colophon, and drops the ruby
// readings (keeping their base), the layout notes and each line's indentation. The text has no 外字. Two kinds of
// text are set apart in the print, and parseAozora would make each of their lines a paragraph:
// - the thirteen notices on the doors, each a ３字下げ block holding one quotation, which the print breaks into
//   lines, mid-phrase too (「お客さまがた、…それからはきもの」 / 「の泥を落してください。」). Each notice's lines are
//   joined into one paragraph before parsing, as the notice reads;
// - the signboard at the door (RESTAURANT / 西洋料理店 / WILDCAT HOUSE / 山猫軒), a boxed block of four lines that the
//   sentence around it introduces and closes (そして玄関には … という札がでていました。). The sentence becomes one
//   paragraph, with the signboard's lines kept as lines.
//
// Passages: the story is short (5,400 characters), so it is cut as the built-in tale kind cuts the English tales,
// one or two sentences a passage (TALE_CHUNKS in scripts/build-books.mjs), scaled to Japanese: a short tale for the
// corpus tests (SHORT_TALES in src/data/books.test.ts).
//
// Sections: the story has no parts, so, as for the English short tales, each passage is cited by the stage of the
// story it falls in, the passages divided into five equal runs: 冒頭, 序盤, 中盤, 終盤, 結末 (TALE_STAGES in
// scripts/lib/corpus-rules.mjs, the Japanese for the English tales' Beginning, Early, Middle, Late, Finale).

import { TALE_STAGES } from "../../lib/corpus-rules.mjs";
import { keepBreaks, textsOf } from "../../lib/scenes.mjs";
import { groupSceneUnits, loadAozora, parseAozora } from "./_aozora.mjs";

const CARD = "https://www.aozora.gr.jp/cards/000081/card43754.html";
const ZIP = "https://www.aozora.gr.jp/cards/000081/files/43754_ruby_17594.zip";
const SHA256 = "b129a08c52941ca4916854100e58829218abb1243a99d23be90a71790fc3117a";
const TITLE = "注文の多い料理店";

/** The built-in short tales' profile (TALE_CHUNKS in scripts/build-books.mjs); groupProse scales it for Japanese. */
const TALE_CHUNKS = { min: 60, target: 100, max: 150, maxSentences: 2, minKeep: 25, hardMax: 480 };
/** The stage of the story a passage falls in: the passages in five equal runs (stageOf in scripts/build-books.mjs). */
const stageOf = (i, total) => TALE_STAGES.ja[Math.floor((i * TALE_STAGES.ja.length) / total)];

/**
 * U+2063 INVISIBLE SEPARATOR before a line that starts a new line on the card (as LINE in
 * scripts/works/en/_gutenberg-prose.mjs): it is not whitespace, so grouping keeps it in place, and `lines` turns it
 * into a line break once the passages are cut. At the start of a passage it goes, kept as the passage's
 * joinBefore (renderUnits), so that a later merge starts the line again.
 */
const LINE = String.fromCharCode(0x2063);
const lines = (text) => text.replace(new RegExp(`^${LINE}`), "").replaceAll(LINE, "\n");

/** A notice: a ３字下げ block of one or more lines, its later lines indented under the opening 「. */
const NOTICE = /^［＃ここから３字下げ］\n((?:(?!［＃).*\n)+?)［＃ここで字下げ終わり］$/gm;
/** How many notices the text has, and how many of them the print breaks into several lines. */
const NOTICES = 13;
const BROKEN_NOTICES = 5;

/** The text with each notice's lines joined into one line, the block's notes dropped with them. */
function joinNotices(text) {
  let notices = 0;
  let broken = 0;
  const joined = text.replace(NOTICE, (_, block) => {
    const noticeLines = block.split("\n").filter((line) => line !== "");
    notices++;
    if (noticeLines.length > 1) broken++;
    return noticeLines.map((line, i) => (i === 0 ? line : line.replace(/^\u3000/, ""))).join("");
  });
  if (notices !== NOTICES || broken !== BROKEN_NOTICES) {
    throw new Error(`chumon-no-oi-ryoriten: found ${notices} notice(s), ${broken} on several lines; expected ${NOTICES} and ${BROKEN_NOTICES}`);
  }
  return joined;
}

/** The sentence that holds the signboard, paragraph by paragraph as parseAozora gives it. */
const SIGNBOARD = ["そして玄関には", "RESTAURANT", "西洋料理店", "WILDCAT HOUSE", "山猫軒", "という札がでていました。"];

/** The paragraphs with the signboard's sentence as one paragraph, its lines kept (throws unless it is there once). */
function setSignboard(paragraphs) {
  const starts = paragraphs.flatMap((_, i) => (SIGNBOARD.every((line, k) => paragraphs[i + k] === line) ? [i] : []));
  if (starts.length !== 1) throw new Error(`chumon-no-oi-ryoriten: the signboard found ${starts.length} time(s), expected once`);
  const [at] = starts;
  return [...paragraphs.slice(0, at), SIGNBOARD.join(LINE), ...paragraphs.slice(at + SIGNBOARD.length)];
}

function units(raw, { groupProse, renderUnits }) {
  const { sections } = parseAozora(joinNotices(raw));
  if (sections.length !== 1 || sections[0].heading !== "") throw new Error(`chumon-no-oi-ryoriten: expected one untitled run of text, found ${sections.length} section(s)`);
  // groupProse reports a sentence longer than a card, or a fragment too short to keep that it could not join:
  // every sentence is kept, so either stops the build.
  const onDrop = (text) => {
    throw new Error(`chumon-no-oi-ryoriten: a passage would be left out (${text.length} characters): "${text.slice(0, 40)}…"`);
  };
  const passages = groupSceneUnits(groupProse, setSignboard(sections[0].paragraphs), { ...TALE_CHUNKS, quoteStyle: "corner", onDrop });
  return keepBreaks(passages, renderUnits(textsOf(passages), lines)).map((unit, i) => ({ section: stageOf(i, passages.length), ...unit }));
}

export default {
  id: "chumon-no-oi-ryoriten",
  title: TITLE,
  englishTitle: "The Restaurant of Many Orders",
  language: "ja",
  author: "宮沢賢治",
  category: "fairy-tales-kids",
  yearLabel: "1924",
  description: "道に迷った二人の紳士が西洋料理店「山猫軒」に入ってから、食べられるのは自分たちだと気づき、紙くずのような顔のまま東京へ帰るまで、山猫にだまされる紳士たちの童話。",
  credit: { text: "青空文庫", url: CARD },
  books: [{ title: TITLE, load: (helpers) => loadAozora(helpers, ZIP, SHA256), units }],
};
