// 銀河鉄道の夜 (Night on the Galactic Railroad), 宮沢賢治 (1896–1933): on the night of the Centaurus festival,
// the lonely boy Giovanni rides the train of the Milky Way with his friend Campanella, and wakes on the hill to
// learn that Campanella has drowned. The final draft, which Kenji revised until his death; first published in the
// third volume of the 文圃堂 「宮沢賢治全集」 (1934).
//
// Source: 青空文庫's 新字新仮名 text, card 456 (https://www.aozora.gr.jp/cards/000081/card456.html), the ZIP
// files/456_ruby_145.zip, pinned by its SHA-256. Its 底本 is 「新編　銀河鉄道の夜」 (新潮文庫, 1989; 13th printing
// 1994), from 「新修宮沢賢治全集　第十二巻」 (筑摩書房, 1980).
//
// Rights: 宮沢賢治 died in 1933, so the story is in the public domain in Japan, in Korea and in the United States.
//
// Cleaning: parseAozora (scripts/works/ja/_aozora.mjs) leaves out the header and the colophon, and drops the ruby
// readings (keeping their base), the layout notes and each line's indentation. Its one uncoded 外字, a small
// hiragana ん (僕ん[small]とこ), has no Unicode character, so it is a full-size ん. Then:
// - the editors' notes in 〔…〕 on the manuscript's gaps go. Where it leaves a word blank, the gap is shown as □,
//   one for each character the note counts (〔一字分空白〕 → □, twice 〔約二字分空白〕 → □□), as the 1948 Assembly
//   records show their illegible characters (scripts/works/ko/constituent-assembly-1948.mjs); where a blank of
//   several characters breaks off Giovanni's speech to his mother (〔以下数文字分空白〕), one □, and the speech is
//   closed there (」), as the mother's answer follows. 〔以下原稿一枚？なし〕, a page missing, goes with nothing in its
//   place: a scene break follows it. The 〔…〕 of the signs Giovanni reads (〔二十分停車〕, 〔プリオシン海岸〕) are
//   the text's and stay;
// - the print leaves a blank line where part 九 moves on to another scene (four times; the others sit around the
//   headings). parseAozora reads each as a scene break (its `blankLines` option), and leaves one out where a
//   heading already starts a section.
//
// Sections: the nine numbered chapters, labelled as the print heads them ("一、午后の授業" … "九、ジョバンニの切符").
// Passages: groupProse at the usual size, scene by scene. Giovanni's question 「標本にするんですか。」 falls between
// two of the professor's speeches, each too long to share a passage with it, so groupProse would leave it out: it
// opens the passage of the answer instead (groupProse's `fragments: "next"`). Giovanni's thoughts are set in （…）
// (（ぼくは立派な機関車だ。…前の方へ来た。）とジョバンニが思いながら), which groupProse would cut like any other text:
// each stays whole where the sentence holding it fits on a card, as every one of them does (keepAsides in
// scripts/works/ja/_lines.mjs), and one a passage still cut would be closed there and reopened in the next
// (closeAsides). The units record the marks added there and by groupProse as `closes` and `opens`.

import { applyErrata, groupSceneUnits, loadAozora, parseAozora } from "./_aozora.mjs";
import { closeAsides, keepAsides, showAsides } from "./_lines.mjs";

const CARD = "https://www.aozora.gr.jp/cards/000081/card456.html";
const ZIP = "https://www.aozora.gr.jp/cards/000081/files/456_ruby_145.zip";
const SHA256 = "8bc90c0c7f97e069d02c4783ce905fa7b959cf60a74df816aeccf94079555076";
const TITLE = "銀河鉄道の夜";

/** The 外字 the text gives no code for, by its note (gaijiKey). */
const GAIJI = { 小書き平仮名ん: "ん" };

/** The chapters, in order, as the print heads them. */
const CHAPTERS = [
  "一、午后の授業",
  "二、活版所",
  "三、家",
  "四、ケンタウル祭の夜",
  "五、天気輪の柱",
  "六、銀河ステーション",
  "七、北十字とプリオシン海岸",
  "八、鳥を捕る人",
  "九、ジョバンニの切符",
];

/**
 * How many blank lines the body has between two lines of text: seventeen beside the chapter headings and the
 * four scene breaks of part 九.
 */
const BLANK_LINES = 21;

/** The editors' notes on the manuscript's gaps, by chapter: [text, replacement, how many times]. */
const EDITS = {
  "三、家": [["一昨年修学旅行で〔以下数文字分空白〕", "一昨年修学旅行で□」"]],
  "八、鳥を捕る人": [["間〔一字分空白〕させる", "間□させる"]],
  "九、ジョバンニの切符": [
    ["〔約二字分空白〕番", "□□番", 2],
    ["カムパネルラがすぐ云いました。〔以下原稿一枚？なし〕", "カムパネルラがすぐ云いました。"],
  ],
};

function units(raw, { groupProse }) {
  let blanks = 0;
  const onNote = (kind) => {
    if (kind === "blank") blanks++;
  };
  const { sections } = parseAozora(raw, { gaiji: GAIJI, blankLines: "break", onNote });
  if (blanks !== BLANK_LINES) throw new Error(`ginga-tetsudo-no-yoru: ${blanks} blank line(s) inside the text, expected ${BLANK_LINES}`);
  const labels = sections.map((section) => section.label);
  if (labels.join() !== CHAPTERS.join()) throw new Error(`ginga-tetsudo-no-yoru: expected the chapters ${CHAPTERS.join(", ")}, found ${labels.join(", ")}`);
  // groupProse reports a sentence longer than a card, or a fragment too short to keep that no neighbour has room
  // for: every sentence is kept, so either stops the build.
  const onDrop = (text) => {
    throw new Error(`ginga-tetsudo-no-yoru: a passage would be left out (${text.length} characters): "${text.slice(0, 40)}…"`);
  };
  return sections.flatMap(({ label, paragraphs }) => {
    const edited = EDITS[label] ? applyErrata(paragraphs.join("\n"), EDITS[label], `ginga-tetsudo-no-yoru ${label}`).split("\n") : paragraphs;
    if (edited.some((paragraph) => /〔[^〕]*(?:空白|原稿)[^〕]*〕/.test(paragraph))) throw new Error(`ginga-tetsudo-no-yoru: ${label} keeps an editors' note`);
    const kept = keepAsides(edited);
    const passages = groupSceneUnits(groupProse, kept, { quoteStyle: "corner", fragments: "next", onDrop }).map((unit) => ({ ...unit, text: showAsides(unit.text) }));
    return closeAsides(passages, kept, "ginga-tetsudo-no-yoru").map((unit) => ({ section: label, ...unit }));
  });
}

export default {
  id: "ginga-tetsudo-no-yoru",
  title: TITLE,
  englishTitle: "Night on the Galactic Railroad",
  language: "ja",
  author: "宮沢賢治",
  category: "fairy-tales-kids",
  yearLabel: "1934",
  description: "午后の授業で天の川の話を聞くジョバンニから、ケンタウル祭の夜にカムパネルラと銀河鉄道で旅をして、友が川に落ちたと知るまで、星空をめぐる少年たちの童話。",
  credit: { text: "青空文庫", url: CARD },
  books: [{ title: TITLE, load: (helpers) => loadAozora(helpers, ZIP, SHA256), units }],
};
