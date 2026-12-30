// 河童 (Kappa), 芥川竜之介: first published in 改造, March 1927.
//
// Source: 青空文庫 card 69 (https://www.aozora.gr.jp/cards/000879/card69.html), its 新字新仮名 text 69_ruby_1321.zip
// (SHA-256 8daf7b994cebd17dff5a5447fd18d0408a153855ea821b9bec138ee3e68a49e9), read with
// scripts/works/ja/_aozora.mjs. 底本: 河童・或る阿呆の一生 (旺文社文庫, 旺文社, 1966; reprinted 1984).
//
// Rights: 芥川 died in 1927, the year the story was published, so it is in the public domain in Japan and in the
// United States.
//
// Cleaning: parseAozora keeps the base of each ruby and drops its reading, resolves the 外字 譃 through JIS X 0213
// and drops the notes for layout, emphasis and the volunteers' corrections (the corrected reading is the one
// kept). The subtitle under the title, どうか Kappa と発音してください。, is in the file's header and goes with the
// title. The three 外字 the file describes only as 感嘆符三つ, three exclamation marks set in one square at the
// end of lines of the poster in chapter 4, are written ！！！. The lines of × between the aphorisms of マッグ's
// 阿呆の言葉 in chapter 11 are scene breaks, so no passage runs from one aphorism into the next. The closing line
// （昭和二年二月十一日）, set at the foot of the page, dates the writing and is not the story's text, so it is
// left out.
//
// Line breaks: the text the print sets as lines of its own, indented (and, for the poster, boxed), keeps them
// (BLOCKS): the poster of chapter 4, Tock's last poem in chapter 13, and the poem from his collected works that
// the narrator reads out at the end, with a blank line between its stanzas. A line break also sets each block off
// from the prose before and after it, and no block is cut between passages (keepBlocksWhole). In the report of the
// séance in chapter 15 each question and answer (問, 答) starts a line, as in a transcript, and so does the
// narration that follows one; the rest of the story is prose, whose paragraphs run together. The breaks are
// marked before grouping (EDGE, LINE) and become line breaks after it, and a passage cut at one keeps it as its
// joinBefore (renderUnits).
//
// Asides: the narrator often puts a note in （…）, ending in a sentence of its own, inside one of his sentences
// ("…この地下の国の温度は比較的低いのにもかかわらず、（平均華氏五十度前後です。）着物というものを知らずにいる
// のです。"). The Japanese sentence rule ends a sentence after any "。）", so a passage may close on such a note
// with its sentence unfinished; the rest of the sentence then comes back from the next passage (finishSentences).
// A note may run to several sentences of its own, which groupProse would cut like any other text (in 14, after
// Rapp names the 近代教: （「生活教」という訳語は当たっていないかもしれません。この原語は Quemoocha です。…する意味です。）):
// each stays whole where the sentence holding it fits on a card, as every one does (keepAsides in _lines.mjs), and
// one a passage still cut would be closed there and reopened in the next (closeAsides). The units record the marks
// added there and by groupProse as `closes` and `opens`.
//
// Sections and passages: 序 and the seventeen numbered parts (一 … 十三, then 一四 … 一七 as printed), labelled
// 序 and 1 to 17 as parseAozora labels a bare number, each grouped with groupProse's usual budgets.

import { scaled } from "../../lib/languages.mjs";
import { PROSE_DEFAULTS } from "../../lib/chunker.mjs";
import { byScene, keepBreaks, textsOf } from "../../lib/scenes.mjs";
import { BREAK, loadAozora, parseAozora, splitScenes } from "./_aozora.mjs";
import { closeAsides, keepAsides, showAsides } from "./_lines.mjs";

const CARD = "https://www.aozora.gr.jp/cards/000879/card69.html";
const ZIP = "https://www.aozora.gr.jp/cards/000879/files/69_ruby_1321.zip";
const SHA256 = "8daf7b994cebd17dff5a5447fd18d0408a153855ea821b9bec138ee3e68a49e9";
const TITLE = "河童";
/** The 外字 the file gives no code for: 感嘆符三つ, three exclamation marks in one square. */
const GAIJI = { 感嘆符三つ: "！！！" };
/** 序, then the parts 1–17. */
export const SECTIONS = ["序", ...Array.from({ length: 17 }, (_, i) => String(i + 1))];
/** The date of writing, the last part's last line. */
const DATE_LINE = "（昭和二年二月十一日）";
/** A scene break the print sets as text: × alone on its line, 15 times, all between the aphorisms of chapter 11. */
const BREAK_LINE = "×";
const BREAKS = 15;
/** A question or answer of the séance in chapter 15 (43 of them): 問 or 答, then a full-width space or a quotation. */
const EXCHANGE = /^[問答](?:\u3000|「)/;
const EXCHANGES = 43;
/** The longest passage groupProse makes in Japanese, which a passage joined here keeps to. */
const HARD_MAX = scaled(PROSE_DEFAULTS.hardMax, "ja");

// Line breaks kept through grouping, which joins Japanese paragraphs with nothing: EDGE starts a paragraph on a
// line of its own (a block, or the prose after one), LINE breaks a block's lines, and two of them its stanzas.
const EDGE = "\u001D";
const LINE = "\u001F";

/** The blocks of lines, each a run of paragraphs of its section: stanzas of lines, exactly as parseAozora gives them. */
export const BLOCKS = [
  // The poster Rapp reads out in the street (chapter 4).
  { section: "4", stanzas: [["遺伝的義勇隊を募る！！！", "健全なる男女の河童よ！！！", "悪遺伝を撲滅するために", "不健全なる男女の河童と結婚せよ！！！"]] },
  // Tock's last poem, found on his desk, which マッグ calls a theft from Goethe's Mignon (chapter 13).
  { section: "13", stanzas: [["「いざ、立ちてゆかん。娑婆界を隔つる谷へ。", "岩むらはこごしく、やま水は清く、", "薬草の花はにおえる谷へ。」"]] },
  // The first poem of Tock's collected works, read out from an old telephone directory (chapter 17).
  {
    section: "17",
    stanzas: [
      ["――椰子の花や竹の中に", "仏陀はとうに眠っている。"],
      ["路ばたに枯れた無花果といっしょに", "基督ももう死んだらしい。"],
      ["しかし我々は休まなければならぬ", "たとい芝居の背景の前にも。"],
      ["（そのまた背景の裏を見れば、継ぎはぎだらけのカンヴァスばかりだ？）――"],
    ],
  },
];

/**
 * A grouped passage as a card shows it: the marks at its edges go, the rest become line breaks, and the sentence
 * marks keepAsides hid come back.
 */
const render = (text) => showAsides(text.replace(/^[\u001D\u001F]+|[\u001D\u001F]+$/g, "").replace(/[\u001D\u001F]/g, "\n"));

/**
 * Replaces a block's paragraphs with one paragraph of marked lines on a line of its own, and starts the paragraph
 * after it on a new line (in place). Throws unless the block's lines stand in `paragraphs` exactly once.
 */
function markBlock(paragraphs, { section, stanzas }) {
  const lines = stanzas.flat();
  const starts = paragraphs.flatMap((_, i) => (lines.every((line, k) => paragraphs[i + k] === line) ? [i] : []));
  if (starts.length !== 1) throw new Error(`kappa: the block "${lines[0]}" is in section ${section} ${starts.length} times, expected once`);
  const [at] = starts;
  paragraphs.splice(at, lines.length, EDGE + stanzas.map((stanza) => stanza.join(LINE)).join(LINE + LINE));
  if (at + 1 < paragraphs.length) paragraphs[at + 1] = EDGE + paragraphs[at + 1];
}

/** Starts each question and answer of the séance, and the narration after one, on a line of its own (in place). */
function markExchanges(paragraphs) {
  const exchanges = paragraphs.filter((p) => EXCHANGE.test(p)).length;
  if (exchanges !== EXCHANGES) throw new Error(`kappa: expected ${EXCHANGES} questions and answers in chapter 15, found ${exchanges}`);
  for (let i = paragraphs.length - 1; i > 0; i--) {
    if (EXCHANGE.test(paragraphs[i]) || EXCHANGE.test(paragraphs[i - 1])) paragraphs[i] = EDGE + paragraphs[i];
  }
}

/** The story's sections as { label, paragraphs }, marked as above (throws when the text is not laid out as checked). */
export function sections(raw) {
  const parsed = parseAozora(raw, { gaiji: GAIJI }).sections;
  const labels = parsed.map((section) => section.label);
  if (labels.join() !== SECTIONS.join()) throw new Error(`kappa: unexpected sections ${labels.join(", ")}`);
  const last = parsed.at(-1).paragraphs;
  if (last.at(-1) !== DATE_LINE) throw new Error(`kappa: the text no longer ends with ${DATE_LINE}`);
  last.pop();
  const breaks = parsed.flatMap((section) => section.paragraphs).filter((p) => p === BREAK_LINE).length;
  if (breaks !== BREAKS) throw new Error(`kappa: expected ${BREAKS} lines of ×, found ${breaks}`);
  const out = parsed.map(({ label, paragraphs }) => ({ label, paragraphs: paragraphs.map((p) => (p === BREAK_LINE ? BREAK : p)) }));
  const section = (label) => out.find((s) => s.label === label).paragraphs;
  for (const block of BLOCKS) markBlock(section(block.section), block);
  markExchanges(section("15"));
  return out;
}

/** Joins a passage that opens inside a block, on one of its lines, to the passage before (in place): no block is cut. */
export function keepBlocksWhole(passages) {
  for (let i = passages.length - 1; i > 0; i--) {
    if (!passages[i].startsWith(LINE)) continue;
    passages[i - 1] += passages[i];
    passages.splice(i, 1);
    if (passages[i - 1].length > HARD_MAX) throw new Error(`kappa: a block makes a passage of ${passages[i - 1].length} characters`);
  }
  return passages;
}

/** A passage that ends on an aside in （…） set inside its sentence, after a word or a comma rather than a sentence end. */
const INNER_ASIDE_END = /[^。！？」』）―…\s\u001D\u001F]（[^（）]*）$/;

/** Brings back the rest of a sentence that a passage ends inside, on an aside, from the passage after it (in place). */
export function finishSentences(passages, splitSentences) {
  for (let i = 0; i + 1 < passages.length; i++) {
    if (!INNER_ASIDE_END.test(passages[i])) continue;
    const rest = splitSentences(passages[i + 1])[0].trimEnd();
    passages[i] += rest;
    passages[i + 1] = passages[i + 1].slice(rest.length).trimStart();
    if (passages[i + 1] === "") passages.splice(i + 1, 1);
    if (passages[i].length > HARD_MAX) throw new Error(`kappa: finishing a sentence makes a passage of ${passages[i].length} characters`);
  }
  return passages;
}

export default {
  id: "kappa",
  title: TITLE,
  englishTitle: "Kappa",
  language: "ja",
  author: "芥川竜之介",
  category: "novels",
  yearLabel: "1927",
  description: "上高地で河童を追って穴に落ちた日から、人間の世界へ帰っても河童の国を恋しがる今まで、精神病院の患者第二十三号がだれにでもしゃべる河童の国の話。",
  credit: { text: "青空文庫", url: CARD },
  books: [
    {
      title: TITLE,
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (raw, { groupProse, splitSentences, renderUnits, detectQuoteStyle }) => {
        const dropped = [];
        const units = sections(raw).flatMap(({ label, paragraphs }) => {
          // One quotation style for the section, as groupSceneUnits has it, and each scene grouped on its own (the
          // first passage of each after the first opening after a hard break, byScene), with the narrator's notes in
          // （…） kept whole where their sentence fits on a card (keepAsides), and one a passage still cuts closed there
          // and reopened in the next (closeAsides).
          const quoteStyle = detectQuoteStyle(paragraphs.join(""));
          const kept = keepAsides(paragraphs);
          const passages = byScene(splitScenes(kept), (scene) =>
            finishSentences(keepBlocksWhole(groupProse(scene, { quoteStyle, onDrop: (text) => dropped.push(text) })), splitSentences),
          );
          return closeAsides(keepBreaks(passages, renderUnits(textsOf(passages), render)), kept, `kappa ${label}`, { render }).map((unit) => ({ section: label, ...unit }));
        });
        // Every sentence is kept: one too long for a card, or a fragment that fits nowhere, stops the build.
        if (dropped.length) throw new Error(`kappa: ${dropped.length} passage(s) left out, e.g. ${dropped[0].slice(0, 40)}`);
        return units;
      },
    },
  ],
};
