// 押絵と旅する男 (The Traveler with the Pasted Rag Picture), 江戸川乱歩 (1894–1965): on a night train back from
// seeing the mirage at 魚津, the narrator meets an old man who carries a framed 押絵 and tells him how his brother,
// in love with the girl of a 押絵 he had spied through a telescope from the 浅草十二階, went into the picture to be
// with her. First published in 新青年, June 1929.
//
// Source: 青空文庫's 新字新仮名 text, card 56645 (https://www.aozora.gr.jp/cards/001779/card56645.html), the ZIP
// files/56645_ruby_58194.zip, pinned by its SHA-256. Its 底本 is 「江戸川乱歩全集　第5巻　押絵と旅する男」 (光文社文庫,
// 2005), from 「江戸川乱歩全集　第三巻」 (平凡社, 1932).
//
// Rights: 江戸川乱歩 died in 1965, so his works are in the public domain in Japan (since 2016), and so in Korea
// (Copyright Act Art. 3(4)); the story was published in 1929, before the US cut-off.
//
// Cleaning: parseAozora (scripts/works/ja/_aozora.mjs) leaves out the header and the colophon, and drops the ruby
// readings (keeping their base), the 傍点 notes (keeping the words they mark) and each line's indentation. The
// text has no 外字. The old man's story is one speech over twenty paragraphs, each opening without a 「, as the
// print sets it: groupProse closes the speech where a passage ends inside it and reopens it where the last
// paragraph closes it.
//
// Passages: the story is short (17,300 characters), so it is cut as the built-in tale kind cuts the English
// tales, one or two sentences a passage (TALE_CHUNKS in scripts/build-books.mjs), scaled to Japanese: a short tale
// for the corpus tests (SHORT_TALES in src/data/books.test.ts).
//
// Sections: the story has no parts, so, as for the English short tales, each passage is cited by the stage of the
// story it falls in, the passages divided into five equal runs: 冒頭, 序盤, 中盤, 終盤, 結末 (TALE_STAGES in
// scripts/lib/corpus-rules.mjs, the Japanese for the English tales' Beginning, Early, Middle, Late, Finale).

import { TALE_STAGES } from "../../lib/corpus-rules.mjs";
import { groupSceneUnits, loadAozora, parseAozora } from "./_aozora.mjs";

const CARD = "https://www.aozora.gr.jp/cards/001779/card56645.html";
const ZIP = "https://www.aozora.gr.jp/cards/001779/files/56645_ruby_58194.zip";
const SHA256 = "e56d369d068f587e82c89c6288609286f14e82708027dbdc35915eda8b4dc078";
const TITLE = "押絵と旅する男";
/** The built-in short tales' profile (TALE_CHUNKS in scripts/build-books.mjs); groupProse scales it for Japanese. */
const TALE_CHUNKS = { min: 60, target: 100, max: 150, maxSentences: 2, minKeep: 25, hardMax: 480 };
/** The stage of the story a passage falls in: the passages in five equal runs (stageOf in scripts/build-books.mjs). */
const stageOf = (i, total) => TALE_STAGES.ja[Math.floor((i * TALE_STAGES.ja.length) / total)];

function units(raw, { groupProse }) {
  const { sections } = parseAozora(raw);
  if (sections.length !== 1 || sections[0].heading !== "") throw new Error(`oshie-to-tabisuru-otoko: expected one untitled run of text, found ${sections.length} section(s)`);
  // groupProse reports a sentence longer than a card, or a fragment too short to keep that it could not join:
  // every sentence is kept, so either stops the build.
  const onDrop = (text) => {
    throw new Error(`oshie-to-tabisuru-otoko: a passage would be left out (${text.length} characters): "${text.slice(0, 40)}…"`);
  };
  const passages = groupSceneUnits(groupProse, sections[0].paragraphs, { ...TALE_CHUNKS, quoteStyle: "corner", onDrop, marks: true });
  return passages.map((unit, i) => ({ section: stageOf(i, passages.length), ...unit }));
}

export default {
  id: "oshie-to-tabisuru-otoko",
  title: TITLE,
  englishTitle: "The Traveler with the Pasted Rag Picture",
  language: "ja",
  author: "江戸川乱歩",
  category: "novels",
  yearLabel: "1929",
  description: "魚津の蜃気楼を見た帰りの汽車で押絵を抱えた老人と乗り合わせてから、押絵の娘に恋した兄の話を聞き、老人が小駅の闇に消えるまで、夢とも幻ともつかぬ一夜の話。",
  credit: { text: "青空文庫", url: CARD },
  books: [{ title: TITLE, load: (helpers) => loadAozora(helpers, ZIP, SHA256), units }],
};
