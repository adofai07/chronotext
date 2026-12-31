// 羅生門 (Rashomon), 芥川竜之介: first published in 帝国文学, November 1915.
//
// Source: 青空文庫 card 127 (https://www.aozora.gr.jp/cards/000879/card127.html), its 新字新仮名 text
// 127_ruby_150.zip (SHA-256 e63d8fe54826547fe4a66a66fc39ea0d822895c015b8f300bfe285c86c637400), read with
// scripts/works/ja/_aozora.mjs. 底本: 芥川龍之介全集1 (ちくま文庫, 筑摩書房, 1986; 14th printing, 1997), from the
// 筑摩全集類聚 edition of 1971. The 底本's editor's footnotes are not in the file.
//
// Rights: 芥川 died in 1927 and the story was published in 1915, so it is in the public domain in Japan and in
// the United States.
//
// Cleaning: parseAozora keeps the base of each ruby and drops its reading, resolves the three 外字 (扭, 眶)
// through JIS X 0213 and drops the one layout note. The closing line （大正四年九月）, set at the foot of the
// page, dates the writing and is not the story's text, so it is left out. Nothing else is changed: the one
// Latin word, the narrator's "Sentimentalisme", stays as printed.
//
// Passages: at the usual size the story would come to only 50 passages, so it is grouped as the built-in short tales
// are (TALE_CHUNKS in scripts/build-books.mjs: one or two sentences a passage, which groupProse scales for Japanese to
// about 30–75 characters), a short tale for the corpus tests (SHORT_TALES in src/data/books.test.ts).
//
// Sections: the story has no parts, so, as for the English short tales, each passage is cited by the stage of the
// story it falls in, the passages divided into five equal runs: 冒頭, 序盤, 中盤, 終盤, 結末 (TALE_STAGES in
// scripts/lib/corpus-rules.mjs, the Japanese for the English tales' Beginning, Early, Middle, Late, Finale).

import { TALE_STAGES } from "../../lib/corpus-rules.mjs";
import { loadAozora, parseAozora } from "./_aozora.mjs";

const CARD = "https://www.aozora.gr.jp/cards/000879/card127.html";
const ZIP = "https://www.aozora.gr.jp/cards/000879/files/127_ruby_150.zip";
const SHA256 = "e63d8fe54826547fe4a66a66fc39ea0d822895c015b8f300bfe285c86c637400";
const TITLE = "羅生門";
/** The date of writing, the text's last line. */
const DATE_LINE = "（大正四年九月）";
/** The built-in short tales' profile (TALE_CHUNKS in scripts/build-books.mjs); groupProse scales it for Japanese. */
const TALE_CHUNKS = { min: 60, target: 100, max: 150, maxSentences: 2, minKeep: 25, hardMax: 480 };
/** The stage of the story a passage falls in: the passages in five equal runs (stageOf in scripts/build-books.mjs). */
const stageOf = (i, total) => TALE_STAGES.ja[Math.floor((i * TALE_STAGES.ja.length) / total)];

/** The story's paragraphs, without the closing date line (throws when the text is not laid out as checked). */
export function paragraphs(raw) {
  const { sections } = parseAozora(raw);
  if (sections.length !== 1 || sections[0].level !== 0) throw new Error(`rashomon: expected one section with no heading, found ${sections.length}`);
  const text = sections[0].paragraphs;
  if (text.at(-1) !== DATE_LINE) throw new Error(`rashomon: the text no longer ends with ${DATE_LINE}`);
  return text.slice(0, -1);
}

export default {
  id: "rashomon",
  title: TITLE,
  englishTitle: "Rashomon",
  language: "ja",
  author: "芥川竜之介",
  category: "novels",
  yearLabel: "1915",
  description: "羅生門の下で雨やみを待つ下人から、死人の髪を抜く老婆の着物を剥ぎ取って夜の底へ駆け下りるまで、荒れ果てた平安の都の一夜。",
  credit: { text: "青空文庫", url: CARD },
  books: [
    {
      title: TITLE,
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (raw, { groupProse }) => {
        const dropped = [];
        // With the quotation marks groupProse added at each passage's edges, for a later merge.
        const passages = groupProse(paragraphs(raw), { ...TALE_CHUNKS, onDrop: (text) => dropped.push(text), marks: true });
        // Every sentence is kept: one too long for a card, or a fragment that fits nowhere, stops the build.
        if (dropped.length) throw new Error(`rashomon: ${dropped.length} passage(s) left out, e.g. ${dropped[0].slice(0, 40)}`);
        return passages.map((unit, i) => ({ section: stageOf(i, passages.length), ...unit }));
      },
    },
  ],
};
