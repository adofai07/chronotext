// 山月記 (The Moon over the Mountain), 中島敦: first published in 文學界, February 1942, as the first of two
// stories under the title 古譚, and retold from the Tang tale 人虎伝.
//
// Source: 青空文庫 card 624 (https://www.aozora.gr.jp/cards/000119/card624.html), its 新字新仮名 text
// 624_ruby_5668.zip (SHA-256 15ddcdd4e7f55c985eb4b5f4ce41f519c8b37ce4c288624f31a46f08dcbe84f9), read with
// scripts/works/ja/_aozora.mjs. 底本: 李陵・山月記 (新潮文庫, 新潮社, 1969).
//
// Rights: 中島敦 died in 1942. His works were in the public domain in Japan from 1993, fifty years after his
// death, the term then, before the United States restored the copyright of Japanese works in 1996, so the story is
// in the public domain in both.
//
// Cleaning: parseAozora keeps the base of each ruby and drops its reading, resolves the 22 外字 (虢, 傪 as in 袁傪,
// 軺, 嘷) through JIS X 0213 and drops the emphasis notes, whose words stay. Nothing else is changed: the text has
// no closing date line.
//
// Lines: 李徴's poem, four lines of two seven-character halves, keeps its line breaks, and a line break sets it off
// from the prose before and after it. It is marked before grouping (EDGE, LINE) and turned into line breaks after
// it, and a passage cut at one keeps it as its joinBefore (renderUnits). Its lines end in no punctuation, so
// groupProse carries the poem on into the sentence after it, and a passage never ends on it.
//
// Passages: at the usual size the story would come to only 55 passages, so it is grouped as the built-in short tales
// are (TALE_CHUNKS in scripts/build-books.mjs: one or two sentences a passage, which groupProse scales for Japanese to
// about 30–75 characters), a short tale for the corpus tests (SHORT_TALES in src/data/books.test.ts).
//
// Sections: the story has no parts, so, as for the English short tales, each passage is cited by the stage of the
// story it falls in, the passages divided into five equal runs: 冒頭, 序盤, 中盤, 終盤, 結末 (TALE_STAGES in
// scripts/lib/corpus-rules.mjs, the Japanese for the English tales' Beginning, Early, Middle, Late, Finale).

import { TALE_STAGES } from "../../lib/corpus-rules.mjs";
import { loadAozora, parseAozora } from "./_aozora.mjs";

const CARD = "https://www.aozora.gr.jp/cards/000119/card624.html";
const ZIP = "https://www.aozora.gr.jp/cards/000119/files/624_ruby_5668.zip";
const SHA256 = "15ddcdd4e7f55c985eb4b5f4ce41f519c8b37ce4c288624f31a46f08dcbe84f9";
const TITLE = "山月記";
/** The built-in short tales' profile (TALE_CHUNKS in scripts/build-books.mjs); groupProse scales it for Japanese. */
const TALE_CHUNKS = { min: 60, target: 100, max: 150, maxSentences: 2, minKeep: 25, hardMax: 480 };
/** The stage of the story a passage falls in: the passages in five equal runs (stageOf in scripts/build-books.mjs). */
const stageOf = (i, total) => TALE_STAGES.ja[Math.floor((i * TALE_STAGES.ja.length) / total)];
/** 李徴's poem, which 袁傪 has his clerk take down, line by line as parseAozora gives it. */
export const POEM = ["偶因狂疾成殊類　災患相仍不可逃", "今日爪牙誰敢敵　当時声跡共相高", "我為異物蓬茅下　君已乗軺気勢豪", "此夕渓山対明月　不成長嘯但成嘷"];

// Line breaks kept through grouping, which joins Japanese paragraphs with nothing: EDGE starts a paragraph on a
// line of its own (the poem, and the prose after it), LINE breaks the poem's lines.
const EDGE = "\u001D";
const LINE = "\u001F";

/** A grouped passage as a card shows it: the marks at its edges go, the rest become line breaks. */
const render = (text) => text.replace(/^[\u001D\u001F]+|[\u001D\u001F]+$/g, "").replace(/[\u001D\u001F]/g, "\n");

/** The story's paragraphs, the poem one paragraph of marked lines (throws when the text is not laid out as checked). */
export function paragraphs(raw) {
  const { sections } = parseAozora(raw);
  if (sections.length !== 1 || sections[0].level !== 0) throw new Error(`sangetsuki: expected one section with no heading, found ${sections.length}`);
  const text = [...sections[0].paragraphs];
  const starts = text.flatMap((_, i) => (POEM.every((line, k) => text[i + k] === line) ? [i] : []));
  if (starts.length !== 1) throw new Error(`sangetsuki: the poem is in the text ${starts.length} times, expected once`);
  const [at] = starts;
  text.splice(at, POEM.length, EDGE + POEM.join(LINE));
  text[at + 1] = EDGE + text[at + 1];
  return text;
}

export default {
  id: "sangetsuki",
  title: TITLE,
  englishTitle: "The Moon over the Mountain",
  language: "ja",
  author: "中島敦",
  category: "novels",
  yearLabel: "1942",
  description: "詩名を求めて官を退き、発狂して姿を消した李徴から、虎となって旧友袁傪に己の詩と半生を語り、白く光を失った月に咆えて叢へ躍り入るまで、唐の『人虎伝』に取った物語。",
  credit: { text: "青空文庫", url: CARD },
  books: [
    {
      title: TITLE,
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (raw, { groupProse, renderUnits }) => {
        const dropped = [];
        const passages = groupProse(paragraphs(raw), { ...TALE_CHUNKS, onDrop: (text) => dropped.push(text) });
        // Every sentence is kept: one too long for a card, or a fragment that fits nowhere, stops the build.
        if (dropped.length) throw new Error(`sangetsuki: ${dropped.length} passage(s) left out, e.g. ${dropped[0].slice(0, 40)}`);
        return renderUnits(passages, render).map((unit, i) => ({ section: stageOf(i, passages.length), ...unit }));
      },
    },
  ],
};
