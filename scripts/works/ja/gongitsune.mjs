// ごん狐 (Gon, the Little Fox), 新美南吉 (1913–1943): the fox Gon, who steals 兵十's eels and then, to make
// amends, brings him chestnuts and mushrooms until 兵十 shoots him. First published in 赤い鳥, January 1932.
//
// Source: 青空文庫's 新字新仮名 text, card 628 (https://www.aozora.gr.jp/cards/000121/card628.html), the ZIP
// files/628_ruby_649.zip, pinned by its SHA-256. Its 底本 is 「新美南吉童話集」 (岩波文庫, 1996; second printing
// 1997): the volunteers no longer knew which book the text had first been typed from, so they made its spelling
// follow that edition's.
//
// Rights: 新美南吉 died in 1943 and the story was published in 1932, so it is in the public domain in Japan, in
// Korea and in the United States.
//
// Cleaning: parseAozora (scripts/works/ja/_aozora.mjs) leaves out the header and the colophon, and drops the ruby
// readings (keeping their base), the 傍点 notes (keeping the words they mark) and each line's indentation. The
// text has no 外字.
//
// Sections: the six numbered parts, 一 to 六 in the print, labelled "1" to "6".
// Passages: the story is short (4,800 characters), so it is cut as the built-in tale kind cuts the English
// tales, one or two sentences a passage (TALE_CHUNKS in scripts/build-books.mjs), scaled to Japanese: a short tale
// for the corpus tests (SHORT_TALES in src/data/books.test.ts) that keeps its own parts.

import { groupSceneUnits, loadAozora, parseAozora } from "./_aozora.mjs";

const CARD = "https://www.aozora.gr.jp/cards/000121/card628.html";
const ZIP = "https://www.aozora.gr.jp/cards/000121/files/628_ruby_649.zip";
const SHA256 = "2f214158ddc83a89c88400c8ca63cb0d6add8b625b3cea0599a26fdc19274189";
const TITLE = "ごん狐";

/** The built-in short tales' profile (TALE_CHUNKS in scripts/build-books.mjs); groupProse scales it for Japanese. */
const TALE_CHUNKS = { min: 60, target: 100, max: 150, maxSentences: 2, minKeep: 25, hardMax: 480 };
/** The parts, in order, as they are labelled. */
const PARTS = ["1", "2", "3", "4", "5", "6"];

function units(raw, { groupProse }) {
  const { sections } = parseAozora(raw);
  const labels = sections.map((section) => section.label);
  if (labels.join() !== PARTS.join()) throw new Error(`gongitsune: expected the parts ${PARTS.join(", ")}, found ${labels.join(", ")}`);
  // groupProse reports a sentence longer than a card, or a fragment too short to keep that it could not join:
  // every sentence is kept, so either stops the build.
  const onDrop = (text) => {
    throw new Error(`gongitsune: a passage would be left out (${text.length} characters): "${text.slice(0, 40)}…"`);
  };
  return sections.flatMap((section) =>
    groupSceneUnits(groupProse, section.paragraphs, { ...TALE_CHUNKS, quoteStyle: "corner", onDrop }).map((unit) => ({ section: section.label, ...unit })),
  );
}

export default {
  id: "gongitsune",
  title: TITLE,
  englishTitle: "Gon, the Little Fox",
  language: "ja",
  author: "新美南吉",
  category: "fairy-tales-kids",
  yearLabel: "1932",
  description: "兵十のびくからうなぎを盗んだいたずらから、つぐないの栗を届けに来たところを火縄銃で撃たれるまで、ひとりぼっちの子狐ごんの物語。",
  credit: { text: "青空文庫", url: CARD },
  books: [{ title: TITLE, load: (helpers) => loadAozora(helpers, ZIP, SHA256), units }],
};
