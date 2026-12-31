// 高瀬舟 (The Boat on the River Takase), 森鷗外 (Mori Ōgai), published in 中央公論 on 1 January 1916.
//
// Source: 青空文庫 card 45245 (https://www.aozora.gr.jp/cards/000129/card45245.html), its 新字新仮名 text
// 45245_ruby_21882.zip (https://www.aozora.gr.jp/cards/000129/files/45245_ruby_21882.zip), SHA-256
// 7232f0a253749d7c131abde0b9bccacf63283e63134dd583e0428745fab4d21b. The 底本 is the 岩波文庫 山椒大夫・高瀬舟 (1938,
// revised 1967, 77th printing 1998). Ōgai died in 1922. The note he published with the story, 高瀬舟縁起, is a work of
// its own on another card and is not part of this one.
//
// Cleaning: scripts/works/ja/_aozora.mjs's. The header and the 底本 footer go, and ruby keeps its base and drops its
// reading; the text has no 外字 and no notes.
//
// Scenes: three rules of dashes, each a paragraph of its own, divide the story where the narration moves: from the
// boat's history to the night 庄兵衛 takes 喜助 down the river, to 喜助's account of how content he is, and to his
// account of his brother's death. Each becomes a scene break, so no passage runs across one.
//
// Passages: the story (9,000 characters) is cut as the built-in tale kind cuts the English tales, one or two sentences
// a passage (TALE_CHUNKS in scripts/build-books.mjs), scaled to Japanese: a short tale for the corpus tests
// (SHORT_TALES in src/data/books.test.ts).
//
// Sections: the story has no numbered parts, so, as for the English short tales, each passage is cited by the stage
// of the story it falls in, the passages divided into five equal runs: 冒頭, 序盤, 中盤, 終盤, 結末 (TALE_STAGES in
// scripts/lib/corpus-rules.mjs, the Japanese for the English tales' Beginning, Early, Middle, Late, Finale).
//
// Quotations: 喜助's account of his brother's death is one speech of 2,400 characters, so groupProse cuts it at its
// sentences, closing its 「」 at the end of each passage and reopening it at the start of the next. It does not do
// the same for the 『』 quoted inside it, and the brother's plea (『すまない。どうぞ堪忍してくれ。…どうぞ手を借して抜いて
// くれ』) runs over three passages: nestInner closes it at the end of each passage it is open at, inside the 」, and
// reopens it at the start of the next, inside the 「, so each passage still reads as the brother's words within 喜助's.

import { TALE_STAGES } from "../../lib/corpus-rules.mjs";
import { byScene } from "../../lib/scenes.mjs";
import { BREAK, loadAozora, parseAozora, splitScenes } from "./_aozora.mjs";

const ZIP = "https://www.aozora.gr.jp/cards/000129/files/45245_ruby_21882.zip";
const SHA256 = "7232f0a253749d7c131abde0b9bccacf63283e63134dd583e0428745fab4d21b";

/** A rule of dashes on a line of its own: a scene break. */
const RULE = /^―{4,}$/;
const RULES = 3;
/** The built-in short tales' profile (TALE_CHUNKS in scripts/build-books.mjs); groupProse scales it for Japanese. */
const TALE_CHUNKS = { min: 60, target: 100, max: 150, maxSentences: 2, minKeep: 25, hardMax: 480 };
/** The stage of the story a passage falls in: the passages in five equal runs (stageOf in scripts/build-books.mjs). */
const stageOf = (i, total) => TALE_STAGES.ja[Math.floor((i * TALE_STAGES.ja.length) / total)];

/**
 * The passages of one scene with each 『』 that a cut leaves open closed at the end of its passage and reopened at the
 * start of the next, inside the 「」 groupProse adds (see Quotations above). Passages are texts, or units with the
 * marks groupProse added at their edges (`marks`), which then record the 『』 added inside them too.
 */
export function nestInner(passages) {
  let depth = 0;
  return passages.map((unit) => {
    const passage = typeof unit === "string" ? unit : unit.text;
    const opens = "『".repeat(depth);
    for (const ch of passage) {
      if (ch === "『") depth++;
      else if (ch === "』") depth = Math.max(0, depth - 1);
    }
    const closes = "』".repeat(depth);
    const opened = passage.startsWith("「") ? `「${opens}${passage.slice(1)}` : `${opens}${passage}`;
    const text = opened.endsWith("」") ? `${opened.slice(0, -1)}${closes}」` : `${opened}${closes}`;
    if (typeof unit === "string") return text;
    const added = { opens: `${unit.opens ?? ""}${opens}`, closes: `${closes}${unit.closes ?? ""}` };
    return { text, ...(added.opens ? { opens: added.opens } : {}), ...(added.closes ? { closes: added.closes } : {}) };
  });
}

/** The story's passages; `report.dropped` lists what groupProse leaves out. */
export function buildUnits(text, { groupProse, detectQuoteStyle }, report = { dropped: [] }) {
  const { sections } = parseAozora(text);
  if (sections.length !== 1 || sections[0].level !== 0) throw new Error(`takasebune: expected one section without a heading, found ${sections.length}`);
  const paragraphs = sections[0].paragraphs.map((paragraph) => (RULE.test(paragraph) ? BREAK : paragraph));
  const rules = paragraphs.filter((paragraph) => paragraph === BREAK).length;
  if (rules !== RULES) throw new Error(`takasebune: ${rules} scene breaks, expected ${RULES}`);
  const quoteStyle = detectQuoteStyle(paragraphs.filter((paragraph) => paragraph !== BREAK).join(""));
  // Scene by scene; the first passage of each scene after the first opens after a hard break (byScene).
  const passages = byScene(splitScenes(paragraphs), (scene) => nestInner(groupProse(scene, { ...TALE_CHUNKS, quoteStyle, onDrop: (dropped) => report.dropped.push(dropped), marks: true })));
  return passages.map((unit, i) => ({ section: stageOf(i, passages.length), ...unit }));
}

export default {
  id: "takasebune",
  title: "高瀬舟",
  englishTitle: "The Boat on the River Takase",
  language: "ja",
  author: "森鷗外",
  category: "novels",
  yearLabel: "1916",
  description: "京都の罪人を大阪へ送る高瀬舟の由来から、弟殺しの喜助の身の上話に同心庄兵衛が思い迷う朧夜の舟路まで、知足と安楽死を問う短編。",
  credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000129/card45245.html" },
  books: [
    {
      title: "高瀬舟",
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (text, helpers) => {
        const report = { dropped: [] };
        const units = buildUnits(text, helpers, report);
        console.log(`takasebune: ${units.length} passages; ${report.dropped.length} left out by groupProse`);
        return units;
      },
    },
  ],
};
