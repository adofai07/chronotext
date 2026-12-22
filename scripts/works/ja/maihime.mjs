// 舞姫 (The Dancing Girl), 森鷗外 (Mori Ōgai), published in 國民之友 no. 69 on 3 January 1890.
//
// Source: 青空文庫 card 58126 (https://www.aozora.gr.jp/cards/000129/card58126.html), its 新字新仮名 text
// 58126_ruby_73643.zip (https://www.aozora.gr.jp/cards/000129/files/58126_ruby_73643.zip), SHA-256
// 2b3118f2c1cae5baa52580846fefecbb71928a25410dcb50c011365142abcb5a. The 底本 is the 集英社文庫 edition (1991, 13th
// printing 2011); the volunteers left out its editor's glossary and corrected its misprints against the first
// printing. Ōgai died in 1922. The story is in the 雅文体 Ōgai wrote it in; the 新字新仮名 card modernises only the
// kanji and kana.
//
// Cleaning: scripts/works/ja/_aozora.mjs's. The header and the 底本 footer go, ruby keeps its base and drops its
// reading, and the three notes on the 底本's readings are dropped (two misprints corrected against the first printing,
// one reading of a ruby kept as printed). Of the seven 外字, six resolve through JIS X 0213
// (鏽, 騃, 殂, 坷, 蹰); the seventh, "「金＋插のつくり」でつくりの縦棒が下に突き抜けている" (read すき, in
// "沙をも蒔け、鍤をも揮え"), is 鍤 drawn with the centre stroke of 臿 running through the bottom, a glyph variant with
// no code of its own, so GAIJI maps it to 鍤 (U+9364).
//
// Passages: the story (16,000 characters) is cut as the built-in tale kind cuts the English tales, one or two sentences
// a passage (TALE_CHUNKS in scripts/build-books.mjs), scaled to Japanese: a short tale for the corpus tests
// (SHORT_TALES in src/data/books.test.ts). Two of its sentences are longer than that profile's longest passage
// (240 characters in Japanese, 244 and 259 here), so the profile's limit is raised to a card's (325), and they are
// kept whole rather than left out.
//
// Sections: the story has no parts, so, as for the English short tales, each passage is cited by the stage of the
// story it falls in, the passages divided into five equal runs: 冒頭, 序盤, 中盤, 終盤, 結末 (TALE_STAGES in
// scripts/lib/corpus-rules.mjs, the Japanese for the English tales' Beginning, Early, Middle, Late, Finale).

import { TALE_STAGES } from "../../lib/corpus-rules.mjs";
import { groupScenes, loadAozora, parseAozora } from "./_aozora.mjs";

const ZIP = "https://www.aozora.gr.jp/cards/000129/files/58126_ruby_73643.zip";
const SHA256 = "2b3118f2c1cae5baa52580846fefecbb71928a25410dcb50c011365142abcb5a";

/** The 外字 the text describes without a code, keyed by their note (gaijiKey). */
const GAIJI = { "「金＋插のつくり」でつくりの縦棒が下に突き抜けている": "鍤" };
/**
 * The built-in short tales' profile (TALE_CHUNKS in scripts/build-books.mjs), which groupProse scales for Japanese,
 * with its longest passage raised to a card's (groupProse's own hardMax) so that the story's two longest sentences
 * are kept.
 */
const TALE_CHUNKS = { min: 60, target: 100, max: 150, maxSentences: 2, minKeep: 25, hardMax: 650 };
/** The stage of the story a passage falls in: the passages in five equal runs (stageOf in scripts/build-books.mjs). */
const stageOf = (i, total) => TALE_STAGES.ja[Math.floor((i * TALE_STAGES.ja.length) / total)];

/** The story's passages; `report.dropped` lists what groupProse leaves out. */
export function buildUnits(text, { groupProse }, report = { dropped: [] }) {
  const { sections } = parseAozora(text, { gaiji: GAIJI });
  if (sections.length !== 1 || sections[0].level !== 0) throw new Error(`maihime: expected one section without a heading, found ${sections.length}`);
  const passages = groupScenes(groupProse, sections[0].paragraphs, { ...TALE_CHUNKS, onDrop: (dropped) => report.dropped.push(dropped) });
  return passages.map((passage, i) => ({ section: stageOf(i, passages.length), text: passage }));
}

export default {
  id: "maihime",
  title: "舞姫",
  englishTitle: "The Dancing Girl",
  language: "ja",
  author: "森鷗外",
  category: "novels",
  yearLabel: "1890",
  description: "官命でベルリンに渡った若き日から、踊り子エリスとの恋を経て、相沢謙吉の計らいで狂った彼女を残して帰国の途につくまで、セイゴンの港で綴られた太田豊太郎の手記。",
  credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000129/card58126.html" },
  books: [
    {
      title: "舞姫",
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (text, helpers) => {
        const report = { dropped: [] };
        const units = buildUnits(text, helpers, report);
        console.log(`maihime: ${units.length} passages; ${report.dropped.length} left out by groupProse`);
        return units;
      },
    },
  ],
};
