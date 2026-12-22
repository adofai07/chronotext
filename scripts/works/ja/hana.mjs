// 鼻 (The Nose), 芥川竜之介: first published in 新思潮, February 1916.
//
// Source: 青空文庫 card 42 (https://www.aozora.gr.jp/cards/000879/card42.html), its 新字新仮名 text 42_ruby_154.zip
// (SHA-256 80fe438eb147091a7f3f827583f85ea63304b00a88e6de3d14f2933799036c85), read with
// scripts/works/ja/_aozora.mjs. 底本: 芥川龍之介全集1 (ちくま文庫, 筑摩書房, 1986; 14th printing, 1997), from the
// 筑摩全集類聚 edition of 1971.
//
// Rights: 芥川 died in 1927 and the story was published in 1916, so it is in the public domain in Japan and in
// the United States.
//
// Cleaning: parseAozora keeps the base of each ruby, drops its reading and drops the one layout note; the text has
// no 外字. The closing line （大正五年一月）, set at the foot of the page, dates the writing and is not the
// story's text, so it is left out.
//
// Passages: at the usual size the story would come to only 52 passages, so it is grouped as the built-in short tales
// are (TALE_CHUNKS in scripts/build-books.mjs: one or two sentences a passage, which groupProse scales for Japanese to
// about 30–75 characters), a short tale for the corpus tests (SHORT_TALES in src/data/books.test.ts).
//
// Sections: the story has no parts, so, as for the English short tales, each passage is cited by the stage of the
// story it falls in, the passages divided into five equal runs: 冒頭, 序盤, 中盤, 終盤, 結末 (TALE_STAGES in
// scripts/lib/corpus-rules.mjs, the Japanese for the English tales' Beginning, Early, Middle, Late, Finale).
//
// Speech: the story sets its few spoken lines after a dash, at the end of a paragraph or on a line of their own
// ("――痛うはないて。"), and the verb that says them opens the next line ("と答えた。"). groupProse carries such a
// quotative on with the line before only after a closing 」 or 』, ！ or ？, so a passage may end on the spoken
// line and the next open on its quotative ("と答えた。実際鼻は…"); the quotative's sentence then goes back to the
// passage before (quotativesBack).

import { TALE_STAGES } from "../../lib/corpus-rules.mjs";
import { scaled } from "../../lib/languages.mjs";
import { loadAozora, parseAozora } from "./_aozora.mjs";

const CARD = "https://www.aozora.gr.jp/cards/000879/card42.html";
const ZIP = "https://www.aozora.gr.jp/cards/000879/files/42_ruby_154.zip";
const SHA256 = "80fe438eb147091a7f3f827583f85ea63304b00a88e6de3d14f2933799036c85";
const TITLE = "鼻";
/** The date of writing, the text's last line. */
const DATE_LINE = "（大正五年一月）";
/** The built-in short tales' profile (TALE_CHUNKS in scripts/build-books.mjs); groupProse scales it for Japanese. */
const TALE_CHUNKS = { min: 60, target: 100, max: 150, maxSentences: 2, minKeep: 25, hardMax: 480 };
/** The stage of the story a passage falls in: the passages in five equal runs (stageOf in scripts/build-books.mjs). */
const stageOf = (i, total) => TALE_STAGES.ja[Math.floor((i * TALE_STAGES.ja.length) / total)];
/** The longest passage groupProse makes with them in Japanese, which a passage joined here keeps to. */
const HARD_MAX = scaled(TALE_CHUNKS.hardMax, "ja");
/** A passage ending on a line spoken after a dash: "…腹を立てたような声で、――痛うはないて。" */
const SPOKEN_END = /――[^―]+[。！？]$/;
/** A passage opening with the quotative that says the line before it: "と答えた。", "と云った。" */
const QUOTATIVE_START = /^と(?:云|言|答|申|尋|叫|呟|囁)/;

/** The story's paragraphs, without the closing date line (throws when the text is not laid out as checked). */
export function paragraphs(raw) {
  const { sections } = parseAozora(raw);
  if (sections.length !== 1 || sections[0].level !== 0) throw new Error(`hana: expected one section with no heading, found ${sections.length}`);
  const text = sections[0].paragraphs;
  if (text.at(-1) !== DATE_LINE) throw new Error(`hana: the text no longer ends with ${DATE_LINE}`);
  return text.slice(0, -1);
}

/**
 * Moves the first sentence of a passage that opens with a quotative back to the passage before, when that one ends on
 * the spoken line the quotative says (in place). A passage left empty goes.
 */
export function quotativesBack(passages, splitSentences) {
  for (let i = passages.length - 1; i > 0; i--) {
    if (!QUOTATIVE_START.test(passages[i]) || !SPOKEN_END.test(passages[i - 1])) continue;
    const quotative = splitSentences(passages[i])[0].trimEnd();
    if (passages[i - 1].length + quotative.length > HARD_MAX) throw new Error(`hana: "${quotative}" does not fit with the line it says`);
    passages[i - 1] += quotative;
    passages[i] = passages[i].slice(quotative.length).trimStart();
    if (passages[i] === "") passages.splice(i, 1);
  }
  return passages;
}

export default {
  id: "hana",
  title: TITLE,
  englishTitle: "The Nose",
  language: "ja",
  author: "芥川竜之介",
  category: "novels",
  yearLabel: "1916",
  description: "顔のまん中から五六寸もぶら下がる鼻を苦に病む禅智内供から、短くした鼻をかえって哂われ、一夜で元の長い鼻に戻ってはればれするまで、池の尾の寺の話。",
  credit: { text: "青空文庫", url: CARD },
  books: [
    {
      title: TITLE,
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (raw, { groupProse, splitSentences }) => {
        const dropped = [];
        const passages = quotativesBack(groupProse(paragraphs(raw), { ...TALE_CHUNKS, onDrop: (text) => dropped.push(text) }), splitSentences);
        // Every sentence is kept: one too long for a card, or a fragment that fits nowhere, stops the build.
        if (dropped.length) throw new Error(`hana: ${dropped.length} passage(s) left out, e.g. ${dropped[0].slice(0, 40)}`);
        return passages.map((text, i) => ({ section: stageOf(i, passages.length), text }));
      },
    },
  ],
};
