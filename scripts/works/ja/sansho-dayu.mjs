// 山椒大夫 (Sansho the Steward), 森鷗外 (Mori Ōgai), published in 中央公論 in January 1915.
//
// Source: 青空文庫 card 689 (https://www.aozora.gr.jp/cards/000129/card689.html), its 新字新仮名 text
// 689_ruby_23256.zip (https://www.aozora.gr.jp/cards/000129/files/689_ruby_23256.zip), SHA-256
// ae27a9ddebdc7fa2f9c05de9c9a6dc6b3b58f9ec8aac6ceb9bab1b993482fc35. The 底本 is 中央公論社's 日本の文学 3 森鴎外（二）
// (1972). Ōgai died in 1922.
//
// Cleaning: scripts/works/ja/_aozora.mjs's. The header and the 底本 footer go, ruby keeps its base and drops its
// reading, the 23 外字 resolve through JIS X 0213 (粔, 籹, 㰏, 艣, 笭, 紱 …), and the layout notes are dropped. The date
// set flush right under the last line, "大正四年一月", dates the story's writing; it is not the story's text and is
// left out, as the Korean works leave out the dates closing their stories.
//
// Scenes: thirteen rules of dashes, each a paragraph of its own, divide the story (the family on the road, the night
// by the 応化橋, the boats at 直江の浦, the children at 山椒大夫's …); each becomes a scene break, so no passage runs
// across one.
//
// Passages: the story (22,000 characters) is cut as the built-in tale kind cuts the English tales, one or two
// sentences a passage (TALE_CHUNKS in scripts/build-books.mjs), scaled to Japanese: a short tale for the corpus tests
// (SHORT_TALES in src/data/books.test.ts), long enough for the rules of a full text too, as The Little Mermaid is.
//
// Sections: the story has no numbered parts, so, as for the English short tales, each passage is cited by the stage
// of the story it falls in, the passages divided into five equal runs: 冒頭, 序盤, 中盤, 終盤, 結末 (TALE_STAGES in
// scripts/lib/corpus-rules.mjs, the Japanese for the English tales' Beginning, Early, Middle, Late, Finale).
//
// The song the blind mother sings on 佐渡 at the end ("安寿恋しや、ほうやれほ。" …) is set apart in the print, indented,
// four lines. Each of its lines keeps its own line on screen, and a line break sets it off from the narration on
// either side: before parsing, each line of the indented range starts with LINE (markSong), and the paragraph after it
// too; groupProse takes LINE for a letter, and rendering turns it into a line break, leaving it out at either end of a
// passage, where it is kept as the passage's joinBefore (renderUnits) so that a later merge starts the line again.
// Its four lines hold three sentences, more than a short tale's passage takes, so a passage that groupProse opens on
// one of its later lines joins the passage before it (keepSongWhole), and the song stays whole on one card.

import { TALE_STAGES } from "../../lib/corpus-rules.mjs";
import { byScene } from "../../lib/scenes.mjs";
import { BREAK, loadAozora, parseAozora, splitScenes } from "./_aozora.mjs";

const ZIP = "https://www.aozora.gr.jp/cards/000129/files/689_ruby_23256.zip";
const SHA256 = "ae27a9ddebdc7fa2f9c05de9c9a6dc6b3b58f9ec8aac6ceb9bab1b993482fc35";

/** A rule of dashes on a line of its own: a scene break. */
const RULE = /^―{4,}$/;
const RULES = 13;
/** The built-in short tales' profile (TALE_CHUNKS in scripts/build-books.mjs); groupProse scales it for Japanese. */
const TALE_CHUNKS = { min: 60, target: 100, max: 150, maxSentences: 2, minKeep: 25, hardMax: 480 };
/** The stage of the story a passage falls in: the passages in five equal runs (stageOf in scripts/build-books.mjs). */
const stageOf = (i, total) => TALE_STAGES.ja[Math.floor((i * TALE_STAGES.ja.length) / total)];
/** The date under the last line. */
const CLOSING_DATE = "大正四年一月";

/** The start of a line of the song (U+E000, private use): a letter while grouping, a line break once rendered. */
const LINE = "\uE000";
/** A passage as the card shows it: LINE as a line break, none at either end. */
export const render = (text) => text.replace(new RegExp(`^${LINE}+|${LINE}+$`, "g"), "").replaceAll(LINE, "\n");
/** The song's lines after its first, on which no passage may open. */
const SONG_LATER_LINES = ["厨子王恋しや、ほうやれほ。", "鳥も生あるものなれば、", "疾う疾う逃げよ、逐わずとも。"];

/** The grouped passages of a scene, each that opens inside the song joined to the passage before it (see above). */
export function keepSongWhole(passages) {
  const out = [];
  for (const passage of passages) {
    // Passages are texts, or units with the marks grouping added at their edges (a joined one keeps the first one's
    // opening marks and the second one's closing marks).
    const [text, previous] = [typeof passage === "string" ? passage : passage.text, out.at(-1)];
    if (out.length === 0 || !SONG_LATER_LINES.some((line) => text.startsWith(`${LINE}${line}`))) out.push(passage);
    else if (typeof previous === "string") out[out.length - 1] += text;
    else out[out.length - 1] = { text: previous.text + text, ...(previous.opens ? { opens: previous.opens } : {}), ...(passage.closes ? { closes: passage.closes } : {}) };
  }
  return out;
}

const RANGE_OPEN = "［＃ここから２字下げ］";
const RANGE_CLOSE = "［＃ここで字下げ終わり］";

/** Marks each line of the indented range (the song) with LINE, before parsing. */
export function markSong(text) {
  let inRange = false;
  let ranges = 0;
  const marked = text.split("\n").map((line) => {
    if (line === RANGE_OPEN || line === RANGE_CLOSE) {
      if (inRange === (line === RANGE_OPEN)) throw new Error(`sansho-dayu: ${line} out of place`);
      inRange = line === RANGE_OPEN;
      ranges += Number(inRange);
      return line;
    }
    return inRange && line.trim() !== "" ? `${LINE}${line.replace(/^\u3000+/, "")}` : line;
  });
  if (ranges !== 1) throw new Error(`sansho-dayu: ${ranges} indented ranges, expected the song's 1`);
  return marked.join("\n");
}

/** The story's passages; `report.dropped` lists what groupProse leaves out. */
export function buildUnits(text, { groupProse, renderUnits, detectQuoteStyle }, report = { dropped: [] }) {
  const { sections } = parseAozora(markSong(text));
  if (sections.length !== 1 || sections[0].level !== 0) throw new Error(`sansho-dayu: expected one section without a heading, found ${sections.length}`);
  const source = sections[0].paragraphs;
  if (source.at(-1) !== CLOSING_DATE) throw new Error(`sansho-dayu: the story does not close with ${CLOSING_DATE}`);
  let inSong = false;
  const paragraphs = source.slice(0, -1).map((paragraph) => {
    if (RULE.test(paragraph)) return BREAK;
    // The paragraph after the song starts a line of its own too.
    const afterSong = inSong && !paragraph.startsWith(LINE);
    inSong = paragraph.startsWith(LINE);
    return afterSong ? `${LINE}${paragraph}` : paragraph;
  });
  const rules = paragraphs.filter((paragraph) => paragraph === BREAK).length;
  if (rules !== RULES) throw new Error(`sansho-dayu: ${rules} scene breaks, expected ${RULES}`);
  const quoteStyle = detectQuoteStyle(source.join(""));
  // Scene by scene; the first passage of each scene after the first opens after a hard break (byScene).
  const units = byScene(splitScenes(paragraphs), (scene) =>
    renderUnits(keepSongWhole(groupProse(scene, { ...TALE_CHUNKS, quoteStyle, onDrop: (dropped) => report.dropped.push(dropped), marks: true })), render),
  ).map((unit, i, all) => ({ section: stageOf(i, all.length), ...unit }));
  for (const unit of units) if (unit.text.includes(LINE)) throw new Error(`sansho-dayu: a line mark left in "${unit.text.slice(0, 60)}"`);
  return units;
}

export default {
  id: "sansho-dayu",
  title: "山椒大夫",
  englishTitle: "Sansho the Steward",
  language: "ja",
  author: "森鷗外",
  category: "novels",
  yearLabel: "1915",
  description: "越後を旅する母子が人買いにかどわかされ、安寿と厨子王が山椒大夫に売られる日から、国守となった厨子王が佐渡で盲いた母に巡り会うまで、説経節に拠った短編。",
  credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000129/card689.html" },
  books: [
    {
      title: "山椒大夫",
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (text, helpers) => {
        const report = { dropped: [] };
        const units = buildUnits(text, helpers, report);
        console.log(`sansho-dayu: ${units.length} passages; ${report.dropped.length} left out by groupProse`);
        return units;
      },
    },
  ],
};
