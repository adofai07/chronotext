// 檸檬 (Lemon), 梶井基次郎: first published in the first number of 青空, January 1925.
//
// Source: 青空文庫 card 424 (https://www.aozora.gr.jp/cards/000074/card424.html), its 新字新仮名 text
// 424_ruby_19825.zip (SHA-256 c1bf570b1852ad970329c35a671cc5dfeca623ac721d81518a0bb98701fdcf1d), read with
// scripts/works/ja/_aozora.mjs. 底本: 檸檬・ある心の風景 他二十編 (旺文社文庫, 旺文社, 1972; 4th printing, 1974). The
// 底本's editors' side notes are not in the file.
//
// Rights: 梶井 died in 1932 and the story was published in 1925, so it is in the public domain in Japan and in the
// United States.
//
// Cleaning: parseAozora keeps the base of each ruby and drops its reading, resolves the one 外字, 𤄃 (in 𤄃歩, a
// form of 闊歩, U+24103), through JIS X 0213 and drops the emphasis notes, whose words stay. Nothing else is
// changed: the text has no closing date line.
//
// Passages: at the usual size the story would come to only 45 passages, so it is grouped as the built-in short tales
// are (TALE_CHUNKS in scripts/build-books.mjs: one or two sentences a passage, which groupProse scales for Japanese to
// about 30–75 characters), a short tale for the corpus tests (SHORT_TALES in src/data/books.test.ts).
//
// Sections: the story has no parts, so, as for the English short tales, each passage is cited by the stage of the
// story it falls in, the passages divided into five equal runs: 冒頭, 序盤, 中盤, 終盤, 結末 (TALE_STAGES in
// scripts/lib/corpus-rules.mjs, the Japanese for the English tales' Beginning, Early, Middle, Late, Finale).

import { TALE_STAGES } from "../../lib/corpus-rules.mjs";
import { loadAozora, parseAozora } from "./_aozora.mjs";

const CARD = "https://www.aozora.gr.jp/cards/000074/card424.html";
const ZIP = "https://www.aozora.gr.jp/cards/000074/files/424_ruby_19825.zip";
const SHA256 = "c1bf570b1852ad970329c35a671cc5dfeca623ac721d81518a0bb98701fdcf1d";
const TITLE = "檸檬";
/** The built-in short tales' profile (TALE_CHUNKS in scripts/build-books.mjs); groupProse scales it for Japanese. */
const TALE_CHUNKS = { min: 60, target: 100, max: 150, maxSentences: 2, minKeep: 25, hardMax: 480 };
/** The stage of the story a passage falls in: the passages in five equal runs (stageOf in scripts/build-books.mjs). */
const stageOf = (i, total) => TALE_STAGES.ja[Math.floor((i * TALE_STAGES.ja.length) / total)];

/** The story's paragraphs (throws when the text is not laid out as checked). */
export function paragraphs(raw) {
  const { sections } = parseAozora(raw);
  if (sections.length !== 1 || sections[0].level !== 0) throw new Error(`remon: expected one section with no heading, found ${sections.length}`);
  return sections[0].paragraphs;
}

export default {
  id: "remon",
  title: TITLE,
  englishTitle: "Lemon",
  language: "ja",
  author: "梶井基次郎",
  category: "novels",
  yearLabel: "1925",
  description: "不吉な塊に心を圧えつけられて京都の街を浮浪する「私」から、丸善の画本を積んだ城の頂きに檸檬を据えて外へ出るまで、寺町の果物屋で買った一顆の檸檬の話。",
  credit: { text: "青空文庫", url: CARD },
  books: [
    {
      title: TITLE,
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (raw, { groupProse }) => {
        const dropped = [];
        const passages = groupProse(paragraphs(raw), { ...TALE_CHUNKS, onDrop: (text) => dropped.push(text) });
        // Every sentence is kept: one too long for a card, or a fragment that fits nowhere, stops the build.
        if (dropped.length) throw new Error(`remon: ${dropped.length} passage(s) left out, e.g. ${dropped[0].slice(0, 40)}`);
        return passages.map((text, i) => ({ section: stageOf(i, passages.length), text }));
      },
    },
  ],
};
