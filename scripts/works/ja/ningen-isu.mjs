// 人間椅子 (The Human Chair), 江戸川乱歩 (1894–1965): the writer 佳子 reads a manuscript sent to her by a stranger,
// the confession of an ugly chair-maker who hid inside an armchair he had made and lived there, then a second
// letter about it. First published in 苦楽, October 1925.
//
// Source: 青空文庫's 新字新仮名 text, card 56648 (https://www.aozora.gr.jp/cards/001779/card56648.html), the ZIP
// files/56648_ruby_58198.zip, pinned by its SHA-256. Its 底本 is 「江戸川乱歩全集　第1巻　屋根裏の散歩者」 (光文社文庫,
// 2004), from 「江戸川乱歩全集　第五巻」 (平凡社, 1931); the volunteers corrected what they took for misprints
// against that edition.
//
// Rights: 江戸川乱歩 died in 1965, so his works are in the public domain in Japan (since 2016), and so in Korea
// (Copyright Act Art. 3(4)); the story was published in 1925, before the US cut-off.
//
// Cleaning: parseAozora (scripts/works/ja/_aozora.mjs) leaves out the header and the colophon, and drops the ruby
// readings (keeping their base), the one correction note (the text keeps the corrected 見も知らぬ) and each line's
// indentation; its one 外字, 骶, resolves through JIS X 0213. The print leaves a blank line where the narration
// gives way to the manuscript, where it takes up again, and where the second letter begins: parseAozora reads each
// as a scene break (its `blankLines` option). The manuscript's salutation 奥様、 stands on a line of its own, and
// stays there.
//
// Passages: the story is short (14,800 characters), so it is cut as the built-in tale kind cuts the English
// tales, one or two sentences a passage (TALE_CHUNKS in scripts/build-books.mjs), scaled to Japanese: a short tale
// for the corpus tests (SHORT_TALES in src/data/books.test.ts).
//
// Sections: the story has no parts, so, as for the English short tales, each passage is cited by the stage of the
// story it falls in, the passages divided into five equal runs: 冒頭, 序盤, 中盤, 終盤, 結末 (TALE_STAGES in
// scripts/lib/corpus-rules.mjs, the Japanese for the English tales' Beginning, Early, Middle, Late, Finale).

import { TALE_STAGES } from "../../lib/corpus-rules.mjs";
import { keepBreaks, textsOf } from "../../lib/scenes.mjs";
import { groupSceneUnits, loadAozora, parseAozora } from "./_aozora.mjs";

const CARD = "https://www.aozora.gr.jp/cards/001779/card56648.html";
const ZIP = "https://www.aozora.gr.jp/cards/001779/files/56648_ruby_58198.zip";
const SHA256 = "e97aefbf18ec8e0373896850a97b3cf72b33f738aaa2a5abfb7d41f0c3f15b28";
const TITLE = "人間椅子";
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

/** How many blank lines the body has between two lines of text: the story's scene breaks. */
const SCENE_BREAKS = 3;

/** The manuscript's salutation, a paragraph of its own; the letter goes on on the next line. */
const SALUTATION = "奥様、";

function units(raw, { groupProse, renderUnits }) {
  let blanks = 0;
  const onNote = (kind) => {
    if (kind === "blank") blanks++;
  };
  const { sections } = parseAozora(raw, { blankLines: "break", onNote });
  if (blanks !== SCENE_BREAKS) throw new Error(`ningen-isu: ${blanks} blank line(s) inside the text, expected ${SCENE_BREAKS}`);
  if (sections.length !== 1 || sections[0].heading !== "") throw new Error(`ningen-isu: expected one untitled run of text, found ${sections.length} section(s)`);
  const paragraphs = [...sections[0].paragraphs];
  const at = paragraphs.indexOf(SALUTATION);
  if (at < 0 || paragraphs.lastIndexOf(SALUTATION) !== at) throw new Error(`ningen-isu: expected the salutation ${SALUTATION} once`);
  paragraphs[at + 1] = LINE + paragraphs[at + 1];
  // groupProse reports a sentence longer than a card, or a fragment too short to keep that it could not join:
  // every sentence is kept, so either stops the build.
  const onDrop = (text) => {
    throw new Error(`ningen-isu: a passage would be left out (${text.length} characters): "${text.slice(0, 40)}…"`);
  };
  const passages = groupSceneUnits(groupProse, paragraphs, { ...TALE_CHUNKS, quoteStyle: "corner", onDrop });
  return keepBreaks(passages, renderUnits(textsOf(passages), lines)).map((unit, i) => ({ section: stageOf(i, passages.length), ...unit }));
}

export default {
  id: "ningen-isu",
  title: TITLE,
  englishTitle: "The Human Chair",
  language: "ja",
  author: "江戸川乱歩",
  category: "novels",
  yearLabel: "1925",
  description: "閨秀作家佳子に届いた、椅子の中にひそんで暮らした椅子職人の告白から、それは創作で表題は「人間椅子」とつけたいと告げる二通目の手紙まで、書簡体の怪奇小説。",
  credit: { text: "青空文庫", url: CARD },
  books: [{ title: TITLE, load: (helpers) => loadAozora(helpers, ZIP, SHA256), units }],
};
